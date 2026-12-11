/*
 * Дерево сторінок репо — єдине джерело для навігатора.
 *
 * Правила:
 * - Тут лише сторінки, які вже існують. Гілку додаємо разом з її першою сторінкою.
 * - href — шлях від кореня репо, без "./" і "/" на початку.
 * - Нова HTML-сторінка стає рядком тут у тому самому кроці, у якому її створено.
 *
 * Формат:
 *   { title: "Сторінка", href: "path/page.html" }                 — сторінка в корені меню
 *   { branch: "Гілка", pages: [ ...сторінки ] }                    — гілка зі сторінками
 *   { title: "Сторінка", href: "...", children: [ ...сторінки ] }  — сторінка з вкладеними сторінками
 *
 * Виняток — гілка «Екрани» (спроєктовані екрани продукту):
 *   { branch: "Екрани", screens: true, groups: [
 *     { group: "Група з sitemap.md", screens: [ { title: "Екран з реєстру sitemap.md", href: "wireframes/x.html" } ] }
 *   ] }
 * - 1-й рівень — гілка, 2-й — групи екранів (колонка «Група» реєстру sitemap.md), 3-й — екрани.
 * - Розділи й якорі сторінок (toc.js) тут не показуються: блоки екрана, пригоди, квести, панелі — не пункти дерева.
 * - Групу додаємо разом з її першим спроєктованим екраном; порядок груп — як у реєстрі sitemap.md.
 * - Сторінки станів екрана (<ім'я>-loading, -empty, -error, -success) — у states екрана. Пунктами дерева вони
 *   не стають: на сторінці стану навігатор підсвічує сам екран, а між станами веде перемикач над рамкою .device.
 */
window.NAV_TREE = [
  { title: "Старт", href: "index.html" },
  { branch: "Ресерч", pages: [
    { title: "Дослідження: зведення", href: "research/research.html" }
  ] },
  { branch: "Персони", pages: [
    { title: "Персони та jobs", href: "personas.html" }
  ] },
  { branch: "Механіка", pages: [
    { title: "Ігрова механіка", href: "game-mechanics.html" },
    { title: "Game Experience Concept", href: "game-experience-concept.html" }
  ] },
  { branch: "Структура", pages: [
    { title: "IA: sitemap, flows, трасування", href: "ia.html" }
  ] },
  { branch: "Екрани", screens: true, groups: [
    { group: "Пригоди", screens: [
      { title: "Мапа пригод", href: "wireframes/home.html", states: [
        { title: "Завантаження", href: "wireframes/home-loading.html" },
        { title: "Порожньо", href: "wireframes/home-empty.html" },
        { title: "Помилка", href: "wireframes/home-error.html" }
      ] },
      { title: "Пригода", href: "wireframes/trophy.html", states: [
        { title: "Завантаження", href: "wireframes/trophy-loading.html" },
        { title: "Помилка", href: "wireframes/trophy-error.html" }
      ] },
      { title: "Квест", href: "wireframes/task.html", states: [
        { title: "Завантаження", href: "wireframes/task-loading.html" },
        { title: "Помилка", href: "wireframes/task-error.html" },
        { title: "Успіх", href: "wireframes/task-success.html" }
      ] }
    ] }
  ] }
];
