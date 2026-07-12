package com.carbrowser.auto

import android.graphics.Color
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*
import androidx.core.graphics.drawable.IconCompat

/**
 * BookmarksCarScreen - Displays saved bookmarks on the car display.
 * Uses a list template for better readability while driving.
 */
class BookmarksCarScreen(carContext: CarContext) : Screen(carContext) {

    // Default bookmarks - in a full implementation these would sync from React Native
    private val bookmarks = listOf(
        Triple("Google", "https://google.com", "Search engine"),
        Triple("YouTube", "https://m.youtube.com", "Video streaming"),
        Triple("GitHub", "https://github.com", "Code repository"),
        Triple("Reddit", "https://www.reddit.com", "Social news"),
        Triple("Wikipedia", "https://en.m.wikipedia.org", "Encyclopedia"),
        Triple("Google Maps", "https://maps.google.com", "Navigation & Maps")
    )

    override fun onGetTemplate(): Template {
        val listBuilder = ItemList.Builder()

        bookmarks.forEach { (title, url, description) ->
            listBuilder.addItem(
                Row.Builder()
                    .setTitle(title)
                    .addText(description)
                    .setImage(
                        CarIcon.Builder(
                            IconCompat.createWithResource(carContext, android.R.drawable.btn_star_big_on)
                        ).setTint(CarColor.createCustom(Color.parseColor("#FFC107"), Color.parseColor("#FFC107"))).build(),
                        Row.IMAGE_TYPE_ICON
                    )
                    .setOnClickListener {
                        screenManager.push(WebViewCarScreen(carContext, url))
                    }
                    .build()
            )
        }

        return ListTemplate.Builder()
            .setTitle("Bookmarks")
            .setHeaderAction(Action.BACK)
            .setSingleList(listBuilder.build())
            .build()
    }
}
