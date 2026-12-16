(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module && module.exports) {
    module.exports = api;
  } else {
    root.RawatMotorSwRules = api;
  }
})(typeof self !== "undefined" ? self : globalThis, function () {
  var CACHE_PREFIX = "rawatmotor-";
  var CACHE_VERSION = "rawatmotor-v6";
  var STATIC_CACHE_NAME = CACHE_VERSION + "-static";
  var HTML_CACHE_NAME = CACHE_VERSION + "-html";
  var IMAGE_CACHE_NAME = CACHE_VERSION + "-images";
  var MAX_IMAGE_CACHE_ENTRIES = 30;
  var MAX_STATIC_CACHE_ENTRIES = 80;

  // Daftar App Shell terpusat agar mudah ditambah pada fase berikutnya
  var APP_SHELL_ASSETS = [
    "/",
    "/jadwal-servis",
    "/panduan",
    "/privasi",
    "/sumber",
    "/manifest.webmanifest",
    "/icon",
    "/icon-192",
    "/icon-maskable",
    "/apple-icon",
  ];

  function readHeader(headers, name) {
    if (!headers) return "";
    var target = name.toLowerCase();
    if (typeof headers.get === "function") {
      return headers.get(name) || headers.get(target) || "";
    }
    var keys = Object.keys(headers);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === target) {
        return String(headers[keys[i]] || "");
      }
    }
    return "";
  }

  function shouldIgnoreRequest(req) {
    if (!req || req.method !== "GET") return true;
    var parsed;
    try {
      parsed = new URL(req.url, req.origin);
    } catch {
      return true;
    }

    if (req.origin && parsed.origin !== req.origin) return true;
    var pathname = parsed.pathname || "/";
    if (
      pathname === "/api" ||
      pathname.indexOf("/api/") === 0 ||
      pathname.indexOf("/dev/") === 0 ||
      pathname === "/sw.js" ||
      pathname === "/sw-rules.js"
    ) {
      return true;
    }

    if (parsed.searchParams && parsed.searchParams.has("_rsc")) {
      return true;
    }

    var headers = req.headers;
    if (
      readHeader(headers, "RSC") ||
      readHeader(headers, "Next-Router-Prefetch") ||
      readHeader(headers, "Next-Url") ||
      readHeader(headers, "Range")
    ) {
      return true;
    }

    return false;
  }

  function getCacheStrategy(req) {
    if (shouldIgnoreRequest(req)) return "ignore";

    var parsed = new URL(req.url, req.origin);
    var pathname = parsed.pathname || "/";
    var accept = readHeader(req.headers, "accept");

    if (req.mode === "navigate" || accept.indexOf("text/html") !== -1) {
      return "network-first-html";
    }

    if (
      pathname.indexOf("/_next/static/") === 0 ||
      /\.(?:woff2?|ttf|otf|css|js)$/i.test(pathname)
    ) {
      return "cache-first-static";
    }

    if (
      pathname.indexOf("/images/") === 0 ||
      pathname === "/icon" ||
      pathname === "/icon-192" ||
      pathname === "/icon-maskable" ||
      pathname === "/apple-icon" ||
      /\.(?:png|jpe?g|webp|svg|ico|gif)$/i.test(pathname)
    ) {
      return "stale-while-revalidate-image";
    }

    return "network-first";
  }

  function getObsoleteCacheKeys(keys, activeCaches) {
    var activeSet = {};
    for (var i = 0; i < activeCaches.length; i++) {
      activeSet[activeCaches[i]] = true;
    }
    return (keys || []).filter(function (k) {
      return k.indexOf(CACHE_PREFIX) === 0 && !activeSet[k];
    });
  }

  return {
    CACHE_PREFIX: CACHE_PREFIX,
    CACHE_VERSION: CACHE_VERSION,
    STATIC_CACHE_NAME: STATIC_CACHE_NAME,
    HTML_CACHE_NAME: HTML_CACHE_NAME,
    IMAGE_CACHE_NAME: IMAGE_CACHE_NAME,
    MAX_IMAGE_CACHE_ENTRIES: MAX_IMAGE_CACHE_ENTRIES,
    MAX_STATIC_CACHE_ENTRIES: MAX_STATIC_CACHE_ENTRIES,
    APP_SHELL_ASSETS: APP_SHELL_ASSETS,
    shouldIgnoreRequest: shouldIgnoreRequest,
    getCacheStrategy: getCacheStrategy,
    getObsoleteCacheKeys: getObsoleteCacheKeys,
  };
});
