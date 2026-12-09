# Мікрокопі

> Реєстр ключів тексту (див. «Імена» в [CLAUDE.md](CLAUDE.md)). Створено 2026-12-08: тут зібрано написи, які вже вжито в [sitemap.md](sitemap.md) і [flows.md](flows.md).
> Статус: 🟡 **чернетка**. Усі тексти робочі. Тон — дружній, зрозумілий, без зайвої офіційності ✅ (бриф, розділ 9). Назви «зірочка» і «трофей» теж робочі (❓ 14).

## Як читати

- **Ключ** — ім'я, яким текст називають у вайрфреймах і коді. Ключі не вигадуються в промптах, а беруться звідси. Новий текст спершу додається сюди.
- **Формат ключа:** `зона.елемент`. Зони: `nav` — навігація, `action` — кнопки й посилання, `section` — розділи екранів, `badge` — лічильники.
- Назви екранів — у реєстрі sitemap.md, назви статусів — у розділі «Сутності» там само. Тут їх не дублюємо.

## Навігація

| Ключ | Текст | Де |
|---|---|---|
| `nav.participant.home` | Мій розвиток | Кабінет учасника, пункт 1 → `home.html` |
| `nav.participant.catalog` | Трофеї | Кабінет учасника, пункт 2 → `catalog.html` |
| `nav.participant.rewards` | Винагороди | Кабінет учасника, пункт 3 → `rewards.html` |
| `nav.participant.feed` | Стрічка | Кабінет учасника, пункт 4 → `feed.html` |
| `nav.participant.profile` | Профіль | Кабінет учасника, пункт 5 → `profile.html` |
| `nav.reviewer.review` | Рев'ю | Кабінет рев'юера, пункт 1 → `review-queue.html` |
| `nav.reviewer.content` | Контент гри | Кабінет рев'юера, пункт 2 → `catalog.html` (режим рев'юера) |
| `nav.reviewer.rewards` | Видача винагород | Кабінет рев'юера, пункт 3 → `requests-admin.html` |

## Дії й посилання

| Ключ | Текст | Де |
|---|---|---|
| `action.retry` | Спробувати ще | Будь-який error, крім помилки введення |
| `action.back_home` | Повернутися на Мій розвиток | Другий вихід кожного empty-стану; вихід після невдалого повтору |
| `action.to_catalog` | До трофеїв і завдань | Empty-стани `home.html`, `rewards.html`, `profile.html`, `feed.html`; «Бракує N зірочок» |
| `action.to_previous_stage` | До попереднього етапу | Заблокований етап на `trophy.html` |
| `action.view_achievement` | Подивитися відзнаку | «Щойно підтверджено» на `home.html` |
| `action.start_task` | Почати завдання | `trophy.html`, `task.html` |
| `action.decline_task` | Відмовитися | `task.html`, будь-коли до підтвердження ✅ (2026-12-09) |
| `action.submit_open` | Подати | Картка завдання на `home.html` → `submit.html` |
| `action.submit_send` | Надіслати | `submit.html` |
| `action.propose` | Запропонувати завдання | Empty-стан і форма на `catalog.html` |
| `action.redeem` | Отримати | Винагорода на `rewards.html` |
| `action.other_alternative` | Інша альтернатива | Error доплати на `request.html` |
| `action.earn_more` | Дозаробити | Error доплати на `request.html` |
| `action.confirm_help` | Підтвердити | `task.html`, режим колеги |
| `action.refuse_help` | Відмовити | `task.html`, режим колеги; коментар обов'язковий ✅ |
| `action.approve` | Підтвердити | `review.html` ✅ |
| `action.return` | Повернути на доопрацювання | `review.html` ✅; коментар обов'язковий |
| `action.invite` | Запросити | Перший запуск на `home.html`; розділ «Команда» на `review-queue.html` |
| `action.create_trophy` | Створити трофей | `catalog.html`, режим рев'юера |
| `action.create_bonus` | Створити бонусне завдання | `catalog.html`, режим рев'юера; розділ «Пропозиції» |
| `action.comment_send` | Надіслати коментар | Стрічка коментарів на `task.html`, `submit.html`, `review.html` (2026-12-09) |

## Розділи й лічильники

| Ключ | Текст | Де |
|---|---|---|
| `section.my_proposals` | Мої пропозиції | `catalog.html` |
| `section.task.comments` | Коментарі | Стрічка коментарів у завданні: `task.html`, `submit.html`, `review.html` (2026-12-09) |
| `section.queue.submissions` | Подання | `review-queue.html` |
| `section.queue.proposals` | Пропозиції | `review-queue.html` |
| `section.queue.team` | Команда | `review-queue.html` |
| `badge.awaiting_confirmation` | Чекає твого підтвердження | `home.html` колеги |
