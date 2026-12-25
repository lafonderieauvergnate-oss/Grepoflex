package fr.grepoflex.ophioussa;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;

/** Le jeu, embarqué dans l'appli et servi sans réseau sous une adresse réservée par Android à cet usage. */
public class Jeu extends Activity {
  static final String HOTE = "appassets.androidplatform.net";
  WebView vue;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    try { // dessiner aussi autour de la caméra (API 28)
      WindowManager.LayoutParams p = getWindow().getAttributes();
      WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1);
      getWindow().setAttributes(p);
    } catch (Exception e) { /* appareil plus ancien : pas d'encoche */ }
    setVolumeControlStream(AudioManager.STREAM_MUSIC);
    vue = new WebView(this);
    vue.setBackgroundColor(0xff0c2a33);
    vue.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = vue.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    vue.addJavascriptInterface(new Pont(), "OphApp");
    vue.setWebViewClient(new Client());
    setContentView(vue);
    plein();
    vue.loadUrl("https://" + HOTE + "/index.html");
  }

  void plein() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) plein(); }
  @Override protected void onResume() { super.onResume(); vue.onResume(); }
  @Override protected void onPause() {
    vue.evaluateJavascript("window.OPH&&OPH.G.on&&!OPH.g.S.dead&&OPH.g.save(1)", null);
    vue.onPause();
    super.onPause();
  }
  @Override protected void onDestroy() { vue.destroy(); super.onDestroy(); }

  @Override public void onBackPressed() {
    vue.evaluateJavascript("!!(window.OPH&&OPH.retour())", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) { if (!"true".equals(r)) moveTaskToBack(true); }
    });
  }

  /** Copier et coller une partie : la seule chose que le jeu demande au téléphone. */
  class Pont {
    @JavascriptInterface public void copie(final String t) {
      runOnUiThread(new Runnable() { @Override public void run() { presse().setPrimaryClip(ClipData.newPlainText("Ophioussa", t)); } });
    }
    @JavascriptInterface public String colle() {
      FutureTask<String> f = new FutureTask<String>(new Callable<String>() {
        @Override public String call() {
          ClipData c = presse().getPrimaryClip();
          return c == null || c.getItemCount() == 0 ? "" : String.valueOf(c.getItemAt(0).coerceToText(Jeu.this));
        }
      });
      runOnUiThread(f);
      try { return f.get(3, TimeUnit.SECONDS); } catch (Exception e) { return ""; }
    }
  }
  ClipboardManager presse() { return (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE); }

  class Client extends WebViewClient {
    @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !u.startsWith("https://" + HOTE + "/"); }
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
      String c = q.getUrl().getPath();
      if (!"https".equals(q.getUrl().getScheme())) return null; // blob: et data: restent dans la page
      if (HOTE.equals(q.getUrl().getHost()) && c != null) {
        if (c.equals("/")) c = "/index.html";
        try {
          InputStream f = getAssets().open("jeu" + c);
          Map<String, String> h = new HashMap<String, String>();
          h.put("Cache-Control", "no-cache");
          return new WebResourceResponse(type(c), texte(c) ? "utf-8" : null, 200, "OK", h, f);
        } catch (IOException e) { /* absent : 404 plus bas */ }
      }
      return new WebResourceResponse("text/plain", "utf-8", 404, "Absent", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }
  }
  static boolean texte(String c) { return c.endsWith(".js") || c.endsWith(".html") || c.endsWith(".css"); }
  static String type(String c) {
    if (c.endsWith(".js")) return "text/javascript";
    if (c.endsWith(".html")) return "text/html";
    if (c.endsWith(".css")) return "text/css";
    if (c.endsWith(".webp")) return "image/webp";
    if (c.endsWith(".jpg")) return "image/jpeg";
    if (c.endsWith(".woff2")) return "font/woff2";
    return "application/octet-stream";
  }
}
