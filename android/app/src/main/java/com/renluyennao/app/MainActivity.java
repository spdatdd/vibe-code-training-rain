package com.renluyennao.app;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AlertDialog;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Locale;

public class MainActivity extends BridgeActivity {

    // Tạm dừng ván đang chơi (giống bấm nút Dừng) – dùng khi app vào nền.
    private static final String JS_PAUSE =
        "(function(){var g=document.getElementById('screen-game'),b=document.getElementById('btn-pause');" +
        "if(g&&b&&!g.hidden)b.click();})()";

    // Đóng bảng mở khoá (premium.js).
    private static final String JS_CLOSE_PAYWALL =
        "(function(){var b=document.getElementById('pay-close');if(b)b.click();})()";

    // Báo cỡ chữ hệ thống cho web (settings.js dùng làm cỡ chữ mặc định). Người dùng đã tự chọn cỡ thì giữ nguyên.
    // Trang đầu tiên đã chạy xong script trước khi có giá trị này nên gắn lớp CSS luôn tại đây.
    private static final String JS_FONT_SCALE =
        "(function(f){try{localStorage.setItem('ren-luyen-nao:sys-font',f);" +
        "if((JSON.parse(localStorage.getItem('ren-luyen-nao:settings'))||{}).size)return;" +
        "var c=document.documentElement.classList;c.toggle('fs-xl',f>=1.3);c.toggle('fs-lg',f>=1.15&&f<1.3)}catch(e){}})(%.2f)";

    // Trả về "<trang>|<ngôn ngữ>": dialog = đang mở bảng mở khoá, home = trang chủ, playing = đang chơi, other = trang khác.
    private static final String JS_STATE =
        "(function(){var l='vi';try{l=(JSON.parse(localStorage.getItem('ren-luyen-nao:settings'))||{}).lang||'vi'}catch(e){}" +
        "var g=document.getElementById('screen-game'),s=document.getElementById('screen-pause');" +
        "var st=document.getElementById('paywall')?'dialog':/\\/(index\\.html)?$/.test(location.pathname)?'home':(g&&!g.hidden&&s&&s.hidden?'playing':'other');" +
        "return st+'|'+l})()";

    private AlertDialog exitDialog;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Không nhân thêm cỡ chữ của hệ thống (chữ bị to thêm, tràn màn hình): app có mục Cỡ chữ riêng,
        // máy đặt chữ to thì app tự chọn sẵn Lớn / Rất lớn (JS_FONT_SCALE).
        bridge.getWebView().getSettings().setTextZoom(100);
        hideSystemBars();
        // Plugin SystemBars của Capacitor áp cấu hình thanh hệ thống bằng tác vụ đẩy vào luồng chính
        // sau onCreate; ẩn lại sau đó để không bị hiện lại.
        getWindow().getDecorView().post(this::hideSystemBars);
        getWindow().getDecorView().postDelayed(this::hideSystemBars, 500);

        // Vùng camera/tai thỏ → biến CSS --cutout-* (dự phòng cho WebView < 140, nơi
        // env(safe-area-inset-*) luôn bằng 0). Đặt lại mỗi khi tải trang hoặc xoay màn hình.
        ViewCompat.setOnApplyWindowInsetsListener(getWindow().getDecorView(), (v, insets) -> {
            injectCutoutCss(insets);
            return insets;
        });
        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageCommitVisible(WebView view, String url) {
                view.evaluateJavascript(
                    String.format(Locale.US, JS_FONT_SCALE, getResources().getConfiguration().fontScale), null);
                injectCutoutCss(ViewCompat.getRootWindowInsets(getWindow().getDecorView()));
            }

            @Override
            public void onPageLoaded(WebView view) {
                injectCutoutCss(ViewCompat.getRootWindowInsets(getWindow().getDecorView()));
            }
        });

        // Nút Back: đang mở bảng mở khoá → đóng bảng; đang chơi → tạm dừng; trang chủ → hỏi thoát; trang khác → quay lại.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView web = bridge.getWebView();
                web.evaluateJavascript(JS_STATE, (res) -> {
                    String[] parts = (res == null ? "" : res.replace("\"", "")).split("\\|");
                    String state = parts[0];
                    boolean vi = parts.length < 2 || !"en".equals(parts[1]);
                    if ("dialog".equals(state)) {
                        web.evaluateJavascript(JS_CLOSE_PAYWALL, null);
                    } else if ("playing".equals(state)) {
                        web.evaluateJavascript(JS_PAUSE, null);
                    } else if ("home".equals(state) || !"other".equals(state)) {
                        confirmExit(vi);
                    } else if (web.canGoBack()) {
                        web.goBack();
                    } else {
                        web.evaluateJavascript("location.href=location.origin+'/index.html'", null);
                    }
                });
            }
        });
    }

    private void confirmExit(boolean vi) {
        if (exitDialog != null && exitDialog.isShowing()) return;
        exitDialog = new AlertDialog.Builder(this)
            .setTitle(vi ? "Thoát ứng dụng?" : "Exit the app?")
            .setMessage(vi ? "Bạn có muốn thoát Rèn luyện não không?" : "Do you want to close Brain Training?")
            .setPositiveButton(vi ? "Thoát" : "Exit", (d, w) -> finish())
            .setNegativeButton(vi ? "Ở lại" : "Stay", null)
            .setOnDismissListener((d) -> hideSystemBars())
            .show();
    }

    private void injectCutoutCss(WindowInsetsCompat insets) {
        if (insets == null || bridge == null || bridge.getWebView() == null) return;
        Insets c = insets.getInsets(WindowInsetsCompat.Type.displayCutout());
        float d = getResources().getDisplayMetrics().density;
        String js = String.format(Locale.US,
            "(function(s){s.setProperty('--cutout-top','%.1fpx');s.setProperty('--cutout-right','%.1fpx');" +
            "s.setProperty('--cutout-bottom','%.1fpx');s.setProperty('--cutout-left','%.1fpx')})(document.documentElement.style)",
            c.top / d, c.right / d, c.bottom / d, c.left / d);
        bridge.getWebView().post(() -> bridge.getWebView().evaluateJavascript(js, null));
    }

    // Toàn màn hình: ẩn thanh trạng thái + thanh điều hướng; vuốt từ mép để hiện tạm rồi tự ẩn.
    private void hideSystemBars() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    // Vào nền: dừng ván, dừng vẽ/âm thanh của WebView. Quay lại: chạy tiếp (ván vẫn ở màn Tạm dừng).
    @Override
    public void onPause() {
        WebView web = bridge != null ? bridge.getWebView() : null;
        if (web != null) {
            web.evaluateJavascript(JS_PAUSE, null);
            // KHÔNG gọi pauseTimers(): lệnh đó dừng JS của mọi WebView trong app, kể cả quảng cáo toàn màn hình
            // (nút đóng không hiện, người dùng bị kẹt).
            web.onPause();
        }
        super.onPause();
    }

    @Override
    public void onResume() {
        super.onResume();
        WebView web = bridge != null ? bridge.getWebView() : null;
        if (web != null) {
            web.onResume();
        }
        hideSystemBars();
    }
}
