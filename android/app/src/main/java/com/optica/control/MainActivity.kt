package com.optica.control

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.FileProvider
import com.chaquo.python.PyObject
import com.chaquo.python.Python
import com.chaquo.python.android.AndroidPlatform
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private val port = 8765
    private val baseUrl = "http://127.0.0.1:$port/"

    private var filePickerCallback: ValueCallback<Array<Uri>>? = null
    private val filePickerLauncher =
        registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
            val callback = filePickerCallback
            filePickerCallback = null
            callback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val webView = WebView(this)
        setContentView(webView)
        webView.settings.javaScriptEnabled = false
        webView.settings.domStorageEnabled = true

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val url = request.url

                if (url.host == "wa.me" || url.host == "api.whatsapp.com") {
                    openExternally(url)
                    return true
                }

                if (url.path == "/respaldo/exportar") {
                    exportarRespaldo(url.toString())
                    return true
                }

                return false
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView,
                filePathCallback: ValueCallback<Array<Uri>>,
                fileChooserParams: FileChooserParams
            ): Boolean {
                filePickerCallback = filePathCallback
                filePickerLauncher.launch("application/json")
                return true
            }
        }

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

    private fun openExternally(url: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, url))
        } catch (e: Exception) {
            Toast.makeText(this, "No se pudo abrir WhatsApp.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun exportarRespaldo(url: String) {
        thread {
            try {
                val connection = URL(url).openConnection() as HttpURLConnection
                connection.connectTimeout = 5000
                connection.readTimeout = 5000
                val bytes = connection.inputStream.use { it.readBytes() }
                connection.disconnect()

                val backupsDir = File(cacheDir, "backups").apply { mkdirs() }
                val file = File(backupsDir, "respaldo_optica.json")
                file.writeBytes(bytes)

                val uri = FileProvider.getUriForFile(
                    this, "$packageName.fileprovider", file
                )
                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "application/json"
                    putExtra(Intent.EXTRA_STREAM, uri)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }

                runOnUiThread {
                    startActivity(Intent.createChooser(shareIntent, "Guardar copia de seguridad"))
                }
            } catch (e: Exception) {
                runOnUiThread {
                    Toast.makeText(
                        this, "No se pudo generar la copia de seguridad.", Toast.LENGTH_SHORT
                    ).show()
                }
            }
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
