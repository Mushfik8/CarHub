package com.carbrowser.auto

import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.view.MotionEvent
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.car.app.AppManager
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.SurfaceCallback
import androidx.car.app.SurfaceContainer
import androidx.car.app.model.*
import androidx.car.app.navigation.model.NavigationTemplate
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner

/**
 * WebViewCarScreen - Renders a full web page on the Android Auto car display.
 * 
 * This is an EXPERIMENTAL screen that draws a hidden WebView's content
 * directly onto the Android Auto Surface at ~30fps. This approach is
 * NOT officially supported by Google and will be rejected from the Play Store,
 * but works for sideloaded/personal-use apps.
 */
@SuppressLint("UnsafeOptInUsageError")
class WebViewCarScreen(
    carContext: CarContext,
    private val initialUrl: String = "https://google.com"
) : Screen(carContext), DefaultLifecycleObserver {

    private val surfaceRenderer = WebViewSurfaceRenderer(carContext)
    private var currentTitle = "Loading..."
    private var currentUrl = initialUrl
    private var canGoBack = false

    init {
        lifecycle.addObserver(this)
        surfaceRenderer.loadUrl(initialUrl)
        surfaceRenderer.setTitleListener { title ->
            currentTitle = title
            invalidate()
        }
        surfaceRenderer.setNavigationListener { url, back ->
            currentUrl = url
            canGoBack = back
            invalidate()
        }
    }

    override fun onCreate(owner: LifecycleOwner) {
        carContext.getCarService(AppManager::class.java).setSurfaceCallback(surfaceRenderer)
    }

    override fun onDestroy(owner: LifecycleOwner) {
        surfaceRenderer.release()
    }

    override fun onGetTemplate(): Template {
        val actionStripBuilder = ActionStrip.Builder()

        // Back button
        if (canGoBack) {
            actionStripBuilder.addAction(
                Action.Builder()
                    .setTitle("◀")
                    .setOnClickListener {
                        surfaceRenderer.goBack()
                    }
                    .build()
            )
        }

        // Refresh
        actionStripBuilder.addAction(
            Action.Builder()
                .setTitle("↻")
                .setOnClickListener { surfaceRenderer.reload() }
                .build()
        )

        // Zoom In
        actionStripBuilder.addAction(
            Action.Builder()
                .setTitle("A+")
                .setOnClickListener { surfaceRenderer.zoomIn() }
                .build()
        )

        // Zoom Out
        actionStripBuilder.addAction(
            Action.Builder()
                .setTitle("A-")
                .setOnClickListener { surfaceRenderer.zoomOut() }
                .build()
        )

        return NavigationTemplate.Builder()
            .setActionStrip(actionStripBuilder.build())
            .setMapActionStrip(
                ActionStrip.Builder()
                    .addAction(
                        Action.Builder()
                            .setTitle("✕")
                            .setOnClickListener { screenManager.pop() }
                            .build()
                    )
                    .build()
            )
            .build()
    }
}

/**
 * WebViewSurfaceRenderer - Handles the actual WebView → Surface rendering pipeline.
 */
class WebViewSurfaceRenderer(private val carContext: CarContext) : SurfaceCallback {

    private var webView: WebView? = null
    private var targetSurface: android.view.Surface? = null
    private var isRunning = false
    private val mainHandler = Handler(Looper.getMainLooper())
    private var renderRunnable: Runnable? = null
    private var surfaceWidth = 800
    private var surfaceHeight = 480
    private var titleListener: ((String) -> Unit)? = null
    private var navigationListener: ((String, Boolean) -> Unit)? = null

    init {
        mainHandler.post { setupWebView() }
    }

    fun setTitleListener(listener: (String) -> Unit) {
        titleListener = listener
    }

    fun setNavigationListener(listener: (String, Boolean) -> Unit) {
        navigationListener = listener
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        webView = WebView(carContext).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.builtInZoomControls = true
            settings.displayZoomControls = false
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            settings.setSupportZoom(true)
            // Use mobile user agent for better car display rendering
            settings.userAgentString = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

            webViewClient = object : WebViewClient() {
                override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                    super.onPageStarted(view, url, favicon)
                    url?.let { navigationListener?.invoke(it, view?.canGoBack() ?: false) }
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    url?.let { navigationListener?.invoke(it, view?.canGoBack() ?: false) }
                }

                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    return false // Load everything inside our WebView
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onReceivedTitle(view: WebView?, title: String?) {
                    title?.let { titleListener?.invoke(it) }
                }
            }

            // Initial layout
            measure(
                android.view.View.MeasureSpec.makeMeasureSpec(surfaceWidth, android.view.View.MeasureSpec.EXACTLY),
                android.view.View.MeasureSpec.makeMeasureSpec(surfaceHeight, android.view.View.MeasureSpec.EXACTLY)
            )
            layout(0, 0, surfaceWidth, surfaceHeight)
        }
    }

    fun loadUrl(url: String) {
        mainHandler.post { webView?.loadUrl(url) }
    }

    fun reload() {
        mainHandler.post { webView?.reload() }
    }

    fun goBack() {
        mainHandler.post {
            if (webView?.canGoBack() == true) {
                webView?.goBack()
            }
        }
    }

    fun zoomIn() {
        mainHandler.post { webView?.zoomIn() }
    }

    fun zoomOut() {
        mainHandler.post { webView?.zoomOut() }
    }

    override fun onSurfaceAvailable(surfaceContainer: SurfaceContainer) {
        targetSurface = surfaceContainer.surface
        surfaceWidth = surfaceContainer.width
        surfaceHeight = surfaceContainer.height

        mainHandler.post {
            webView?.apply {
                measure(
                    android.view.View.MeasureSpec.makeMeasureSpec(surfaceWidth, android.view.View.MeasureSpec.EXACTLY),
                    android.view.View.MeasureSpec.makeMeasureSpec(surfaceHeight, android.view.View.MeasureSpec.EXACTLY)
                )
                layout(0, 0, surfaceWidth, surfaceHeight)
            }
            startRenderingLoop()
        }
    }

    private fun startRenderingLoop() {
        isRunning = true
        renderRunnable = object : Runnable {
            override fun run() {
                if (!isRunning) return

                val surface = targetSurface
                val wv = webView
                if (surface != null && surface.isValid && wv != null) {
                    try {
                        val canvas = surface.lockCanvas(null)
                        if (canvas != null) {
                            canvas.drawColor(android.graphics.Color.WHITE)
                            wv.draw(canvas)
                            surface.unlockCanvasAndPost(canvas)
                        }
                    } catch (e: Exception) {
                        // Surface may have been released
                    }
                }

                // ~30fps rendering
                mainHandler.postDelayed(this, 33)
            }
        }
        mainHandler.post(renderRunnable!!)
    }

    override fun onScroll(distanceX: Float, distanceY: Float) {
        mainHandler.post { webView?.scrollBy(distanceX.toInt(), distanceY.toInt()) }
    }

    override fun onFling(velocityX: Float, velocityY: Float) {
        mainHandler.post { webView?.flingScroll(-velocityX.toInt(), -velocityY.toInt()) }
    }

    override fun onScale(focusX: Float, focusY: Float, scaleFactor: Float) {
        // Pinch zoom - adjust WebView zoom
        mainHandler.post {
            if (scaleFactor > 1.0f) webView?.zoomIn()
            else webView?.zoomOut()
        }
    }

    override fun onClick(x: Float, y: Float) {
        mainHandler.post {
            val downTime = android.os.SystemClock.uptimeMillis()
            val eventDown = MotionEvent.obtain(downTime, downTime, MotionEvent.ACTION_DOWN, x, y, 0)
            val eventUp = MotionEvent.obtain(downTime, downTime + 50, MotionEvent.ACTION_UP, x, y, 0)

            webView?.dispatchTouchEvent(eventDown)
            webView?.dispatchTouchEvent(eventUp)

            eventDown.recycle()
            eventUp.recycle()
        }
    }

    override fun onSurfaceDestroyed(surfaceContainer: SurfaceContainer) {
        targetSurface = null
        isRunning = false
        mainHandler.removeCallbacksAndMessages(null)
    }

    fun release() {
        isRunning = false
        mainHandler.removeCallbacksAndMessages(null)
        mainHandler.post {
            webView?.destroy()
            webView = null
        }
    }
}
