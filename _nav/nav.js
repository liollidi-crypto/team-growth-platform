/*
 * Навігатор репо: бокове меню з трьох рівнів.
 *   1 — сторінки з window.NAV_TREE (_nav/tree.js);
 *   2 — розділи сторінки (h2), 3 — підрозділи (h3) з window.NAV_TOC (_nav/toc.js, генерує _nav/build-toc.py).
 * Виняток — гілка «Екрани» (screens: true у tree.js): 1 — гілка, 2 — групи, 3 — екрани, без розділів сторінок.
 * Пункти з вкладеними розгортаються й згортаються; гілка поточної сторінки розгорнута;
 * клік по розділу поточної сторінки — плавний скрол; під час скролу активний пункт підсвічується (scrollspy).
 *
 * Підключення на кожній HTML-сторінці (шляхи — відносно сторінки):
 *   <head>  <link rel="stylesheet" href="{root}_nav/nav.css">
 *   <body data-root="{root}">  ...
 *           <script src="{root}_nav/tree.js"></script>
 *           <script src="{root}_nav/nav.js"></script>
 * де {root} — шлях від сторінки до кореня репо: "" або "./" у корені, "../" на глибині 1, "../../" на глибині 2.
 * toc.js nav.js підвантажує сам.
 */
(function () {
  "use strict";

  var SPY_OFFSET = 96;   // px від верху вікна: розділ, що перетнув цю лінію, вважається поточним
  var uid = 0;

  function normalize(pathname) {
    var p = decodeURIComponent(pathname);
    if (p.endsWith("/")) p += "index.html";
    return p;
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function init() {
    var body = document.body;
    var root = body.getAttribute("data-root") || "./";
    if (root !== "" && !root.endsWith("/")) root += "/";
    var tree = window.NAV_TREE || [];
    var toc = window.NAV_TOC || {};
    var herePath = normalize(location.pathname);

    function resolve(href) { return new URL(root + href, location.href); }
    function isHere(url) { return normalize(url.pathname) === herePath; }

    var links = {};        // id розділу поточної сторінки → <a>
    var items = [];        // усі li з вкладеними

    function setOpen(li, open) {
      var btn = li.querySelector(":scope > .rn-row > .rn-toggle");
      var sub = li.querySelector(":scope > ul");
      if (!btn || !sub) return;
      btn.setAttribute("aria-expanded", String(open));
      sub.hidden = !open;
      li.classList.toggle("is-open", open);
    }

    function makeItem(title, url, level, children) {
      var li = document.createElement("li");
      li.className = "rn-item rn-l" + level;
      var row = document.createElement("div");
      row.className = "rn-row";
      var a = document.createElement("a");
      a.className = "rn-link";
      a.href = url.href;
      a.textContent = title;
      row.appendChild(a);
      li.appendChild(row);
      if (children && children.length) {
        var ul = document.createElement("ul");
        ul.className = "rn-list rn-list-" + (level + 1);
        ul.id = "rn-sub-" + (++uid);
        children.forEach(function (c) { ul.appendChild(c); });
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rn-toggle";
        btn.setAttribute("aria-controls", ul.id);
        btn.setAttribute("aria-label", "Розгорнути: " + title);
        btn.addEventListener("click", function () {
          var open = btn.getAttribute("aria-expanded") !== "true";
          li.dataset.manual = "1";
          delete li.dataset.auto;
          setOpen(li, open);
        });
        row.insertBefore(btn, a);
        li.appendChild(ul);
        items.push(li);
        setOpen(li, false);
      }
      return { li: li, a: a };
    }

    // Розділи сторінки (рівні 2 і 3 відносно сторінки).
    function sections(href, url, level) {
      var list = toc[href.split("#")[0]] || [];
      var here = isHere(url);
      return list.map(function (s) {
        var kids = (s.children || []).map(function (c) {
          var cu = new URL(url.href); cu.hash = c.id;
          var it = makeItem(c.title, cu, level + 1, null);
          if (here) { links[c.id] = it.a; it.a.dataset.target = c.id; }
          return it.li;
        });
        var su = new URL(url.href); su.hash = s.id;
        var item = makeItem(s.title, su, level, level < 3 ? kids : null);
        if (here) { links[s.id] = item.a; item.a.dataset.target = s.id; }
        return item.li;
      });
    }

    function pageItem(page, level, titleOverride) {
      var url = resolve(page.href);
      url.hash = "";
      var kids = sections(page.href, url, level + 1);
      (page.children || []).forEach(function (c) { kids.push(pageItem(c, level + 1).li); });
      var it = makeItem(titleOverride || page.title, url, level, level < 3 ? kids : null);
      if (isHere(url)) {
        it.a.setAttribute("aria-current", "page");
        it.li.classList.add("is-current");
        setOpen(it.li, true);
      }
      return it;
    }

    var nav = document.createElement("nav");
    nav.className = "repo-nav";
    nav.setAttribute("aria-label", "Навігатор репо");

    var head = document.createElement("div");
    head.className = "repo-nav__head";
    var headLabel = document.createElement("span");
    headLabel.textContent = "Репо";
    head.appendChild(headLabel);
    var menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "rn-menu";
    menuBtn.textContent = "Зміст";
    head.appendChild(menuBtn);
    nav.appendChild(head);

    var top = document.createElement("ul");
    top.className = "rn-list rn-list-1";
    top.id = "rn-top";
    menuBtn.setAttribute("aria-controls", top.id);
    // Гілка «Екрани»: 1 — гілка, 2 — групи екранів із sitemap.md, 3 — екрани.
    // Розділів сторінок (toc.js) тут немає: внутрішнє наповнення екрана — не пункт навігатора.
    function screenItem(page, level) {
      var url = resolve(page.href);
      url.hash = "";
      var it = makeItem(page.title, url, level, null);
      var onState = (page.states || []).some(function (st) { return isHere(resolve(st.href)); });
      if (isHere(url) || onState) {
        it.a.setAttribute("aria-current", "page");
        it.li.classList.add("is-current");
      }
      return it;
    }
    function screensBranch(node) {
      var groups = (node.groups || []).filter(function (g) { return g.screens && g.screens.length; });
      if (!groups.length) return null;                 // гілка без екранів не показується
      var here = false;
      var gItems = groups.map(function (g) {
        var kids = g.screens.map(function (p) { return screenItem(p, 3).li; });
        var it = makeItem(g.group, resolve(g.screens[0].href), 2, kids);
        it.li.classList.add("rn-group");
        if (kids.some(function (k) { return k.classList.contains("is-current"); })) { setOpen(it.li, true); here = true; }
        return it.li;
      });
      var br = makeItem(node.branch, resolve(groups[0].screens[0].href), 1, gItems);
      br.li.classList.add("rn-screens");
      if (here) setOpen(br.li, true);
      return br.li;
    }

    tree.forEach(function (node) {
      if (node.screens) {
        var sb = screensBranch(node);
        if (sb) top.appendChild(sb);
      } else if (node.branch) {
        if (!node.pages || !node.pages.length) return; // гілка без сторінок не показується
        if (node.pages.length === 1) {
          top.appendChild(pageItem(node.pages[0], 1).li);
        } else {
          // Кілька сторінок: гілка — пункт 1-го рівня, що веде на першу сторінку; сторінки — 2-й рівень.
          var kids = node.pages.map(function (p) { return pageItem(p, 2).li; });
          var first = resolve(node.pages[0].href);
          var it = makeItem(node.branch, first, 1, kids);
          if (kids.some(function (k) { return k.classList.contains("is-current"); })) setOpen(it.li, true);
          top.appendChild(it.li);
        }
      } else {
        top.appendChild(pageItem(node, 1).li);
      }
    });
    nav.appendChild(top);

    body.insertBefore(nav, body.firstChild);
    body.classList.add("has-repo-nav");

    // Телефон: меню згорнуте під кнопкою «Зміст», на десктопі кнопки не видно.
    var mq = window.matchMedia("(max-width: 720px)");
    function setMenu(open) {
      menuBtn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("rn-closed", !open);
    }
    setMenu(!mq.matches);
    menuBtn.addEventListener("click", function () { setMenu(nav.classList.contains("rn-closed")); });
    (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(function () { setMenu(!mq.matches); });

    // ---- Scrollspy ----
    var ids = Object.keys(links);
    var targets = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    targets.sort(function (x, y) {   // порядок у документі, а не порядок пунктів меню
      return x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    var active = null, lockUntil = 0;

    function revealInNav(a) {
      var nr = nav.getBoundingClientRect(), ar = a.getBoundingClientRect();
      if (ar.top < nr.top + 48) nav.scrollTop -= nr.top + 48 - ar.top;
      else if (ar.bottom > nr.bottom - 16) nav.scrollTop += ar.bottom - nr.bottom + 16;
    }

    function setActive(id, reveal) {
      if (id === active) return;
      if (active && links[active]) links[active].removeAttribute("aria-current");
      nav.querySelectorAll(".has-active").forEach(function (el) { el.classList.remove("has-active"); });
      active = id;
      var a = links[id];
      if (!a) return;
      a.setAttribute("aria-current", "location");
      // Розгорнути гілку активного пункту; автоматично розгорнуте раніше — згорнути, якщо його не відкривали вручну.
      var chain = [];
      var li = a.closest(".rn-item");
      var p = li;
      while (p && p !== top) {
        if (p.classList && p.classList.contains("rn-item")) { p.classList.add("has-active"); chain.push(p); }
        p = p.parentElement;
      }
      // Автоматично розгорнуте раніше (data-auto) згортається, якщо воно не в гілці активного пункту.
      nav.querySelectorAll(".rn-item[data-auto]").forEach(function (x) {
        if (chain.indexOf(x) < 0) { setOpen(x, false); delete x.dataset.auto; }
      });
      chain.forEach(function (x) {
        var sub = x.querySelector(":scope > ul");
        if (sub && sub.hidden && !x.dataset.manual) { setOpen(x, true); x.dataset.auto = "1"; }
      });
      if (reveal !== false) revealInNav(a);
    }

    function spy() {
      if (!targets.length || Date.now() < lockUntil) return;
      var cur = targets[0].id;
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].getBoundingClientRect().top - SPY_OFFSET <= 0) cur = targets[i].id; else break;
      }
      var doc = document.documentElement;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
        // Низ сторінки: останній розділ, що видно у вікні.
        for (var j = targets.length - 1; j >= 0; j--) {
          if (targets[j].getBoundingClientRect().top < window.innerHeight) { cur = targets[j].id; break; }
        }
      }
      setActive(cur);
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; spy(); });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // Плавний скрол до розділу поточної сторінки.
    function go(id, push) {
      var el = document.getElementById(id);
      if (!el) return false;
      var smooth = !reducedMotion();
      // Поки триває плавний скрол, scrollspy мовчить; знімає блок подія scrollend (або час, якщо її немає).
      lockUntil = Date.now() + (smooth ? ("onscrollend" in window ? 3000 : 1200) : 50);
      setActive(id);
      el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
      if (push) history.pushState(null, "", "#" + id);
      return true;
    }
    nav.addEventListener("click", function (ev) {
      var a = ev.target.closest("a.rn-link");
      if (!a || !a.dataset.target || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button) return;
      if (!document.getElementById(a.dataset.target)) return;
      ev.preventDefault();
      if (mq.matches) setMenu(false);   // спершу згорнути меню: інакше сторінка зсунеться після розрахунку скролу
      go(a.dataset.target, true);
    });
    window.addEventListener("popstate", function () {
      var id = decodeURIComponent(location.hash.slice(1));
      if (links[id]) go(id, false);
    });
    if ("onscrollend" in window) window.addEventListener("scrollend", function () { lockUntil = 0; spy(); });

    // Початковий стан: якір з адреси або розділ, видимий зараз.
    var hashId = decodeURIComponent(location.hash.slice(1));
    if (links[hashId]) setActive(hashId); else spy();
    var cur = nav.querySelector('[aria-current="page"]');
    if (cur && !links[hashId]) revealInNav(cur);
  }

  // ---- Автооновлення ----
  // GitHub Pages кешує файли на 10 хвилин, і заголовками це не вимкнути. Тому сторінка раз на 20 с
  // звіряє _nav/version.txt (його пише build-toc.py) повз кеш і перезавантажується, коли сайт оновився.
  // Підключення CSS/JS мають версію за вмістом, тож після перезавантаження всі файли свіжі.
  // Не перезавантажує, поки людина вводить текст: чекає, доки фокус покине поле.
  function autoUpdate() {
    if (!/^https?:$/.test(location.protocol) || !window.fetch) return;   // локальний file:// — без перевірки
    var root = document.body.getAttribute("data-root") || "./";
    if (root !== "" && !root.endsWith("/")) root += "/";
    var url = new URL(root + "_nav/version.txt", location.href).href;
    var known = null, pending = false;
    function typing() {
      var el = document.activeElement;
      return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    }
    function reload() {
      if (typing()) { pending = true; return; }
      location.reload();
    }
    function check() {
      if (document.hidden) return;
      fetch(url + "?t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.text() : null; })
        .then(function (v) {
          v = v && v.trim();
          if (!v) return;
          if (known === null) known = v;
          else if (v !== known) reload();
        })
        .catch(function () {});
    }
    check();
    setInterval(check, 20000);
    document.addEventListener("visibilitychange", check);
    document.addEventListener("focusout", function () { if (pending) setTimeout(reload, 0); });
  }

  function boot() {
    autoUpdate();
    if (window.NAV_TOC) return init();
    var root = document.body.getAttribute("data-root") || "./";
    if (root !== "" && !root.endsWith("/")) root += "/";
    var s = document.createElement("script");
    // Та сама версія, що в адресі nav.js (ставить build-toc.py): браузер не тримає старий зміст у кеші.
    var me = document.querySelector('script[src*="_nav/nav.js"]');
    var ver = me && /[?&]v=([^&]+)/.exec(me.getAttribute("src"));
    s.src = root + "_nav/toc.js" + (ver ? "?v=" + ver[1] : "");
    s.onload = init;
    s.onerror = init;      // без змісту меню лишається дворівневим: сторінки
    document.head.appendChild(s);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
