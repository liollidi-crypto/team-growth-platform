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
 *   { title: "Екран", href: "...", children: [ ...сторінки ] }     — сторінка з вкладеними (наприклад, стани)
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
  { branch: "Вайрфрейми", pages: [
    { title: "Мій розвиток", href: "wireframes/home.html" }
  ] }
];
