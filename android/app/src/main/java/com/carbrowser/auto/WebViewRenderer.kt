package com.carbrowser.auto

import android.annotation.SuppressLint
import android.graphics.Rect
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.os.Handler
import android.os.Looper
import android.view.MotionEvent
import android.view.Surface
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.car.app.AppManager
import androidx.car.app.CarContext
import androidx.car.app.SurfaceCallback
import androidx.car.app.SurfaceContainer
import android.graphics.PixelFormat

/**
 * WebViewRenderer - A hacky implementation to render WebView onto Android Auto Surface.
 * Warning: This is highly experimental, unsupported by Google, and will fail Play Store review.
 */
class WebViewRenderer(private val carContext: CarContext) : SurfaceCallback {

    private var virtualDisplay: VirtualDisplay? = null
    private var webView: WebView? = null
    private var imageReader: ImageReader? = null
    private var targetSurface: Surface? = null
    private var isRunning = false
    private val mainHandler = Handler(Looper.getMainLooper())
    private var renderRunnable: Runnable? = null
    
    private var surfaceWidth = 800
    private var surfaceHeight = 480

    init {
        mainHandler.post {
            setupWebView()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        webView = WebView(carContext).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            webViewClient = WebViewClient()
            
            // Set size manually since it won't be attached to a real window initially
            measure(
                android.view.View.MeasureSpec.makeMeasureSpec(surfaceWidth, android.view.View.MeasureSpec.EXACTLY),
                android.view.View.MeasureSpec.makeMeasureSpec(surfaceHeight, android.view.View.MeasureSpec.EXACTLY)
            )
            layout(0, 0, surfaceWidth, surfaceHeight)
        }
    }

    fun loadUrl(url: String) {
        mainHandler.post {
            webView?.loadUrl(url)
        }
    }

    fun reload() {
        mainHandler.post {
            webView?.reload()
        }
    }

    override fun onSurfaceAvailable(surfaceContainer: SurfaceContainer) {
        targetSurface = surfaceContainer.surface
        surfaceWidth = surfaceContainer.width
        surfaceHeight = surfaceContainer.height

        mainHandler.post {
            // Update webview dimensions
            webView?.apply {
                measure(
                    android.view.View.MeasureSpec.makeMeasureSpec(surfaceWidth, android.view.View.MeasureSpec.EXACTLY),
                    android.view.View.MeasureSpec.makeMeasureSpec(surfaceHeight, android.view.View.MeasureSpec.EXACTLY)
                )
                layout(0, 0, surfaceWidth, surfaceHeight)
            }

            setupVirtualDisplay()
            startRenderingLoop()
        }
    }

    private fun setupVirtualDisplay() {
        val displayManager = carContext.getSystemService(DisplayManager::class.java)
        
        // We capture to an ImageReader so we can draw it onto the car Surface
        imageReader = ImageReader.newInstance(surfaceWidth, surfaceHeight, PixelFormat.RGBA_8888, 2)
        
        // Virtual display rendering onto our image reader
        virtualDisplay = displayManager.createVirtualDisplay(
            "CarWebViewDisplay",
            surfaceWidth,
            surfaceHeight,
            160,
            imageReader?.surface,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY
        )
    }

    private fun startRenderingLoop() {
        isRunning = true
        renderRunnable = object : Runnable {
            override fun run() {
                if (!isRunning) return
                
                // 1. Draw webview to its own canvas
                webView?.let { wv ->
                    // Actually, a simpler hack: we just draw the WebView directly to the Car Surface canvas
                    val surface = targetSurface
                    if (surface != null && surface.isValid) {
                        try {
                            val canvas = surface.lockCanvas(null)
                            if (canvas != null) {
                                // Clear canvas
                                canvas.drawColor(android.graphics.Color.BLACK)
                                // Draw webview
                                wv.draw(canvas)
                                surface.unlockCanvasAndPost(canvas)
                            }
                        } catch (e: Exception) {
                            e.printStackTrace()
                        }
                    }
                }
                
                // Run at approx 30fps
                mainHandler.postDelayed(this, 33)
            }
        }
        mainHandler.post(renderRunnable!!)
    }

    override fun onScroll(distanceX: Float, distanceY: Float) {
        mainHandler.post {
            webView?.scrollBy(distanceX.toInt(), distanceY.toInt())
        }
    }

    override fun onFling(velocityX: Float, velocityY: Float) {
        mainHandler.post {
            webView?.flingScroll(-velocityX.toInt(), -velocityY.toInt())
        }
    }

    override fun onScale(focusX: Float, focusY: Float, scaleFactor: Float) {
        // Zooming not strictly supported easily here without complex multi-touch injection
    }

    override fun onClick(x: Float, y: Float) {
        // Inject touch event into webview
        mainHandler.post {
            val downTime = android.os.SystemClock.uptimeMillis()
            val eventDown = MotionEvent.obtain(downTime, downTime, MotionEvent.ACTION_DOWN, x, y, 0)
            val eventUp = MotionEvent.obtain(downTime, downTime + 100, MotionEvent.ACTION_UP, x, y, 0)
            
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
        
        virtualDisplay?.release()
        virtualDisplay = null
        
        imageReader?.close()
        imageReader = null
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
