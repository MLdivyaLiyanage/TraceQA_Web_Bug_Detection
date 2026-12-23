"use strict";

window.TracePages = (() => {
  const files = {
    login: "login.html", register: "register.html", overview: "dashboard.html",
    "new-test": "new-test.html", "test-reports": "test-reports.html",
    "diagnostic-reports": "diagnostic-reports.html", "manual-review": "manual-review.html",
    run: "run.html", diagnosis: "diagnosis.html"
  };

  function url(path) {
    const [routePath, search = ""] = path.replace(/^#/, "").split("?");
    const [route, id] = routePath.split("/");
    if (!files[route]) return null;
    const params = new URLSearchParams(search);
    if (id) params.set("id", id);
    return files[route] + (params.size ? "?" + params.toString() : "");
  }

  function go(path, replace = false) {
    const target = url(path);
    if (target) replace ? location.replace(target) : location.assign(target);
  }

  function current() {
    const filename = location.pathname.split("/").pop();
    const route = Object.keys(files).find(key => files[key] === filename) || "login";
    const params = new URLSearchParams(location.search);
    return { route, id: params.get("id"), query: params.toString() };
  }

  function updateLinks(root = document) {
    root.querySelectorAll('a[href^="#"]').forEach(link => {
      const target = url(link.getAttribute("href"));
      if (target) link.setAttribute("href", target);
    });
  }

  // Convert links produced by shared view templates to actual page URLs.
  new MutationObserver(() => updateLinks()).observe(document.body, { childList: true, subtree: true });
  updateLinks();
  // Preserve bookmarks from the earlier hash-based prototype.
  function legacyRoute() {
    if (url(location.hash)) go(location.hash, true);
  }
  window.addEventListener("hashchange", legacyRoute);
  window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
  });
  legacyRoute();
  return { current, go };
})();
