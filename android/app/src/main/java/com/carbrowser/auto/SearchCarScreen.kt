package com.carbrowser.auto

import android.content.Intent
import android.net.Uri
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*

/**
 * SearchCarScreen - Car display search interface.
 * Uses ListTemplate with pre-built search options since
 * SearchTemplate is restricted to certain categories.
 */
class SearchCarScreen(
    carContext: CarContext,
    private val startWithVoice: Boolean = false
) : Screen(carContext) {

    override fun onGetTemplate(): Template {
        val listBuilder = ItemList.Builder()

        listBuilder.addItem(
            Row.Builder()
                .setTitle("Google Search")
                .addText("Search the web")
                .setOnClickListener {
                    openWebView("https://google.com")
                }
                .build()
        )

        listBuilder.addItem(
            Row.Builder()
                .setTitle("YouTube")
                .addText("Watch videos")
                .setOnClickListener {
                    openWebView("https://m.youtube.com")
                }
                .build()
        )

        listBuilder.addItem(
            Row.Builder()
                .setTitle("Wikipedia")
                .addText("Search the encyclopedia")
                .setOnClickListener {
                    openWebView("https://en.m.wikipedia.org")
                }
                .build()
        )

        listBuilder.addItem(
            Row.Builder()
                .setTitle("Reddit")
                .addText("Social news & discussions")
                .setOnClickListener {
                    openWebView("https://www.reddit.com")
                }
                .build()
        )

        listBuilder.addItem(
            Row.Builder()
                .setTitle("Google News")
                .addText("Latest news headlines")
                .setOnClickListener {
                    openWebView("https://news.google.com")
                }
                .build()
        )

        listBuilder.addItem(
            Row.Builder()
                .setTitle("Google Maps")
                .addText("Navigation & directions")
                .setOnClickListener {
                    openWebView("https://maps.google.com")
                }
                .build()
        )

        return ListTemplate.Builder()
            .setTitle("Search & Browse")
            .setHeaderAction(Action.BACK)
            .setSingleList(listBuilder.build())
            .build()
    }

    private fun openWebView(url: String) {
        screenManager.push(WebViewCarScreen(carContext, url))
    }
}
