# GTM → GA4 и Ads: изменение к публикации (2026-12-18, решение Евгения, публикует он сам)

## Итог 2026-12-18: новый контейнер GTM-NXM8CTS5

Старый контейнер `GTM-K7PHS2LP` не нашёлся ни в одном доступном аккаунте
(e9639940431@gmail.com видит только Orium; Google Ads и ресурс GA4 Easy Move
принадлежат etbcompanyllc24@gmail.com). Евгений: «создай». Сделано:

- Аккаунт GTM «Easy Move Florida» (6439052249), контейнер `easy-move-florida.com`,
  **GTM-NXM8CTS5**, владелец e9639940431@gmail.com. Содержимое импортировано из
  `docs/gtm/easymove-container.json` и опубликовано как версия 2.
- Перенесено из старой версии 7 один в один: Google tag `AW-11433063687`
  (Initialization), Conversion Linker (url passthrough), Clarity `w1nh5qwlya`
  (Custom HTML вместо шаблона галереи, тот же скрипт).
- Новое: Google tag `G-TLER4CW41D`, событие GA4 `generate_lead` с четырьмя
  параметрами, конверсия Ads `eEfhCLqmh-AbEIfq2ssq` на `generate_lead` с
  Transaction ID = `lead_id` вместо «любой отправки формы».
- Сайт переключён на `GTM-NXM8CTS5`. Старый контейнер больше не грузится.

Остаётся владельцу аккаунта etbcompanyllc24@gmail.com: в GA4 отметить
`generate_lead` как key event; в Ads у конверсии Count = One.
Шаги ниже относятся к старому контейнеру и сохранены как история.


## Что найдено

- Опубликованный контейнер `GTM-K7PHS2LP`, версия 7 (публичный `gtm.js`,
  скачан 2026-12-18): тегов GA4 нет вообще. Есть Google tag `AW-11433063687`
  (Initialization), конверсия Ads `eEfhCLqmh-AbEIfq2ssq` на **любой**
  `gtm.formSubmit` (без проверки ответа сервера, `checkValidation: false`),
  Conversion Linker и Microsoft Clarity `w1nh5qwlya`. Строки `G-TLER4CW41D` в
  контейнере нет; в коде сайта её тоже нет.
- GA4 Data API, ресурс `452115488`, 2026-11-17…2026-12-14, `eventCount` по
  `eventName`: HTTP 200, ноль строк — нет ни `page_view`, ни `session_start`.
  Контроль тем же ключом и запросом: ресурс YourSaunas `544625609` вернул
  14 типов событий. Значит пусто не из-за запроса.
- Код до ветки `fix/lead-tracking-cost-miami` отправлял в dataLayer
  `lead_submitted` и `quote_submitted`; всплывающее окно — ничего.

## Что делает код ветки

Одна функция `src/lib/leadEvent.ts → reportLead()`:

```js
dataLayer.push({
  event: 'generate_lead',
  lead_id: '<id из ответа /api/leads или /api/quotes = Ref ID в Airtable>',
  lead_form: 'contact' | 'full' | 'callback' | 'popup' | 'quote',
  lead_locale: 'en' | 'ru' | 'ua',
  lead_landing_page: '/moving-cost-miami'   // путь без query, как в заметке CRM
})
```

Только после 2xx с `id`, не для заполненного honeypot, не для повторной заявки
(сервер ответил `repeat: true`), один раз на `lead_id`.
Имени, телефона, почты, адреса, текста сообщения в событии нет.

## Что сделать в GTM и Ads (Евгению, вручную)

Решение Евгения 2026-12-18 («Все три»): опубликовать и перевести конверсию Ads
на `generate_lead`. У Claude нет доступа на запись ни в GTM, ни в Ads (ключи
SearchOps только на чтение), поэтому каждый шаг ниже — клик Евгения под его
Google-аккаунтом.

**Почему триггер пока шире, чем `generate_lead`.** Пока ветка
`fix/lead-tracking-cost-miami` не задеплоена, живой сайт шлёт `lead_submitted`
и `quote_submitted`. Если перевести Ads только на `generate_lead` до деплоя,
конверсии станут нулём. Триггер в файле ловит все три имени; тег GA4 всегда
шлёт событие с именем `generate_lead`. После деплоя триггер сужается (шаг 7).

1. tagmanager.google.com → контейнер `GTM-K7PHS2LP` → **Admin** →
   **Import Container** → файл `docs/gtm/ga4-generate-lead.json` → Workspace:
   **New** (имя `GA4 generate_lead`) → **Merge** → **Rename conflicting tags,
   triggers, and variables** → Confirm. Добавятся: Google tag `G-TLER4CW41D`
   (Initialization – All Pages), тег GA4 Event `generate_lead`, триггер
   `CE — lead (generate_lead + old names until deploy)`, четыре переменные
   Data Layer.
2. **Tags** → тег конверсии Google Ads (Conversion ID `11433063687`, label
   `eEfhCLqmh-AbEIfq2ssq`) → **Triggering**: убрать триггер Form Submission
   (All Forms), добавить `CE — lead (generate_lead + old names until deploy)`.
   В том же теге поле **Transaction ID** = `{{DLV - lead_id}}`: Ads не
   засчитает один `lead_id` дважды. Save.
3. **Preview** → адрес `https://easy-move-florida.com`. Только смотреть, форму
   на проде не отправлять. В Tag Assistant: на загрузке сработал Google tag
   `G-TLER4CW41D`; тег Ads на загрузке не сработал.
4. **Submit** → Version name `GA4 + Ads on lead event` → **Publish**.
5. Google Ads → Goals → Conversions → эту конверсию: Count = **One**, если там
   стоит Every. Повторные заявки сайт теперь сливает в одну строку CRM, и
   считать их отдельными конверсиями незачем.
6. Проверка после публикации без настоящей заявки: через 24–48 часов в GA4
   Realtime/Reports появляются `page_view` и `session_start` (сейчас ноль).
   Первая настоящая заявка покажет `generate_lead` в DebugView/Events.
7. **После деплоя ветки:** триггер `CE — lead…` → условие `Event` → `equals`
   `generate_lead` (убрать regex), переименовать в `CE — generate_lead`,
   Submit → Publish. Иначе после деплоя бот с honeypot снова не отличим: старые
   имена шлёт только старый код, но лишний вход в триггере лучше закрыть.

Откат: Admin → Versions → версия 7 → Publish.

## Что сделать в GA4 (владельцу)

- Проверить в Admin → Data streams, что поток `G-TLER4CW41D` принадлежит
  ресурсу `452115488` (в SearchOps `sites.json`). Через доступный ключ это не
  проверялось.
- Custom definitions → event-scoped: `lead_form`, `lead_locale`,
  `lead_landing_page`. `lead_id` — только если нужен в отчётах (высокая
  кардинальность), для сверки с CRM хватит BigQuery/DebugView.
- Key events → отметить `generate_lead`.

## Приёмка через 7 дней после публикации

- GA4: `generate_lead` за период = числу строк Airtable с теми же датами,
  кроме тестовых; у каждой строки GA4 есть `lead_id`, совпадающий с Ref ID.
- Ни одного `generate_lead` без строки в Airtable.
- `sessions` в отчёте SearchOps больше нуля.
