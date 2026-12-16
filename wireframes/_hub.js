/*
 * Інтерактивність вайрфрейма «Мапа пригод» (wireframes/home.html; на сторінках станів — лише мапа). Правила — _conventions.md, розділ 3.
 * Перевіряємо модель Adventure Hub: Infinite World Map + Quest Tracker (game-experience-concept.md, розділ 5).
 *   1. Мапа: перетягування в будь-якому напрямку, колесо — зсув, Ctrl/⌘ + колесо — масштаб навколо курсора,
 *      кнопки «Зменшити», «Збільшити», «До початку», клавіші (стрілки, +, −, 0). Масштаб 50–200 %.
 *   2. Quest Tracker: групи «потребують дії» і «чекають перевірки», згортання, приховування без квестів.
 *   3. Швидкі дії: «Відкрити», «Здати квест» / «Здати знову», «Переглянути» → панель квесту над мапою;
 *      «Подати на рев'ю» → подія «Шлях відкрито» і «Прийняти виклик» для наступного етапу.
 *   4. Обговорення квесту (2026-12-16): чат у панелі, згорнутий; повідомлення додається на місці.
 * Без бібліотек і без збереження: демо-стан живе до перезавантаження сторінки. Дані — демо-набір _conventions.md.
 */
(function () {
  'use strict';

  /* ---------- 1. Мапа: нескінченна канва ---------- */
  var map = document.getElementById('map');
  var world = document.getElementById('world');
  var zoomOut = document.getElementById('zoom-out');
  var zoomIn = document.getElementById('zoom-in');
  var zoomValue = document.getElementById('zoom-value');
  var resetBtn = document.getElementById('map-reset');
  var MIN = 0.5, MAX = 2, DOT = 24, DRAG_THRESHOLD = 4;
  var START = { x: 0, y: 0, k: 1 };            // початкова позиція й масштаб: видно всі пригоди
  var view = { x: START.x, y: START.y, k: START.k };

  function clamp(k) { return Math.min(MAX, Math.max(MIN, k)); }
  function apply() {
    world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.k + ')';
    map.style.backgroundPosition = view.x + 'px ' + view.y + 'px';
    map.style.backgroundSize = DOT * view.k + 'px ' + DOT * view.k + 'px';
    zoomValue.textContent = Math.round(view.k * 100) + ' %';
    zoomOut.disabled = view.k <= MIN + 1e-6;
    zoomIn.disabled = view.k >= MAX - 1e-6;
  }
  // Масштаб навколо точки (px, py) у координатах вікна мапи: точка світу під нею лишається на місці.
  function zoomAt(k, px, py) {
    k = clamp(k);
    var wx = (px - view.x) / view.k, wy = (py - view.y) / view.k;
    view.x = px - wx * k; view.y = py - wy * k; view.k = k;
    apply();
  }
  function zoomStep(dir) {
    var k = Math.round((view.k + dir * 0.1) * 10) / 10;
    zoomAt(k, map.clientWidth / 2, map.clientHeight / 2);
  }
  function pan(dx, dy) { view.x += dx; view.y += dy; apply(); }
  function reset() { view.x = START.x; view.y = START.y; view.k = START.k; apply(); }

  zoomIn.addEventListener('click', function () { zoomStep(1); });
  zoomOut.addEventListener('click', function () { zoomStep(-1); });
  resetBtn.addEventListener('click', reset);

  // Перетягування з будь-якого місця мапи. Клік від перетягування відрізняє поріг у кілька пікселів.
  var drag = null, suppressClick = false;
  map.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('.wf-map-controls')) return;
    suppressClick = false;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: view.x, y: view.y, moved: false };
  });
  map.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!drag.moved) { drag.moved = true; map.setPointerCapture(e.pointerId); map.classList.add('is-dragging'); }
    view.x = drag.x + dx; view.y = drag.y + dy; apply();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    // Клік, що йде одразу за перетягуванням, гасимо; якщо браузер його не надіслав — прапорець знімається в наступній задачі.
    if (drag.moved) { suppressClick = true; setTimeout(function () { suppressClick = false; }, 0); map.classList.remove('is-dragging'); }
    drag = null;
  }
  map.addEventListener('pointerup', endDrag);
  map.addEventListener('pointercancel', endDrag);
  map.addEventListener('click', function (e) {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; }
  }, true);

  // Колесо чи трекпад — зсув; з Ctrl/⌘ або щипком — масштаб навколо курсора, як у Figma.
  map.addEventListener('wheel', function (e) {
    if (e.target.closest('.wf-map-controls')) return;
    e.preventDefault();
    var r = map.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(view.k * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    else pan(-e.deltaX, -e.deltaY);
  }, { passive: false });

  // Клавіші, коли фокус на самій мапі.
  map.addEventListener('keydown', function (e) {
    if (e.target !== map) return;
    var step = 48, handled = true;
    switch (e.key) {
      case 'ArrowLeft': pan(step, 0); break;
      case 'ArrowRight': pan(-step, 0); break;
      case 'ArrowUp': pan(0, step); break;
      case 'ArrowDown': pan(0, -step); break;
      case '+': case '=': zoomStep(1); break;
      case '-': case '−': zoomStep(-1); break;
      case '0': reset(); break;
      default: handled = false;
    }
    if (handled) e.preventDefault();
  });

  // Фокус на пригоді за краєм вікна — мапа сама підсувається, щоб пригоду було видно.
  map.addEventListener('scroll', function () { map.scrollLeft = 0; map.scrollTop = 0; });
  world.addEventListener('focusin', function (e) {
    var r = e.target.getBoundingClientRect(), m = map.getBoundingClientRect(), pad = 32;
    var dx = 0, dy = 0;
    if (r.left < m.left + pad) dx = m.left + pad - r.left;
    else if (r.right > m.right - 360) dx = m.right - 360 - r.right;   // 360 — місце під Quest Tracker
    if (r.top < m.top + 96) dy = m.top + 96 - r.top;
    else if (r.bottom > m.bottom - 96) dy = m.bottom - 96 - r.bottom;
    if (dx || dy) pan(dx, dy);
  });

  apply();

  // Сторінки станів (home-loading, home-empty, home-error) мають лише мапу: трекера з демо-квестами там немає.
  if (!document.getElementById('tracker-need')) {
    window.__hub = { get state() { return { x: view.x, y: view.y, k: view.k }; } };
    return;
  }

  /* ---------- 2. Quest Tracker ---------- */
  var ACTION = ['У процесі', 'На доопрацюванні'];
  var WAITING = ['Очікує підтвердження колеги', 'На перевірці'];
  var ICON = { 'У процесі': '◉', 'На доопрацюванні': '↺', 'На перевірці': '◷', 'Очікує підтвердження колеги': '◷', 'Доступне': '○' };
  var quests = {
    dsm4: { owner: 'Design System Master', title: 'Впровадження в реальний проєкт', status: 'У процесі', stars: 3,
      goal: 'Застосувати бібліотеку компонентів у реальному проєкті команди.', real: 'Кабінет клієнта',
      criteria: ['Компоненти з бібліотеки використано щонайменше на 3 екранах реального проєкту.',
        'Посилання на файл Figma з цими екранами відкривається без твого доступу.',
        'Коротко: що змінилося для команди чи проєкту.'], next: 'dsm5' },
    tp1: { owner: 'Team Player', title: 'Допомогти колезі з дизайн-завданням', status: 'На доопрацюванні', stars: 2,
      goal: 'Допомогти колезі просунутися в його дизайн-завданні.',
      criteria: ['Колега підтвердив допомогу й залишив коментар.', 'Посилання на макет до і після допомоги.',
        'Коротко: що змінилося в завданні колеги.'],
      comment: 'Ігор підтвердив допомогу, дякую. Додай посилання на макет до і після — зараз не видно, що саме змінилося в його завданні.' },
    dsm3: { owner: 'Design System Master', title: 'Бібліотека компонентів', status: 'На перевірці', stars: 2,
      goal: 'Зібрати бібліотеку компонентів на variables попереднього етапу.',
      criteria: ['12+ компонентів із варіантами.', 'Опис використання для кожного.'],
      submitted: 'https://www.figma.com/file/demo-library', submittedOn: '3 грудня', reminded: '8 грудня' },
    dsm5: { owner: 'Design System Master', title: 'Демонстрація результатів і користі', status: 'Заблоковано', stars: 2,
      goal: 'Показати команді, що змінила дизайн-система.',
      criteria: ['Коротка демонстрація для команди, 10–15 хвилин.', 'Приклади до і після з реальних екранів.',
        'Що змінилося для команди чи проєкту.'] }
  };
  var order = ['dsm4', 'tp1', 'dsm3', 'dsm5'];

  var tracker = document.getElementById('tracker');
  var trackerBody = document.getElementById('tracker-body');
  var needList = document.getElementById('tracker-need');
  var waitList = document.getElementById('tracker-wait');
  var waitHead = document.getElementById('tr-wait');
  var countEl = document.getElementById('tracker-count');
  var collapseBtn = document.getElementById('tracker-collapse');
  var expandBtn = document.getElementById('tracker-expand');
  var collapsed = false, panelOpen = false;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function row(id) {
    var q = quests[id], acts;
    if (q.status === 'У процесі') acts = btn('open', id, 'Відкрити') + btn('submit', id, 'Здати квест ↗', true);
    else if (q.status === 'На доопрацюванні') acts = btn('open', id, 'Відкрити') + btn('submit', id, 'Здати знову ↗');
    else acts = btn('view', id, 'Переглянути');
    return '<li><article class="wf-quest-row" aria-labelledby="q-' + id + '"><p class="wf-owner">' + esc(q.owner) + '</p>' +
      '<h4 id="q-' + id + '">' + esc(q.title) + '</h4><p class="wf-small">' + ICON[q.status] + ' ' + esc(q.status) +
      ' · +' + q.stars + ' ★</p><footer>' + acts + '</footer></article></li>';
  }
  // Ключі microcopy.md для написів, які малює скрипт (2026-12-16)
  var KEYS = { 'Відкрити': 'action.quest_open', 'Здати квест ↗': 'action.submit_open', 'Здати знову ↗': 'action.rework_open',
    'Переглянути': 'action.quest_view', 'Прийняти виклик': 'action.start_task', 'Відмовитися': 'action.decline_task' };
  function k(key, text) { return '<span data-key="' + key + '">' + text + '</span>'; }
  function btn(act, id, text, primary) {
    return '<button type="button"' + (primary ? ' class="wf-primary"' : '') + ' data-act="' + act + '" data-id="' + id + '"' +
      (KEYS[text] ? ' data-key="' + KEYS[text] + '"' : '') + '>' + text + '</button>';
  }
  function renderTracker() {
    var need = order.filter(function (id) { return ACTION.indexOf(quests[id].status) > -1; });
    var wait = order.filter(function (id) { return WAITING.indexOf(quests[id].status) > -1; });
    needList.innerHTML = need.map(row).join('');
    waitList.innerHTML = wait.map(row).join('');
    waitHead.hidden = waitList.hidden = !wait.length;
    countEl.textContent = need.length ? need.length + ' ' + (need.length === 1 ? 'потребує' : 'потребують') + ' твоєї дії' : 'Усе здано, чекає перевірки';
    var total = need.length + wait.length;
    expandBtn.textContent = 'Мої квести · ' + total;
    // Без актуальних квестів трекер не показується.
    tracker.hidden = !total || collapsed || panelOpen;
    expandBtn.hidden = !total || !collapsed || panelOpen;
  }
  function setCollapsed(v) {
    collapsed = v;
    collapseBtn.setAttribute('aria-expanded', String(!v));
    expandBtn.setAttribute('aria-expanded', String(!v));
    renderTracker();
    (v ? expandBtn : collapseBtn).focus();
  }
  collapseBtn.addEventListener('click', function () { setCollapsed(true); });
  expandBtn.addEventListener('click', function () { setCollapsed(false); });

  /* ---------- 3. Панель квесту над мапою ---------- */
  var panel = document.getElementById('quest');
  var pOwner = document.getElementById('quest-owner');
  var pTitle = document.getElementById('quest-title');
  var pBody = document.getElementById('quest-body');
  var lastTrigger = null;

  // Обговорення квесту — чат учасника й рев'юерів ✅, окремо від здачі й доступне в будь-якому статусі (2026-12-16)
  var chats = {
    dsm4: [['own', 'Олена Коваль', 'учасниця', '9 грудня, 10:15', 'Чи підійде прототип у Figma замість живого продукту? Розробка ще не викотила екрани.'],
           ['other', 'Андрій Мельник', 'рев\'юер', '9 грудня, 11:02', 'Так, якщо це екрани реального проєкту і видно, які компоненти з бібліотеки використано.']],
    tp1: [], dsm3: [], dsm5: []
  };
  function msg(m) {
    return '<li class="is-' + m[0] + '"><p class="wf-chat-meta"><strong>' + esc(m[1]) + '</strong> · ' + esc(m[2]) + ' · <time>' + esc(m[3]) + '</time></p><p>' + esc(m[4]) + '</p></li>';
  }
  function chat(id) {
    var list = chats[id] || [];
    return '<details class="wf-chat" id="chat-' + id + '"><summary>' + k('section.quest.discussion', 'Обговорення квесту') +
      (list.length ? '<span class="wf-muted wf-small"> · ' + k('label.discussion_count', list.length + ' повідомлення') + '</span>' : '') + '</summary>' +
      (list.length ? '' : '<p class="wf-chat-empty wf-muted wf-small" data-key="label.discussion_empty">Є питання щодо квесту? Запитай рев\'юера або уточни умови завдання</p>') +
      '<ol class="wf-chat-log" aria-label="Історія повідомлень">' + list.map(msg).join('') + '</ol>' +
      '<form class="wf-chat-input" data-chat="' + id + '"><label class="wf-sr" for="chat-' + id + '-msg" data-key="label.message_field">Повідомлення</label>' +
      '<input id="chat-' + id + '-msg" type="text" data-key="label.message_placeholder" placeholder="Написати повідомлення..." autocomplete="off" required>' +
      '<button type="submit" aria-label="Надіслати повідомлення" data-key="action.message_send"><span aria-hidden="true">➤</span></button></form></details>';
  }

  function criteria(q) {
    return '<h3 class="wf-small" data-key="label.criteria">Критерії приймання</h3><ul class="wf-small">' +
      q.criteria.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
  }
  function routeLink() { return '<a class="wf-action" href="trophy-loading.html" data-key="action.to_route">До маршруту</a>'; }
  function brief(id) {
    var q = quests[id], h = '<p class="wf-small">' + ICON[q.status] + ' ' + esc(q.status) + ' · +' + q.stars + ' ★</p>' +
      '<dl class="wf-small"><dt data-key="label.goal">Мета</dt><dd>' + esc(q.goal) + '</dd>' +
      (q.real ? '<dt data-key="label.real_project">Реальний проєкт</dt><dd>' + esc(q.real) + '</dd>' : '') +
      '<dt data-key="label.reviewer">Перевіряє</dt><dd>Андрій Мельник, дизайн-лід</dd></dl>' + criteria(q);
    if (q.comment) h += '<h3 class="wf-small" data-key="label.reviewer_comment">Коментар рев\'юера</h3><blockquote class="wf-small">' + esc(q.comment) + '</blockquote>';
    h += '<p class="wf-muted wf-small" data-key="label.no_auto">Кожну здачу дивиться рев\'юер, автоматичного зарахування немає</p><footer>';
    if (q.status === 'Доступне') h += btn('accept', id, 'Прийняти виклик', true);
    if (q.status === 'У процесі') h += btn('submit', id, 'Здати квест ↗', true);
    if (q.status === 'На доопрацюванні') h += btn('submit', id, 'Здати знову ↗', true);
    if (q.status !== 'Доступне') h += btn('decline', id, 'Відмовитися');
    return h + routeLink() + '</footer>' + chat(id);
  }
  function viewPanel(id) {
    var q = quests[id];
    return '<p class="wf-small">' + ICON[q.status] + ' ' + esc(q.status) + ' · +' + q.stars + ' ★</p>' +
      '<dl class="wf-small"><dt data-key="label.submitted_on">Здано</dt><dd>' + esc(q.submittedOn || 'щойно') + '</dd>' +
      '<dt data-key="label.result_link">Посилання на результат</dt><dd>' + esc(q.submitted || '') + '</dd><dt data-key="label.decides">Вирішує</dt><dd>Рев\'юер: Андрій Мельник</dd>' +
      (q.reminded ? '<dt data-key="label.reminded">Рев\'юерам нагадано</dt><dd>' + esc(q.reminded) + '</dd>' : '') + '</dl>' +
      '<p class="wf-muted wf-small" data-key="label.keep_going">Наступні етапи вже відкриті: можна рухатися далі, поки чекаєш</p>' +
      '<footer>' + btn('decline', id, 'Відмовитися') + routeLink() + '</footer>' + chat(id);
  }
  function submitForm(id) {
    var q = quests[id];
    return '<h3 data-key="section.quest.submit">Здача</h3>' +
      (q.comment ? '<h3 class="wf-small" data-key="label.reviewer_comment">Коментар рев\'юера</h3><blockquote class="wf-small">' + esc(q.comment) + '</blockquote>' : '') +
      criteria(q) +
      '<form id="submit-form" novalidate data-id="' + id + '">' +
      '<label>' + k('label.result_link', 'Посилання на результат') + '<input type="url" id="f-link" name="link" placeholder="https://" aria-describedby="f-hint f-error" required></label>' +
      '<p class="wf-muted wf-small" id="f-hint" data-key="label.link_hint">Перевір, що посилання відкривається без твого доступу</p>' +
      '<p class="wf-error" id="f-error" data-key="label.link_error" hidden>Додай посилання на результат, що починається з https://</p>' +
      '<label>' + k('label.work_description', 'Опис виконаної роботи (необов\'язково)') + '<textarea id="f-comment" rows="3" data-key="label.work_description_ph" placeholder="Розкажи, що вдалося зробити та на що варто звернути увагу під час рев\'ю"></textarea></label>' +
      '<footer><button type="submit" data-key="action.submit_review">Подати на рев\'ю</button></footer></form>' + chat(id);
  }
  function success(id) {
    var q = quests[id], next = q.opened ? quests[q.opened] : null;
    var h = '<p data-key="label.submitted_wait">Здано. Квест на перевірці — рішення прийде подією на маршруті й сповіщенням</p>';
    if (next) {
      h += '<section aria-labelledby="ev-title"><h3 id="ev-title" data-key="event.path_opened">Шлях відкрито</h3>' +
        '<p class="wf-muted wf-small" data-key="label.next_opened">Наступний етап вийшов із туману</p><h4>' + esc(next.title) + '</h4>' +
        '<p class="wf-small">○ Доступне · +' + next.stars + ' ★</p><p class="wf-small">' + esc(next.goal) + '</p>' +
        criteria(next) + '<footer>' + btn('accept', q.opened, 'Прийняти виклик', true) + '</footer></section>';
    }
    return h;
  }

  function open(mode, id, trigger) {
    var q = quests[id];
    if (trigger) lastTrigger = trigger;
    pOwner.textContent = q.owner;
    pTitle.textContent = q.title;
    pBody.innerHTML = mode === 'submit' ? submitForm(id) : mode === 'view' ? viewPanel(id) : mode === 'success' ? success(id) : brief(id);
    panelOpen = true; panel.hidden = false; renderTracker();
    var f = mode === 'submit' ? document.getElementById('f-link') : pTitle;
    f.focus();
  }
  function close() {
    panelOpen = false; panel.hidden = true; renderTracker();
    var back = lastTrigger && document.body.contains(lastTrigger) && !lastTrigger.closest('[hidden]') ? lastTrigger
      : (tracker.hidden ? (expandBtn.hidden ? map : expandBtn) : collapseBtn);
    back.focus();
  }
  document.getElementById('quest-close').addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  // Швидкі дії: делегування з трекера й панелі.
  document.querySelector('.wf-hub').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]');
    if (!b) return;
    var id = b.getAttribute('data-id'), act = b.getAttribute('data-act');
    var fromTracker = !!b.closest('#tracker');
    if (act === 'open') open('brief', id, fromTracker ? b : null);
    else if (act === 'submit') open('submit', id, fromTracker ? b : null);
    else if (act === 'view') open('view', id, fromTracker ? b : null);
    else if (act === 'accept') { quests[id].status = 'У процесі'; open('brief', id); }
    else if (act === 'decline') { quests[id].status = 'Доступне'; lastTrigger = null; close(); }
  });

  // Здача: перевірка формату посилання, подія «Шлях відкрито», рядок трекера переходить у «Чекають перевірки».
  pBody.addEventListener('submit', function (e) {
    e.preventDefault();
    // Повідомлення в обговоренні: додається в історію на місці, здачу не чіпає
    if (e.target.hasAttribute('data-chat')) {
      var cid = e.target.getAttribute('data-chat'), field = e.target.querySelector('input'), text = field.value.trim();
      if (!text) return;
      chats[cid] = chats[cid] || [];
      chats[cid].push(['own', 'Олена Коваль', 'учасниця', 'щойно', text]);
      var box = e.target.closest('details');
      box.querySelector('.wf-chat-log').insertAdjacentHTML('beforeend', msg(chats[cid][chats[cid].length - 1]));
      var empty = box.querySelector('.wf-chat-empty'); if (empty) empty.remove();
      var sum = box.querySelector('summary');
      sum.innerHTML = k('section.quest.discussion', 'Обговорення квесту') + '<span class="wf-muted wf-small"> · ' + k('label.discussion_count', chats[cid].length + ' повідомлення') + '</span>';
      field.value = ''; field.focus();
      return;
    }
    var form = e.target, id = form.getAttribute('data-id'), input = document.getElementById('f-link');
    var err = document.getElementById('f-error');
    if (!/^https?:\/\/\S+\.\S+/.test(input.value.trim())) {
      err.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return;
    }
    var q = quests[id];
    q.status = 'На перевірці'; q.submitted = input.value.trim(); q.submittedOn = 'щойно'; q.comment = null;
    if (q.next && quests[q.next].status === 'Заблоковано') { quests[q.next].status = 'Доступне'; q.opened = q.next; }
    open('success', id);
  });

  renderTracker();

  // Хук для автоматичної перевірки вайрфрейма.
  window.__hub = { quests: quests, get state() { return { x: view.x, y: view.y, k: view.k }; } };
})();
