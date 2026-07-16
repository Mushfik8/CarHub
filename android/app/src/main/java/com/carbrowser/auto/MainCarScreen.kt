package com.carbrowser.auto

import android.graphics.Color
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*
import androidx.core.graphics.drawable.IconCompat

/**
 * MainCarScreen - The primary Android Auto home screen.
 * All items open directly on the car display.
 */
class MainCarScreen(carContext: CarContext) : Screen(carContext) {

    override fun onGetTemplate(): Template {
        val gridItems = ItemList.Builder()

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
                    screenManager.push(WebViewCarScreen(carContext, "https://google.com"))
                }
                .build()
        )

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

        gridItems.addItem(
            GridItem.Builder()
                .setTitle("Reddit")
                .setText("Discussions")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.ic_menu_compass)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(WebViewCarScreen(carContext, "https://www.reddit.com"))
                }
                .build()
        )

        gridItems.addItem(
            GridItem.Builder()
                .setTitle("Maps")
                .setText("Google Maps")
                .setImage(
                    CarIcon.Builder(
                        IconCompat.createWithResource(carContext, android.R.drawable.ic_menu_mapmode)
                    ).setTint(CarColor.createCustom(Color.WHITE, Color.WHITE)).build()
                )
                .setOnClickListener {
                    screenManager.push(WebViewCarScreen(carContext, "https://maps.google.com"))
                }
                .build()
        )

        return GridTemplate.Builder()
            .setTitle("CarHub")
            .setHeaderAction(Action.APP_ICON)
            .setSingleList(gridItems.build())
            .build()
    }
}
