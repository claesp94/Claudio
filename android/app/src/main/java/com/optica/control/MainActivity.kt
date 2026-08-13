package com.optica.control

import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import com.chaquo.python.PyObject
import com.chaquo.python.Python
import com.chaquo.python.android.AndroidPlatform
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private val port = 8765
    private val baseUrl = "http://127.0.0.1:$port/"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val webView = WebView(this)
        setContentView(webView)
        webView.settings.javaScriptEnabled = false
        webView.settings.domStorageEnabled = true
        webView.webViewClient = object : WebViewClient() {}

        if (!Python.isStarted()) {
            Python.start(AndroidPlatform(this))
        }
        val py = Python.getInstance()
        val server: PyObject = py.getModule("server")
        server.callAttr("start", filesDir.absolutePath, port)

        thread {
            waitForServer()
            runOnUiThread { webView.loadUrl(baseUrl) }
        }
    }

    private fun waitForServer() {
        val deadline = System.currentTimeMillis() + 15_000
        while (System.currentTimeMillis() < deadline) {
            try {
                val connection = URL(baseUrl).openConnection() as HttpURLConnection
                connection.connectTimeout = 500
                connection.readTimeout = 500
                connection.requestMethod = "GET"
                if (connection.responseCode in 200..499) {
                    connection.disconnect()
                    return
                }
                connection.disconnect()
            } catch (e: Exception) {
                // Server not ready yet, retry.
            }
            Thread.sleep(150)
        }
    }
}
