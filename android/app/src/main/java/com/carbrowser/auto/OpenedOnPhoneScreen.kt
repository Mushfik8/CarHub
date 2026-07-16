package com.carbrowser.auto

import android.content.Intent
import android.net.Uri
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.model.*

/**
 * OpenedOnPhoneScreen - Shows a confirmation that the page was opened on the phone.
 */
class OpenedOnPhoneScreen(
    carContext: CarContext,
    private val url: String
) : Screen(carContext) {

    override fun onGetTemplate(): Template {
        val paneBuilder = Pane.Builder()

        paneBuilder.addRow(
            Row.Builder()
                .setTitle("Page opened on your phone")
                .addText(url)
                .build()
        )

        paneBuilder.addAction(
            Action.Builder()
                .setTitle("Go Back")
                .setOnClickListener { screenManager.pop() }
                .build()
        )

        return PaneTemplate.Builder(paneBuilder.build())
            .setTitle("Opened on Phone")
            .setHeaderAction(Action.BACK)
            .build()
    }
}
