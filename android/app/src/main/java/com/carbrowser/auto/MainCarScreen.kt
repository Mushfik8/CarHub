package com.carbrowser.auto

import android.graphics.Color
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*
import androidx.core.graphics.drawable.IconCompat

/**
 * MainCarScreen - The primary Android Auto home screen.
 * Provides a clean grid interface for Search, Bookmarks, Voice, and Browse.
 */
class MainCarScreen(carContext: CarContext) : Screen(carContext) {

    override fun onGetTemplate(): Template {
        val gridItems = ItemList.Builder()

        // 🔍 Search - Opens text search
        gridItems.addItem(
            GridItem.Builder()
                .setTitle("Search")
                .setText("Google Search")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.ic_menu_search)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(SearchCarScreen(carContext))
                }
                .build()
        )

        // 🎙️ Voice Search - Opens search with voice mode
        gridItems.addItem(
            GridItem.Builder()
                .setTitle("Voice Search")
                .setText("Speak to search")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.ic_btn_speak_now)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(SearchCarScreen(carContext, startWithVoice = true))
                }
                .build()
        )

        // ⭐ Bookmarks - Shows saved pages
        gridItems.addItem(
            GridItem.Builder()
                .setTitle("Bookmarks")
                .setText("Saved pages")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.btn_star_big_on)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(BookmarksCarScreen(carContext))
                }
                .build()
        )

        // 🌐 Browse - Opens experimental WebView renderer
        gridItems.addItem(
            GridItem.Builder()
                .setTitle("Browse")
                .setText("Open web page")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.ic_menu_compass)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(WebViewCarScreen(carContext))
                }
                .build()
        )

        // 📖 Quick Sites - Popular websites grid
        gridItems.addItem(
            GridItem.Builder()
                .setTitle("YouTube")
                .setText("Watch videos")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.ic_media_play)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(WebViewCarScreen(carContext, "https://m.youtube.com"))
                }
                .build()
        )

        // 📰 News
        gridItems.addItem(
            GridItem.Builder()
                .setTitle("News")
                .setText("Google News")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.ic_dialog_info)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(WebViewCarScreen(carContext, "https://news.google.com"))
                }
                .build()
        )

        return GridTemplate.Builder()
            .setTitle("CarBrowser")
            .setHeaderAction(Action.APP_ICON)
            .setSingleList(gridItems.build())
            .build()
    }
}
