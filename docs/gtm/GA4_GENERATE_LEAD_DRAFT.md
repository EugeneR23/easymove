# GTM → GA4: черновик изменения (2026-12-18, не опубликовано)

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

Только после 2xx с `id`, не для заполненного honeypot, один раз на `lead_id`.
Имени, телефона, почты, адреса, текста сообщения в событии нет.

## Что сделать в GTM (владельцу, вручную)

1. Admin → Import Container → файл `ga4-generate-lead.json` → рабочая область
   **новая** → **Merge** → **Rename conflicting**. Добавятся: Google tag
   `G-TLER4CW41D` на Initialization – All Pages; тег GA4 Event
   `generate_lead` с четырьмя параметрами; триггер Custom Event
   `generate_lead`; четыре переменные Data Layer.
2. Рекомендация, не в файле: у тега Google Ads Conversion заменить триггер
   `gtm.formSubmit` (All Forms) на `CE — generate_lead`. Сейчас конверсия
   засчитывается и на отказе 502/429, и на боте, и на любой форме сайта.
   Это меняет учёт конверсий в Ads — решение владельца.
3. Preview (Tag Assistant) на **локальной сборке или preview-деплое**, не на
   проде: отправить форму с подменённым ответом — `generate_lead` один раз,
   на 502/429 — ни одного. Публиковать только после этого.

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
