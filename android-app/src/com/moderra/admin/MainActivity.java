package com.moderra.admin;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.view.Window;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;

/** Asmalı Ambalaj yönetim paneli (/app) için hafif WebView kabuğu. İlk açılışta site adresi sorulur. */
public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private String site;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow(); w.setStatusBarColor(Color.parseColor("#6366F1"));
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setSupportZoom(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (site != null && u.toString().startsWith(site)) return false;
                if ("tel".equals(u.getScheme()) || "https".equals(u.getScheme()) || "http".equals(u.getScheme())) { startActivity(new Intent(Intent.ACTION_VIEW, u)); return true; }
                return false;
            }
            @Override public void onReceivedError(WebView v, int c, String d, String f) {
                if (f != null && site != null && f.startsWith(site) && c != -1) v.loadData("<body style='font-family:sans-serif;text-align:center;padding:40px'><h2>Bağlantı kurulamadı</h2><p>İnterneti kontrol edin.</p><button style='padding:14px 24px;font-size:16px' onclick='location.href=\"" + site + "/app\"'>Tekrar dene</button></body>", "text/html; charset=utf-8", "utf-8");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("image/*");
                startActivityForResult(Intent.createChooser(i, "Fotoğraf seç"), 1);
                return true;
            }
        });
        SharedPreferences sp = getSharedPreferences("m", MODE_PRIVATE);
        site = sp.getString("site", null);
        if (site == null) askSite(sp); else web.loadUrl(site + "/app");
    }

    private void askSite(final SharedPreferences sp) {
        final EditText et = new EditText(this);
        et.setHint("https://siteadresiniz.com"); et.setInputType(InputType.TYPE_TEXT_VARIATION_URI);
        new AlertDialog.Builder(this).setTitle("Site adresi").setMessage("Asmalı Ambalaj sitenizin adresini yazın (bir kez sorulur).")
            .setView(et).setCancelable(false).setPositiveButton("Tamam", new android.content.DialogInterface.OnClickListener() { public void onClick(android.content.DialogInterface d, int i) {
                String u = et.getText().toString().trim().replaceAll("/+$", "");
                if (!u.startsWith("http")) u = "https://" + u;
                if (!u.startsWith("https://")) u = "https://" + u.replaceFirst("^http://", "");
                site = u; sp.edit().putString("site", u).apply(); web.loadUrl(u + "/app");
            }}).show();
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        if (req == 1 && chooser != null) {
            Uri[] r = (res == RESULT_OK && data != null && data.getData() != null) ? new Uri[]{data.getData()} : null;
            chooser.onReceiveValue(r); chooser = null;
        }
    }

    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
