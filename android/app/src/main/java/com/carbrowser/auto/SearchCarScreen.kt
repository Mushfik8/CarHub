package com.carbrowser.auto

import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*
import androidx.car.app.model.SearchTemplate.SearchCallback

/**
 * SearchCarScreen - Car display search interface.
 * Uses Android Auto's native SearchTemplate which provides
 * a keyboard (or voice input) optimized for car displays.
 */
class SearchCarScreen(
    carContext: CarContext,
    private val startWithVoice: Boolean = false
) : Screen(carContext) {

    private var searchQuery: String = ""
    private var isSearching: Boolean = false
    private var results: List<Row> = emptyList()

    override fun onGetTemplate(): Template {
        val searchCallback = object : SearchCallback {
            override fun onSearchTextChanged(searchText: String) {
                searchQuery = searchText
            }

            override fun onSearchSubmitted(searchText: String) {
                searchQuery = searchText
                isSearching = true
                invalidate()

                // Perform search - in production this would call the React Native bridge
                // For now, we generate direct Google search results
                android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({
                    isSearching = false
                    
                    val googleUrl = "https://www.google.com/search?q=${java.net.URLEncoder.encode(searchText, "UTF-8")}"
                    
                    results = listOf(
                        Row.Builder()
                            .setTitle("Open in Browser: $searchText")
                            .addText("View full Google search results")
                            .setOnClickListener {
                                screenManager.push(WebViewCarScreen(carContext, googleUrl))
                            }
                            .build(),
                        Row.Builder()
                            .setTitle("Wikipedia: $searchText")
                            .addText("Search on Wikipedia")
                            .setOnClickListener {
                                val wikiUrl = "https://en.m.wikipedia.org/wiki/Special:Search?search=${java.net.URLEncoder.encode(searchText, "UTF-8")}"
                                screenManager.push(WebViewCarScreen(carContext, wikiUrl))
                            }
                            .build(),
                        Row.Builder()
                            .setTitle("YouTube: $searchText")
                            .addText("Search videos")
                            .setOnClickListener {
                                val ytUrl = "https://m.youtube.com/results?search_query=${java.net.URLEncoder.encode(searchText, "UTF-8")}"
                                screenManager.push(WebViewCarScreen(carContext, ytUrl))
                            }
                            .build(),
                        Row.Builder()
                            .setTitle("Reddit: $searchText")
                            .addText("Search Reddit discussions")
                            .setOnClickListener {
                                val redditUrl = "https://www.reddit.com/search/?q=${java.net.URLEncoder.encode(searchText, "UTF-8")}"
                                screenManager.push(WebViewCarScreen(carContext, redditUrl))
                            }
                            .build()
                    )
                    invalidate()
                }, 800)
            }
        }

        val builder = SearchTemplate.Builder(searchCallback)
            .setHeaderAction(Action.BACK)
            .setShowKeyboardByDefault(!startWithVoice)

        if (isSearching) {
            builder.setLoading(true)
        } else if (results.isNotEmpty()) {
            val itemListBuilder = ItemList.Builder()
            results.forEach { itemListBuilder.addItem(it) }
            builder.setItemList(itemListBuilder.build())
        } else if (searchQuery.isNotEmpty()) {
            val itemList = ItemList.Builder()
                .setNoItemsMessage("No results found for '$searchQuery'")
                .build()
            builder.setItemList(itemList)
        }

        return builder.build()
    }
}
