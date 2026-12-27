package io.recrovatalent.app;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Downloads the newest APK and hands it to the Android installer, in place, without the download page. */
class UpdateFlow {

    interface Ui {
        void progress(int pct, String label);

        void failed(String message);

        void finished();
    }

    private static final String VERSION_URL = "https://recrovatalent.github.io/version.json";
    private static final int PURPLE = 0xFF5B2DE8;
    private static final int INK = 0xFF14122B;
    private static final int MUTED = 0xFF5A5670;

    private final Activity act;
    private View sheet;
    private TextView title;
    private TextView message;
    private TextView percent;
    private ProgressBar bar;
    private LinearLayout buttons;
    private File pendingApk;
    private boolean running;
    private String lastUrl;

    UpdateFlow(Activity activity) {
        this.act = activity;
    }

    // ---------- sheet ----------

    private int dp(float v) {
        return Math.round(android.util.TypedValue.applyDimension(
                android.util.TypedValue.COMPLEX_UNIT_DIP, v, act.getResources().getDisplayMetrics()));
    }

    private void buildSheet() {
        if (sheet != null) return;

        FrameLayout overlay = new FrameLayout(act);
        overlay.setBackgroundColor(0x99000000);
        overlay.setClickable(true);
        overlay.setFocusable(true);

        LinearLayout card = new LinearLayout(act);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_HORIZONTAL);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(0xFFFFFFFF);
        bg.setCornerRadius(dp(18));
        card.setBackground(bg);
        int pad = dp(22);
        card.setPadding(pad, pad, pad, pad);

        title = new TextView(act);
        title.setText("تحديث Recrova Talent");
        title.setTextColor(INK);
        title.setTextSize(17f);
        title.setGravity(Gravity.CENTER);
        card.addView(title, lp(-1, -2));

        message = new TextView(act);
        message.setTextColor(MUTED);
        message.setTextSize(13f);
        message.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams mlp = lp(-1, -2);
        mlp.topMargin = dp(8);
        card.addView(message, mlp);

        bar = new ProgressBar(act, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        bar.setProgress(0);
        bar.setProgressTintList(ColorStateList.valueOf(PURPLE));
        bar.setProgressBackgroundTintList(ColorStateList.valueOf(0xFFE7E0FF));
        LinearLayout.LayoutParams blp = lp(-1, dp(6));
        blp.topMargin = dp(16);
        card.addView(bar, blp);

        percent = new TextView(act);
        percent.setTextColor(PURPLE);
        percent.setTextSize(13f);
        percent.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams plp = lp(-1, -2);
        plp.topMargin = dp(10);
        card.addView(percent, plp);

        buttons = new LinearLayout(act);
        buttons.setOrientation(LinearLayout.HORIZONTAL);
        buttons.setGravity(Gravity.CENTER);
        buttons.setVisibility(View.GONE);
        LinearLayout.LayoutParams rlp = lp(-1, -2);
        rlp.topMargin = dp(16);
        card.addView(buttons, rlp);

        Button retry = new Button(act);
        retry.setText("حاول تاني");
        retry.setAllCaps(false);
        retry.setTextColor(0xFFFFFFFF);
        GradientDrawable rbg = new GradientDrawable();
        rbg.setColor(PURPLE);
        rbg.setCornerRadius(dp(22));
        retry.setBackground(rbg);
        retry.setOnClickListener(v -> {
            hide();
            start(lastUrl, currentUi);
        });

        Button later = new Button(act);
        later.setText("لاحقًا");
        later.setAllCaps(false);
        later.setTextColor(PURPLE);
        later.setBackgroundColor(0x00000000);
        later.setOnClickListener(v -> hide());

        buttons.addView(retry, lp(-2, dp(42)));
        LinearLayout.LayoutParams llp = lp(-2, dp(42));
        llp.leftMargin = dp(10);
        buttons.addView(later, llp);

        int width = Math.min(dp(340), act.getResources().getDisplayMetrics().widthPixels - dp(48));
        FrameLayout.LayoutParams cardLp = new FrameLayout.LayoutParams(width, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        overlay.addView(card, cardLp);

        sheet = overlay;
    }

    private LinearLayout.LayoutParams lp(int w, int h) {
        return new LinearLayout.LayoutParams(w, h);
    }

    void showProgress(int pct, String label) {
        if (act.isFinishing()) return;
        buildSheet();
        if (sheet.getParent() == null && act.getWindow() != null) {
            ((ViewGroup) act.getWindow().getDecorView()).addView(sheet,
                    new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        }
        bar.setIndeterminate(pct < 0);
        if (pct >= 0) bar.setProgress(pct);
        percent.setText(pct >= 0 ? pct + "%" : "");
        message.setText(label == null ? "" : label);
        buttons.setVisibility(View.GONE);
    }

    void showFailure(String reason) {
        if (act.isFinishing()) return;
        buildSheet();
        if (sheet.getParent() == null && act.getWindow() != null) {
            ((ViewGroup) act.getWindow().getDecorView()).addView(sheet,
                    new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        }
        bar.setVisibility(View.GONE);
        percent.setVisibility(View.GONE);
        title.setText("التحديث مكمّلش");
        message.setText(reason == null ? "حصلت مشكلة في التنزيل. جرّب تاني." : reason);
        buttons.setVisibility(View.VISIBLE);
    }

    void hide() {
        if (sheet != null && sheet.getParent() != null) {
            ((ViewGroup) sheet.getParent()).removeView(sheet);
        }
        if (sheet != null) {
            bar.setVisibility(View.VISIBLE);
            percent.setVisibility(View.VISIBLE);
        }
    }

    // ---------- download ----------

    private Ui currentUi;

    void start(String apkUrl, Ui ui) {
        if (running) return;
        running = true;
        lastUrl = apkUrl;
        currentUi = ui;
        if (ui != null) ui.progress(-1, "بيتم تجهيز التحديث…");

        new Thread(() -> {
            try {
                String url = apkUrl;
                if (url == null || !url.toLowerCase().contains(".apk")) {
                    JSONObject json = new JSONObject(fetchText(VERSION_URL + "?cb=" + System.currentTimeMillis()));
                    url = json.getString("apk");
                }
                File dir = new File(act.getCacheDir(), "updates");
                if (!dir.exists() && !dir.mkdirs()) throw new IOException("no cache dir");
                File out = new File(dir, "recrova-update.apk");
                if (out.exists() && !out.delete()) throw new IOException("stale apk");
                download(url, out);
                if (out.length() < 1000000L) throw new IOException("incomplete apk (" + out.length() + " bytes)");
                pendingApk = out;
                act.runOnUiThread(() -> {
                    hide();
                    launchInstall(out);
                });
            } catch (Exception e) {
                final String reason = describe(e);
                act.runOnUiThread(() -> {
                    if (ui != null) ui.failed(reason);
                });
            } finally {
                running = false;
            }
        }, "rv-update").start();
    }

    private String describe(Exception e) {
        String m = e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
        if (m.startsWith("http ")) return "السيرفر رجّع خطأ " + m.substring(5) + ". جرّب تاني.";
        if (m.startsWith("incomplete")) return "الملف نزل ناقص. جرّب تاني.";
        return "النت قطع أو التنزيل اتوقف. جرّب تاني.";
    }

    private void download(String url, File out) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setInstanceFollowRedirects(true);
        conn.setConnectTimeout(20000);
        conn.setReadTimeout(40000);
        conn.setRequestProperty("User-Agent", "RecrovaApp/" + BuildConfig.VERSION_NAME);
        int code = conn.getResponseCode();
        if (code >= 400) throw new IOException("http " + code);
        long total = conn.getContentLengthLong();
        InputStream in = conn.getInputStream();
        FileOutputStream fo = new FileOutputStream(out);
        try {
            byte[] buf = new byte[32 * 1024];
            long got = 0;
            int lastPct = -1;
            int n;
            while ((n = in.read(buf)) > 0) {
                fo.write(buf, 0, n);
                got += n;
                int pct = total > 0 ? (int) (got * 100 / total) : -1;
                if (pct != lastPct) {
                    lastPct = pct;
                    final int p = pct;
                    final String label = total > 0 ? "بيتم تنزيل النسخة الجديدة" : "بيتم تنزيل النسخة الجديدة…";
                    act.runOnUiThread(() -> {
                        if (currentUi != null) currentUi.progress(p, label);
                    });
                }
            }
            fo.flush();
        } finally {
            try {
                in.close();
            } catch (IOException ignored) {
            }
            fo.close();
            conn.disconnect();
        }
    }

    private String fetchText(String url) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setInstanceFollowRedirects(true);
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(15000);
        conn.setRequestProperty("User-Agent", "RecrovaApp/" + BuildConfig.VERSION_NAME);
        conn.setRequestProperty("Cache-Control", "no-store");
        InputStream in = conn.getInputStream();
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        in.close();
        conn.disconnect();
        return bo.toString("UTF-8");
    }

    // ---------- install ----------

    void launchInstall(File apk) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !act.getPackageManager().canRequestPackageInstalls()) {
            pendingApk = apk;
            try {
                Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + act.getPackageName()));
                act.startActivity(settings);
                Toast.makeText(act, "اسمح بالتثبيت من Recrova، وبعدها التثبيت هيكمّل لوحده", Toast.LENGTH_LONG).show();
            } catch (Exception e) {
                Toast.makeText(act, "افتح الإعدادات واسمح بتثبيت التطبيقات لـ Recrova", Toast.LENGTH_LONG).show();
            }
            return;
        }
        openInstaller(apk);
    }

    void resumePendingInstall() {
        if (pendingApk == null || !pendingApk.exists()) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !act.getPackageManager().canRequestPackageInstalls()) {
            return;
        }
        File apk = pendingApk;
        pendingApk = null;
        openInstaller(apk);
    }

    private void openInstaller(File apk) {
        try {
            Uri uri = FileProvider.getUriForFile(act, act.getPackageName() + ".fileprovider", apk);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            act.startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(act, "مش قادر أفتح المثبّت. جرّب تاني.", Toast.LENGTH_LONG).show();
        }
    }
}
