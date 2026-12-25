package com.oqvanta.vantaplus;

import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.BridgeWebViewClient;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends BridgeActivity {

    // Known ad, popunder, betting, tracker, and redirect domains blocked silently
    // so video streams, TMDB, and Firebase keep working smoothly.
    private static final Set<String> AD_DOMAINS = new HashSet<>(Arrays.asList(
            "doubleclick.net",
            "googlesyndication.com",
            "googleadservices.com",
            "adservice.google.com",
            "pagead2.googlesyndication.com",
            "imasdk.googleapis.com",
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
            "syndication.realsrv.com",
            // Additional popunder / video-embed ad & betting redirect domains
            "1xbet.com",
            "1x-bet.com",
            "1xbet.co",
            "1xlite-09876.top",
            "melbet.com",
            "mostbet.com",
            "betwinner.com",
            "linebet.com",
            "parimatch.com",
            "a13x.net",
            "alwingulla.com",
            "aniview.com",
            "adsco.re",
            "adtelligent.com",
            "adxadserv.com",
            "bnhtml.com",
            "bngpt.com",
            "bongacams.com",
            "chaturbate.com",
            "cleverwebserver.com",
            "content-loader.com",
            "detroitchic.com",
            "dismas.org",
            "doath.net",
            "e-volution.ai",
            "faphouse.com",
            "flickstree.com",
            "footbalia.com",
            "freecam.chat",
            "g2g.com",
            "go2cloud.org",
            "growcdnssedge.com",
            "hbagency.ai",
            "highcpmrevenuegate.com",
            "intergient.com",
            "jads.co",
            "kiosked.com",
            "livejasmin.com",
            "lzjl.com",
            "mellowads.com",
            "n2n.io",
            "nexac.com",
            "nobid.io",
            "onclickperformance.com",
            "onclickprediction.com",
            "onmarshtompor.com",
            "opti-digital.com",
            "pahp.net",
            "plugrush.com",
            "popunder.net",
            "porntube.com",
            "propu.sh",
            "publift.com",
            "pubwise.io",
            "redirectingat.com",
            "retargetly.com",
            "rtbhouse.com",
            "sacdnssedge.com",
            "sape.ru",
            "sekindo.com",
            "servenobid.com",
            "sharethrough.com",
            "shb-sync.com",
            "shrinkearn.com",
            "simple-analytics.com",
            "skimresources.com",
            "sliide.com",
            "spotxchange.com",
            "springserve.com",
            "statcounter.com",
            "stripchat.com",
            "t.dtscdn.com",
            "teads.tv",
            "thepopunder.com",
            "topcreativeformat.com",
            "trafficstars.com",
            "traffichaus.com",
            "trafficforce.com",
            "undertone.com",
            "vidible.tv",
            "viiadr.com",
            "voluumtrk.com",
            "whos.amung.us",
            "yieldlab.net",
            "yieldmo.com",
            "zedo.com",
            "zeropark.com"
    ));

    // Only these hosts are allowed in the top-level (main frame) WebView.
    // Everything else (e.g., ad redirects from video embeds) is blocked so
    // clicking a video can NEVER hijack the app or launch Chrome.
    private static final Set<String> ALLOWED_MAIN_FRAME_HOSTS = new HashSet<>(Arrays.asList(
            "localhost",
            "127.0.0.1",
            "accounts.google.com",
            "firebaseapp.com",
            "web.app",
            "googleapis.com",
            "googleusercontent.com",
            "gstatic.com",
            "challenges.cloudflare.com"
    ));

    private static boolean matchesDomainSet(String host, Set<String> domains) {
        if (host == null || host.isEmpty()) return false;
        String h = host.toLowerCase(Locale.ROOT);
        for (String domain : domains) {
            if (h.equals(domain) || h.endsWith("." + domain)) {
                return true;
            }
        }
        return false;
    }

    private static boolean isAdHost(String host) {
        if (host == null || host.isEmpty()) return false;
        String h = host.toLowerCase(Locale.ROOT);
        if (matchesDomainSet(h, AD_DOMAINS)) {
            return true;
        }
        // Heuristic for common rotating popunder / betting / ad subdomains
        return h.startsWith("ad.")
                || h.startsWith("ads.")
                || h.startsWith("adserver.")
                || h.startsWith("pop.")
                || h.startsWith("popunder.")
                || h.startsWith("syndication.")
                || h.contains("1xbet")
                || h.contains("popunder")
                || h.contains("adsterra")
                || h.contains("propeller")
                || h.contains("exoclick");
    }

    private static boolean isAdUrl(Uri uri) {
        if (uri == null) return false;
        if (isAdHost(uri.getHost())) return true;

        String path = uri.getPath() != null ? uri.getPath().toLowerCase(Locale.ROOT) : "";
        String full = uri.toString().toLowerCase(Locale.ROOT);

        // Never block legitimate video playlists, segments, or subtitle files
        if (path.endsWith(".m3u8") || path.endsWith(".mp4") || path.endsWith(".ts")
                || path.endsWith(".m4s") || path.endsWith(".vtt") || path.endsWith(".srt")) {
            return false;
        }

        // Never block TMDB / Firebase / app assets
        String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.ROOT) : "";
        if (host.equals("localhost") || host.equals("127.0.0.1")
                || host.endsWith("themoviedb.org") || host.endsWith("tmdb.org")
                || host.endsWith("firebaseio.com") || host.endsWith("firebaseapp.com")
                || host.endsWith("googleapis.com") || host.endsWith("gstatic.com")) {
            return false;
        }

        return path.contains("/popunder")
                || path.contains("/popads")
                || path.contains("/vast.xml")
                || path.contains("/vpaid")
                || path.contains("/adserver")
                || path.contains("/pagead/")
                || path.contains("/ads/vast")
                || full.contains("zoneid=")
                || full.contains("popunder=");
    }

    private static boolean isAllowedMainFrameHost(String host, String appHost) {
        if (host == null || host.isEmpty()) return false;
        String h = host.toLowerCase(Locale.ROOT);
        if (appHost != null && !appHost.isEmpty() && h.equals(appHost.toLowerCase(Locale.ROOT))) {
            return true;
        }
        return matchesDomainSet(h, ALLOWED_MAIN_FRAME_HOSTS);
    }

    private static WebResourceResponse emptyResponseFor(Uri uri) {
        String path = uri != null && uri.getPath() != null
                ? uri.getPath().toLowerCase(Locale.ROOT)
                : "";
        String mime = "text/plain";
        if (path.endsWith(".js")) {
            mime = "application/javascript";
        } else if (path.endsWith(".css")) {
            mime = "text/css";
        }
        return new WebResourceResponse(
                mime,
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

        final String appHost = getBridge().getHost();

        // Intercept and silently swallow window.open() / target="_blank" popups
        // via WebChromeClient.onCreateWindow returning false.
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(true);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.setWebChromeClient(new BridgeWebChromeClient(getBridge()) {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                // Swallow all popup windows/tabs spawned by third-party video embeds
                return false;
            }
        });

        webView.setWebViewClient(new BridgeWebViewClient(getBridge()) {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri != null && isAdUrl(uri)) {
                    return emptyResponseFor(uri);
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) return true;

                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.ROOT) : "";
                // Only allow http/https navigation; block intent://, market://, tel:, etc.
                if (!"http".equals(scheme) && !"https".equals(scheme)) {
                    return true;
                }

                // Block ad/popunder URLs everywhere (main frame & iframes)
                if (isAdUrl(uri)) {
                    return true;
                }

                // For main frame: ONLY allow our app and auth hosts.
                // Never call super.shouldOverrideUrlLoading() for unknown external URLs
                // because Capacitor's BridgeWebViewClient calls bridge.launchIntent(url),
                // which opens Chrome!
                if (request.isForMainFrame()) {
                    if (isAllowedMainFrameHost(uri.getHost(), appHost)) {
                        return false;
                    }
                    return true;
                }

                // For subframes (video player iframes): stay inside the iframe only
                return false;
            }
        });
    }
}
