package com.oqvanta.vantaplus;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends BridgeActivity {

    // Known ad, popunder, tracker, and redirect domains blocked silently
    // so video streams, TMDB, and Firebase keep working smoothly.
    private static final Set<String> AD_DOMAINS = new HashSet<>(Arrays.asList(
            "doubleclick.net",
            "googlesyndication.com",
            "googleadservices.com",
            "adservice.google.com",
            "pagead2.googlesyndication.com",
            "popads.net",
            "popcash.net",
            "propellerads.com",
            "adsterra.com",
            "exoclick.com",
            "exosrv.com",
            "juicyads.com",
            "trafficjunky.com",
            "clickadu.com",
            "hilltopads.net",
            "monetag.com",
            "adnxs.com",
            "taboola.com",
            "outbrain.com",
            "mgid.com",
            "revcontent.com",
            "mc.yandex.ru",
            "histats.com",
            "amung.us",
            "pushwelcome.com",
            "notifpush.com",
            "onclkds.com",
            "highperformanceformat.com",
            "effectivegatecpm.com",
            "profitablegatecpm.com",
            "acscdn.com",
            "al5sm.com",
            "dolohen.com",
            "tsyndicate.com",
            "realsrv.com",
            "magsrv.com",
            "ad-maven.com",
            "admaven.com",
            "adtrue.com",
            "adskeeper.com",
            "bidvertiser.com",
            "revenuehits.com",
            "onclickalgo.com",
            "onclickmax.com",
            "pubfuture-ad.com",
            "galaksion.com",
            "richads.com",
            "evadav.com",
            "kadam.net",
            "zergnet.com",
            "criteo.com",
            "amazon-adsystem.com",
            "scorecardresearch.com",
            "quantserve.com",
            "pubmatic.com",
            "rubiconproject.com",
            "casalemedia.com",
            "openx.net",
            "smartadserver.com",
            "media.net",
            "unityads.unity3d.com",
            "applovin.com",
            "inmobi.com",
            "ironsrc.com",
            "vungle.com",
            "chartboost.com",
            "mintegral.com",
            "pangleglobal.com",
            "a-ads.com",
            "adcolony.com",
            "adcash.com",
            "yllix.com",
            "bidgear.com",
            "clickaine.com",
            "pushame.com",
            "adspyglass.com",
            "trafficfactory.biz",
            "trafmag.com",
            "dtscout.com",
            "syndication.realsrv.com"
    ));

    private static boolean isAdHost(String host) {
        if (host == null || host.isEmpty()) return false;
        String h = host.toLowerCase(Locale.ROOT);
        for (String blocked : AD_DOMAINS) {
            if (h.equals(blocked) || h.endsWith("." + blocked)) {
                return true;
            }
        }
        return false;
    }

    private static WebResourceResponse emptyResponse() {
        return new WebResourceResponse(
                "text/plain",
                StandardCharsets.UTF_8.name(),
                200,
                "OK",
                null,
                new ByteArrayInputStream(new byte[0])
        );
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        WebView webView = getBridge().getWebView();
        if (webView == null) return;

        // Block unwanted popup tabs/windows triggered by third-party video embeds
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);

        webView.setWebViewClient(new BridgeWebViewClient(getBridge()) {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri != null && isAdHost(uri.getHost())) {
                    return emptyResponse();
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) return true;

                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.ROOT) : "";
                // Block forced app-store / intent redirects from ads
                if ("intent".equals(scheme) || "market".equals(scheme)) {
                    return true;
                }
                // Block top-level navigation to known ad domains
                if (request.isForMainFrame() && isAdHost(uri.getHost())) {
                    return true;
                }
                return super.shouldOverrideUrlLoading(view, request);
            }
        });
    }
}
