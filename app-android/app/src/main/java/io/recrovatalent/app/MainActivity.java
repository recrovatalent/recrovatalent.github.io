package io.recrovatalent.app;

import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.AccelerateInterpolator;
import android.view.animation.DecelerateInterpolator;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;

public class MainActivity extends Activity {

    static final String HOME = "https://recrovatalent.github.io/";
    private static final long FLIP_IN_MS = 780L;
    private static final long FLIP_OUT_MS = 460L;
    private static final long MIN_SPLASH_MS = 2900L;
    private static final long MAX_SPLASH_MS = 6500L;

    private static final int PURPLE_DEEP = 0xFF2B1266;
    private static final int PURPLE_BRAND = 0xFF5B2DE8;
    private static final int LIGHT_BG = 0xFFFFFFFF;
    private static final int LIGHT_CIRCLE = 0xFFF4F0FF;

    private WebView web;
    private FrameLayout root;
    private View splash;
    private View splashCard;
    private long splashStart;
    private boolean painted;
    private boolean handedOver;
    private UpdateFlow updateFlow;
    private UpdateFlow.Ui updateUi;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(themeDark() ? PURPLE_DEEP : LIGHT_BG);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setSupportMultipleWindows(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString().replace("; wv", "") + " RecrovaApp/" + BuildConfig.VERSION_NAME);

        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleUrl(request.getUrl());
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                // The native launch screen already plays the flip card, so the page's own
                // cover stays a static copy of the same artwork until it hands over.
                view.evaluateJavascript(
                        "(function(){function go(){try{var s=document.createElement('style');" +
                        "s.textContent='#rvveil .rvc{animation:none!important;transform:none!important}';" +
                        "document.head&&document.head.appendChild(s)}catch(e){}}" +
                        "if(document.head)go();else document.addEventListener('DOMContentLoaded',go,{once:true});" +
                        "setTimeout(go,1200);})()", null);
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                painted = true;
                tryHandOver();
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                painted = true;
                readTheme();
                tryHandOver();
            }
        });

        web.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            if (isApk(url)) startUpdate(url);
        });

        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        splash = buildSplash();
        root.addView(splash, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        setContentView(root);

        updateFlow = new UpdateFlow(this);
        updateUi = new UpdateFlow.Ui() {
            @Override
            public void progress(int pct, String label) {
                if (updateFlow != null) updateFlow.showProgress(pct, label);
            }

            @Override
            public void failed(String message) {
                if (updateFlow != null) updateFlow.showFailure(message);
            }

            @Override
            public void finished() {
                if (updateFlow != null) updateFlow.hide();
            }
        };

        splashStart = SystemClock.uptimeMillis();
        splash.post(this::playFlipIn);
        root.postDelayed(this::tryHandOver, MIN_SPLASH_MS + 50);
        root.postDelayed(this::tryHandOver, MAX_SPLASH_MS);

        if (savedInstanceState == null) {
            web.loadUrl(HOME + "?appv=" + BuildConfig.VERSION_NAME);
        } else {
            web.restoreState(savedInstanceState);
        }
    }

    // ---------- launch screen ----------

    private boolean themeDark() {
        String t = prefs().getString("theme", "dark");
        if ("light".equals(t)) return false;
        if ("system".equals(t)) {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES;
        }
        return true;
    }

    private View buildSplash() {
        boolean dark = themeDark();
        FrameLayout cover = new FrameLayout(this);
        cover.setBackgroundColor(dark ? PURPLE_DEEP : LIGHT_BG);
        cover.setClickable(true);

        FrameLayout card = new FrameLayout(this);
        GradientDrawable oval = new GradientDrawable();
        oval.setShape(GradientDrawable.OVAL);
        oval.setColor(dark ? LIGHT_BG : LIGHT_CIRCLE);
        card.setBackground(oval);
        splashCard = card;

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.rv_logo);
        FrameLayout.LayoutParams logoLp = new FrameLayout.LayoutParams(dp(96), dp(96), Gravity.CENTER);
        card.addView(logo, logoLp);

        FrameLayout.LayoutParams cardLp = new FrameLayout.LayoutParams(dp(118), dp(118), Gravity.CENTER);
        cover.addView(card, cardLp);
        return cover;
    }

    private void playFlipIn() {
        if (splashCard == null) return;
        splashCard.setCameraDistance(dp(118) * 8f);
        splashCard.setRotationY(-96f);
        splashCard.setScaleX(0.9f);
        splashCard.setScaleY(0.9f);
        splashCard.setAlpha(0f);

        ObjectAnimator flip = ObjectAnimator.ofFloat(splashCard, "rotationY", -96f, 0f);
        flip.setDuration(FLIP_IN_MS);
        flip.setInterpolator(new DecelerateInterpolator(1.6f));
        ObjectAnimator sx = ObjectAnimator.ofFloat(splashCard, "scaleX", 0.9f, 1f);
        sx.setDuration(FLIP_IN_MS);
        sx.setInterpolator(new DecelerateInterpolator(1.6f));
        ObjectAnimator sy = ObjectAnimator.ofFloat(splashCard, "scaleY", 0.9f, 1f);
        sy.setDuration(FLIP_IN_MS);
        sy.setInterpolator(new DecelerateInterpolator(1.6f));
        ObjectAnimator fade = ObjectAnimator.ofFloat(splashCard, "alpha", 0f, 1f);
        fade.setDuration(430L);
        fade.setInterpolator(new DecelerateInterpolator());

        AnimatorSet set = new AnimatorSet();
        set.playTogether(flip, sx, sy, fade);
        set.start();
    }

    private void tryHandOver() {
        if (handedOver || splash == null) return;
        long elapsed = SystemClock.uptimeMillis() - splashStart;
        if (!painted && elapsed < MAX_SPLASH_MS) {
            root.postDelayed(this::tryHandOver, 150);
            return;
        }
        if (elapsed < MIN_SPLASH_MS) {
            root.postDelayed(this::tryHandOver, MIN_SPLASH_MS - elapsed + 20);
            return;
        }
        handedOver = true;

        splashCard.setCameraDistance(dp(118) * 8f);
        ObjectAnimator flip = ObjectAnimator.ofFloat(splashCard, "rotationY", 0f, 96f);
        flip.setDuration(FLIP_OUT_MS);
        flip.setInterpolator(new AccelerateInterpolator());
        ObjectAnimator fade = ObjectAnimator.ofFloat(splashCard, "alpha", 1f, 0f);
        fade.setDuration(FLIP_OUT_MS);
        ObjectAnimator sx = ObjectAnimator.ofFloat(splashCard, "scaleX", 1f, 0.92f);
        sx.setDuration(FLIP_OUT_MS);
        ObjectAnimator sy = ObjectAnimator.ofFloat(splashCard, "scaleY", 1f, 0.92f);
        sy.setDuration(FLIP_OUT_MS);

        AnimatorSet set = new AnimatorSet();
        set.playTogether(flip, fade, sx, sy);
        set.addListener(new android.animation.AnimatorListenerAdapter() {
            @Override
            public void onAnimationEnd(android.animation.Animator animation) {
                if (splash != null && splash.getParent() != null) {
                    ((ViewGroup) splash.getParent()).removeView(splash);
                }
                splash = null;
                splashCard = null;
            }
        });
        set.start();
    }

    // ---------- urls, updates ----------

    private boolean isApk(String url) {
        if (url == null) return false;
        String clean = url;
        int q = clean.indexOf('?');
        if (q > -1) clean = clean.substring(0, q);
        return clean.toLowerCase().endsWith(".apk");
    }

    private boolean isDownloadPage(Uri uri) {
        if (uri == null || uri.getHost() == null) return false;
        String host = uri.getHost().toLowerCase();
        String path = uri.getPath() == null ? "" : uri.getPath().toLowerCase();
        return host.endsWith("recrovatalent.github.io") && path.endsWith("/download.html");
    }

    private boolean handleUrl(Uri uri) {
        if (uri == null) return false;
        if (isApk(uri.toString())) {
            startUpdate(uri.toString());
            return true;
        }
        if (isDownloadPage(uri)) {
            // Never show the download page inside the installed app: update in place instead.
            startUpdate(null);
            return true;
        }
        return false;
    }

    private void startUpdate(String apkUrl) {
        if (updateFlow == null) return;
        updateFlow.start(apkUrl, updateUi);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (updateFlow != null) updateFlow.resumePendingInstall();
    }

    // ---------- helpers ----------

    private SharedPreferences prefs() {
        return getSharedPreferences("rv", Context.MODE_PRIVATE);
    }

    private void readTheme() {
        if (web == null) return;
        web.evaluateJavascript(
                "(function(){try{return localStorage.getItem('rt_theme')||'dark'}catch(e){return 'dark'}})()",
                value -> {
                    if (value == null) return;
                    String t = value.replace("\"", "").trim();
                    if (t.isEmpty()) return;
                    prefs().edit().putString("theme", t).apply();
                });
    }

    int dp(float value) {
        return Math.round(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics()));
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (web != null) web.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
