# Krona

Репо: https://github.com/liollidi-crypto/team-growth-platform · Сайт (GitHub Pages): https://liollidi-crypto.github.io/team-growth-platform/

Гра про професійний розвиток для невеликих дизайн-команд: живий, теплий ігровий досвід для дорослих, за яким стоїть реальна користь. Дизайнери проходять тематичні трофеї з послідовних завдань на розвиток hard і soft skills, застосовують навички в реальних проєктах і за кожне підтверджене рев'юером завдання отримують зірочки: їхню кількість задає рев'юер, за застосування в реальному проєкті — більше. Бонусні завдання — внесок у команду, компанію чи проєкт — дають 1,5 зірочки, завершений трофей — ще 2. Зірочки показують професійний прогрес і водночас є ресурсом: їх використовують на реальні винагороди з каталогу — книгу, курс, мерч, оплачений вихідний. Зароблене, трофеї й відзнаки при цьому лишаються.

**Як це працює:** обрати трофей або бонусне завдання → почати завдання → виконати → подати посилання на результат (наступний етап трофея відкривається одразу) → підтвердження рев'юером → зірочки → трофей і ще 2 зірочки, коли підтверджено всі етапи → запит на винагороду, на яку вистачає балансу (зірочки резервуються, після видачі списуються).

- **Ролі:** Учасник і Рев'юер (зазвичай дизайн-лід; одна людина може мати обидві ролі).
- **Для кого v1:** одна компанія, команда з 5–10 дизайнерів, інтерфейс українською.
- **Платформа:** вебзастосунок, desktop-first, з адаптивом до мобільних.
- **Дедлайн v1:** 20 січня 2027.
- **Поточний етап:** UX-проєктування. Затверджено Game Experience Concept (Adventure Hub), IA синхронізовано з нею. Вайрфрейми й прототип за новою моделлю — наступний етап; UI і код — лише після окремого рішення.

Повний бриф зі статусами рішень (затверджено / пропозиція / відкрите питання) — у [CLAUDE.md](CLAUDE.md).

## Індекс артефактів

| Артефакт | Що це |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Повний бриф продукту, правила роботи з репо, навігатор, імена |
| [index.html](index.html) | Стартова сторінка сайту з навігатором ([на Pages](https://liollidi-crypto.github.io/team-growth-platform/)) |
| [_nav/tree.js](_nav/tree.js) | Дерево сторінок — єдине джерело для навігатора |
| [_nav/nav.js](_nav/nav.js), [_nav/nav.css](_nav/nav.css) | Скрипт і стилі бокового меню: три рівні (сторінки, розділи, підрозділи), розгортання, плавний скрол, підсвітка поточного розділу |
| [_nav/build-toc.py](_nav/build-toc.py) → [_nav/toc.js](_nav/toc.js) | Генератор змісту сторінок для меню: id заголовків h2/h3 і пункти 2-го та 3-го рівнів |
| [research/research.md](research/research.md) | Зведення дослідження: конкуренти, бенчмарк, патерни, висновки, реєстр гіпотез |
| [research/research.html](research/research.html) | Те саме односторінково, зі скрінами ([на Pages](https://liollidi-crypto.github.io/team-growth-platform/research/research.html)) |
| [personas.md](personas.md) | Персони (реєстр імен); primary — Практик, умовно |
| [jtbd.md](jtbd.md) | Jobs to be done: ієрархія, гіпотези, JTBD-матриця, висновок |
| [sitemap.md](sitemap.md) | Карта екранів: реєстр сутностей і 12 екранів у зонах Adventure Hub, навігація, матриця трасування jobs × екрани |
| [flows.md](flows.md) | Маршрути: user flows у Mermaid для main job M і jobs R1, R3, R5, R4 зі станами й тупиками |
| [ia.html](ia.html) | Знімок IA на одній сторінці: sitemap деревом, flows-діаграми, матриця трасування ([на Pages](https://liollidi-crypto.github.io/team-growth-platform/ia.html)) |
| [microcopy.md](microcopy.md) | Реєстр ключів тексту інтерфейсу |
| [game-experience-concept.md](game-experience-concept.md) | Game Experience Concept: Adventure Hub — затверджена модель ігрового досвіду, джерело істини для UX ([на Pages](https://liollidi-crypto.github.io/team-growth-platform/game-experience-concept.html)) |
| [game-experience-archive.md](game-experience-archive.md) | Архів концептів: альтернативні напрями й історія дизайн-рішень |
| [wireframes/](wireframes/) | Правила вайрфреймів, каркас і мапа пригод із Quest Tracker — перетягування, масштаб, швидкі дії ([на Pages](https://liollidi-crypto.github.io/team-growth-platform/wireframes/home.html)) |
| [game-mechanics.md](game-mechanics.md) | Ігрова механіка: цикл, прогрес, зірочки, трофеї, сценарій, суперечності (чернетка на рев'ю) |
| [personas.html](personas.html) | Персони, jobs і матриця на одній сторінці ([на Pages](https://liollidi-crypto.github.io/team-growth-platform/personas.html)) |
| [research/notes/03-competitors.md](research/notes/03-competitors.md) | Список конкурентів і референсів |
| [research/notes/04-matrix.md](research/notes/04-matrix.md) | Матриця п'яти конкурентів |
| [research/notes/05-benchmark.md](research/notes/05-benchmark.md) | Бенчмарк «Практичне застосування навичок» |
| [research/notes/05b-game-experience.md](research/notes/05b-game-experience.md) | Бенчмарк «Ігровий досвід», висновки двох вимірів, гіпотези |
| [research/notes/05c-game-mechanics.md](research/notes/05c-game-mechanics.md) | Ігрові референси: економіка, основні й побічні квести, послідовне відкриття |
| [research/research-review.md](research/research-review.md) | Аудит актуальності Discovery після формування ігрової механіки |
| [research/screens/](research/screens/) | Скріншоти публічних сторінок для дослідження |
