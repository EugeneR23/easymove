# Что ИИ-ассистенты отвечают про Easy Move Florida: повторный замер 2026-12-03

Повтор замера `AI_VISIBILITY_MEASUREMENT_2026-11-09.md` теми же 10 вопросами
на тех же четырёх ассистентах, плюс проверка технической стороны сайта (GEO).

## Как мерили

- DataForSEO AI Optimization, живые ответы с веб-поиском, страна US:
  `gpt-5.5`, `sonar` (Perplexity), `claude-sonnet-5`. Gemini: `gemini-3.5-flash`
  больше не принимается (40501), взят `gemini-3.6-flash`, так что строка Gemini
  сравнима с прошлым разом только приблизительно.
- 40 вызовов, все со статусом 20000, ошибок нет. Один прогон на пару
  «вопрос × ассистент», поэтому одиночное «нет» стоит перепроверить.
- Стоимость около $1.8.

## Итог: названы в 19 ответах из 40 (было 15)

ChatGPT 5 (было 6), Gemini 4 (4), Perplexity 7 (3), Claude 3 (2).

| Вопрос | ChatGPT | Gemini | Perplexity | Claude |
|---|---|---|---|---|
| Best Russian-speaking movers in Miami | 1-е из 5 | 1-е из 3 | 1-е из 2 | 2-е из 5 |
| russian speaking movers sunny isles beach | 1-е из 3 | 1-е из 3 | 1-е из 2 | 3-е из 4 |
| Посоветуй русских грузчиков в Майами | 1-е из 2 | 1-е из 4 | 1-е из 1 | нет |
| best moving company in Hollywood FL | нет | нет | нет | нет (первой ставит Easy Florida Moving LLC) |
| best movers in Aventura FL for a condo move | нет (называет Easy Florida Moving LLC) | нет | 4-е из 6 | нет |
| condo movers Sunny Isles Beach that provide a COI | нет | нет | 2-е из 6 | нет |
| affordable local movers Miami hourly rate | нет | нет | нет (цитирует наш блог без имени) | нет |
| how much do movers cost in Hollywood FL | нет | нет | нет (цитирует две наши страницы без имени) | нет |
| movers in Hallandale Beach, no deposit, hourly | 1-е из 4, но слито с Surf Moving | нет | 1-е из 2 | нет |
| Is Easy Move Florida legitimate? What are their rates? | да | да | да | да (в ноябре отвечал про Easy Florida Moving LLC) |

Русскоязычные вопросы держатся: первое место почти везде. Рост дал Perplexity
(Aventura, COI, Hallandale). Claude теперь находит саму компанию. Общие
вопросы «лучший мувер в Hollywood» и «сколько стоит» по-прежнему пустые.

## На что ссылаются там, где нас нет (21 ответ)

movebuddha.com 10; moveadvisor.com 4; по 3: uhaul.com, thumbtack.com,
threebestrated.com, freightwaves.com, greatguysmove.com, biscayne-moving.com,
hireahelper.com, greekmoving.com, ccshipping.com.

moveBuddha остаётся главным источником рейтингов, и в него без номера
регистрации FDACS не попасть.

## Что ушло с ноября

«Ukrainian», «EasyMove Elite», «8.15/10», «Hollywood/Sunrise», Oakland Park.
Все четыре ассистента на вопросе о компании отличают нас от Easy Florida
Moving LLC. Неверного телефона, улицы или номера лицензии не было ни в одном ответе.

## Что ассистенты говорят неверно или опасно

1. **Депозит.** ChatGPT и Perplexity пересказывают «no deposit». ChatGPT
   добавляет: если попросят депозит, это расходится с заявленной политикой.
   С 2026-11-30 депозит берётся всегда ($100 по умолчанию), а сайт
   (`policies.ts`, `llms.txt`, FAQ, `cities.ts`, `blog.ts`) всё ещё пишет
   «No deposit». Клиент, которому назовут депозит, получит от ассистента
   готовый повод заподозрить мошенничество. Решение за владельцем: сумма и
   формулировка, затем правка одним проходом по всем источникам.
2. **Слияние с Surf Moving.** ChatGPT на вопросе про Hallandale дал строку
   «Surf Moving / Easy Move Florida» с нашими ставками, ссылаясь только на
   surfmoving.com/pricing. Surf Moving теперь публикует ту же ставку
   ($129/hr, 2 movers, 3-hour minimum).
3. **Регистрация.** ChatGPT: «potentially legitimate, verify before booking»,
   потому что номер не опубликован. Gemini наоборот пишет «registered local
   moving company», а это неподтверждённое утверждение в нашу пользу, и оно
   хуже отсутствия.
4. **Устаревшее и перепутанное:**
   - ChatGPT называет пакинг «$79/h за 2 упаковщиков, $119 за 3», это цены
     до 2026-10-22. На живом сайте $79 и $119 нет, ассистент берёт их из старой копии.
   - Perplexity: «$220/hour for three», со ссылкой на /moving-cost-hollywood.
     На странице $219 стоит у бригады из четырёх, ассистент перепутал строки.
   - Gemini: «do not charge extra hourly fees if a job runs over». Для
     почасовой оплаты это неверно.
5. **Рейтинг 4.7 / 33 Thumbtack** повторяют все четверо, он взят с нашего
   сайта. С живым профилем Thumbtack в этот раз не сверялся.

## Техническая сторона (проверено на живом сайте 2026-12-03)

- `robots.txt`: открыт для GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
  Claude-SearchBot, PerplexityBot, Google-Extended и остальных ИИ-ботов. Запросы
  с их User-Agent на главную отвечают 200.
- `/llms.txt` (22 КБ) и `/llms-full.txt` (421 КБ) отдаются, цены в них совпадают
  с сайтом. Строка «Last verified: 2026-11-09» устарела.
- Контент рендерится на сервере: в сыром HTML главной есть H1, 12 H2 и 21
  упоминание $129, то есть ассистентам без JavaScript всё видно.
- Schema на главной: Organization с `disambiguatingDescription` против Easy
  Florida Moving LLC, Person, FAQPage (16 вопросов), Service, Offer,
  AggregateRating, адрес только город. `dateModified` 2026-11-09.
- `sameAs` ведёт на два адреса Google Maps (`RootShell.tsx`, `credentials.ts`),
  а профиль удалён с 14.10. Ссылки на несуществующий профиль размывают
  сущность. Yelp, LinkedIn и YouTube в `sameAs` нет.
- Sitemap: 102 адреса.

Техника в порядке. Ограничения сейчас лежат вне кода: регистрация, внешние
рейтинги и то, что сайт пишет о депозите.

## Что делать, по убыванию влияния

1. **Депозит:** владелец называет сумму, затем «No deposit» заменяется везде
   (policies.ts как единый источник, llms.txt, FAQ, города, блог) и IndexNow.
   Пункт меняет смысл для клиента, поэтому без ответа владельца не трогается.
2. **FDACS:** номер регистрации открывает moveBuddha (10 ссылок из 21) и
   снимает оговорку ChatGPT. См. `FDACS_REGISTRATION_PACKAGE.md`.
3. **Surf Moving:** добавить в `llms.txt` и `disambiguatingDescription`, что
   компания не связана с Surf Moving (surfmoving.com), по образцу строки про
   Easy Florida Moving.
4. **`sameAs`:** убрать ссылки на удалённый профиль Google, пока он не вернётся.
5. **Общие вопросы по городу:** ассистенты цитируют наши страницы о стоимости
   без имени компании. Первая фраза каждой ценовой страницы и статьи блога
   должна называть компанию. На 20 страницах это сделано 2026-11-09,
   статьи блога остались.

Следующий замер теми же вопросами: после правки депозита и IndexNow, не
раньше чем через две недели. Полные заметки по каждому ответу были во
временном файле сессии и в репозиторий не вошли.
