/*
 * Навігатор репо: будує бокове меню з window.NAV_TREE (_nav/tree.js).
 *
 * Підключення на кожній HTML-сторінці (шляхи — відносно сторінки):
 *   <head>  <link rel="stylesheet" href="{root}_nav/nav.css">
 *   <body data-root="{root}">  ...
 *           <script src="{root}_nav/tree.js"></script>
 *           <script src="{root}_nav/nav.js"></script>
 * де {root} — шлях від сторінки до кореня репо: "" або "./" у корені, "../" на глибині 1, "../../" на глибині 2.
 */
(function () {
  "use strict";

  function normalize(pathname) {
    var p = decodeURIComponent(pathname);
    if (p.endsWith("/")) p += "index.html";
    return p;
  }

  function init() {
    var body = document.body;
    var root = body.getAttribute("data-root") || "./";
    if (root !== "" && !root.endsWith("/")) root += "/";
    var tree = window.NAV_TREE || [];
    var here = normalize(location.pathname) + location.hash;

    function resolve(href) {
      return new URL(root + href, location.href);
    }

    function pageItem(page) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      var url = resolve(page.href);
      a.href = url.href;
      a.textContent = page.title;
      if (normalize(url.pathname) + url.hash === here) {
        a.setAttribute("aria-current", "page");
      }
      li.appendChild(a);
      if (page.children && page.children.length) {
        li.appendChild(list(page.children, "repo-nav__sub"));
      }
      return li;
    }

    function list(pages, cls) {
      var ul = document.createElement("ul");
      ul.className = cls;
      pages.forEach(function (p) { ul.appendChild(pageItem(p)); });
      return ul;
    }

    var nav = document.createElement("nav");
    nav.className = "repo-nav";
    nav.setAttribute("aria-label", "Навігатор репо");

    var head = document.createElement("div");
    head.className = "repo-nav__head";
    head.textContent = "Репо";
    nav.appendChild(head);

    var top = document.createElement("ul");
    top.className = "repo-nav__list";
    tree.forEach(function (node) {
      if (node.branch) {
        if (!node.pages || !node.pages.length) return; // гілка без сторінок не показується
        var li = document.createElement("li");
        li.className = "repo-nav__branch";
        var label = document.createElement("span");
        label.className = "repo-nav__branch-label";
        label.textContent = node.branch;
        li.appendChild(label);
        li.appendChild(list(node.pages, "repo-nav__sub"));
        top.appendChild(li);
      } else {
        top.appendChild(pageItem(node));
      }
    });
    nav.appendChild(top);

    body.insertBefore(nav, body.firstChild);
    body.classList.add("has-repo-nav");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
