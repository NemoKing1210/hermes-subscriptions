# hermes-subscriptions

<p align="center">
  <img src="docs/assets/plugin-icon.png" alt="Иконка Hermes Subscriptions" width="96">
</p>

[English](README.md) · **Русский**

<p align="center">
  <a href="https://github.com/NemoKing1210/hermes-subscriptions/actions/workflows/ci.yml"><img src="https://github.com/NemoKing1210/hermes-subscriptions/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <a href="pyproject.toml"><img src="https://img.shields.io/badge/python-3.11%2B-blue.svg" alt="Python 3.11+"></a>
  <a href="https://github.com/NemoKing1210/hermes-subscriptions"><img src="https://img.shields.io/badge/Hermes-plugin-7c5cff.svg" alt="Hermes plugin"></a>
  <a href="docs/I18N.md"><img src="https://img.shields.io/badge/i18n-14%20languages-success.svg" alt="Languages"></a>
</p>

Локальный трекер подписок для [Hermes](https://github.com/NemoKing1210/hermes-subscriptions):
итоги месяца и года, диаграммы, напоминания, пометки «оплачено заранее», заморозка, уведомления в
**Telegram** через шлюз Hermes и опциональная интеграция с **Google Календарём** с трёхсторонним
слиянием, импортом и разрешением конфликтов.

Подписки хранятся в данных плагина Hermes. Ничего не уходит с машины, пока вы не включите
конвертацию валют, не подключите Google Календарь или не включите напоминания в Telegram через
шлюз Hermes.

## Возможности

- **Обзор** — итоги месяца и года, оплачено заранее и план, структура расходов, хронология на 12
  месяцев вперёд и история за 12 месяцев назад, топ подписок, инсайты и замороженные суммы.
- **Месяц / Ближайшие / Год / Все подписки** — 12 месяцев, горизонты 14/30/60/90/180/365 дней,
  таблица года с оплаченным/планом, таблица прошлых месяцев, поиск, фильтры и сортировка.
- **Редактор подписки** — периоды (ежемесячно, раз в квартал, раз в год, еженедельно, разово), валюты
  ISO, напоминания, категории, заметки и заморозка.
- **Локальное хранение** — версионированный JSON в `plugin-data` Hermes, атомарные записи с
  межпроцессной блокировкой, стабильные `id` и отслеживание изменений через `revision`/`updated_at`,
  ротация резервных копий повреждённых файлов.
- **Google Календарь (опционально)** — собственный OAuth через loopback + PKCE, выбор или создание
  календаря, импорт размеченных событий, отправка и получение изменений, разрешение
  конфликтов по полям.
- **Трёхстороннее слияние** — базовые снимки, автоматическое слияние безопасных изменений и очередь
  конфликтов с политиками «побеждает Hermes» / «побеждает календарь» / спрашивать.
- **Напоминания в Telegram (опционально)** — ежедневная сводка ближайших списаний в домашний канал
  Telegram или выбранный чат через шлюз Hermes; расписание создаётся как cron-задача Hermes в
  no-agent режиме, а в Настройках виден предпросмотр сегодняшней сводки.
- **Чат** — `/subscriptions`: сводка, `help`, `list`, `add`, `edit`, `delete`, `paid`/`unpaid`
  (одна подписка или `всё` за месяц), `freeze`/`unfreeze`, `status`, `upcoming [дней]`,
  `month [ГГГГ-ММ]`, `sync`, `lang <код>` и поиск — плюс восемь agent tools Hermes, чтобы свободные
  запросы работали в любом чате Hermes, включая Telegram-бота через шлюз.
- **14 языков** — английский, русский, украинский, испанский, португальский (Бразилия), немецкий,
  французский, итальянский, турецкий, китайский (упрощённый и традиционный), японский, корейский и
  арабский.
- **Приватность** — без телеметрии, аналитики и сторонних серверов с нашей стороны.

## Скриншоты

Скриншоты страницы, настроек и мастера календаря лежат в [`docs/assets/`](docs/assets/).

## Установка

### С GitHub

```bash
hermes plugins install NemoKing1210/hermes-subscriptions
```

Затем откройте **Настройки → Плагины**, включите **Подписки** и откройте раздел **Подписки** в
боковом меню или палитре команд. Плагин по умолчанию выключен.

### Вручную

```bash
git clone https://github.com/NemoKing1210/hermes-subscriptions
cp -r hermes-subscriptions ~/.hermes/plugins/hermes-subscriptions
```

Имя папки должно остаться `hermes-subscriptions`: `id` десктопного бандла должен с ним совпадать.
Перезапустите Hermes или нажмите **Rescan** в **Возможности → Плагины**.

## Первый запуск

1. Включите плагин и откройте **Подписки**.
2. Добавьте подписку вручную или подключите Google Календарь в **Настройки → Плагины → Подписки →
   Календари**.
3. При желании выберите базовую валюту в **Общих** настройках (`auto` следует языку интерфейса).

## Настройки

| Раздел | Что настраивает |
| --- | --- |
| **Общие** | Базовая валюта, пересчёт итогов, вкладка по умолчанию, горизонт, дни напоминаний, кнопка у поля ввода |
| **Уведомления** | Напоминания в Telegram: включение, время отправки, чат доставки, предпросмотр сводки на сегодня, статус, тестовое сообщение |
| **Календари** | Подключение Google Календаря, OAuth-клиент/токен, выбор и создание календаря, импорт, политика конфликтов и синхронизации, синхронизация, отключение |
| **Данные** | Экспорт JSON/CSV, импорт JSON (слияние или замена с предпросмотром и резервной копией), кэш курсов, пути, диагностика |
| **О программе** | Версия, репозиторий, лицензия, внешние хосты, папка данных, диагностика |

## Уведомления в Telegram

Напоминания в Telegram работают через **шлюз Hermes** — плагин не хранит токен бота и не обращается
к Telegram API напрямую. Откройте **Настройки → Плагины → Подписки → Уведомления**, выберите время
отправки и чат доставки (по умолчанию — домашний канал Telegram) и включите напоминания. Плагин
создаёт небольшой скрипт-обёртку в `~/.hermes/scripts/` и ежедневную cron-задачу Hermes в
no-agent режиме: её stdout шлюз доставляет без вызова LLM. В сводку попадают дни напоминаний
подписки и день списания; оплаченные и замороженные подписки пропускаются. В Настройках виден
предпросмотр сегодняшней сводки ещё до включения задачи. Кнопка **Отправить тестовое сообщение**
проверяет доставку. Для работы cron-задач шлюз Hermes должен быть запущен.

## Интеграция с календарём

1. В Google Cloud включите **Google Calendar API**, настройте экран согласия OAuth и добавьте себя в
   тестовые пользователи.
2. Создайте OAuth-клиент типа **Desktop app** и скачайте JSON.
3. Вставьте JSON в **Настройки → Календари → OAuth-клиент** (или вставьте существующий
   `google_token.json` с подходящими `client_id` и `client_secret`).
4. Нажмите **Авторизоваться в Google**; браузер откроется, локальный слушатель поймает код. Есть
   ручной ввод кода.
5. Выберите или создайте календарь. Если в нём уже есть размеченные события, сначала импортируйте их.

События Hermes помечаются приватными свойствами и переносимой строкой
`[hermes-subscriptions:v1:<id>]`. Подробности — в [docs/CALENDAR.md](docs/CALENDAR.md).

### Приватность и сеть

| Хост | Зачем |
| --- | --- |
| `open.er-api.com` | курсы валют, только при включённом пересчёте |
| `accounts.google.com` | авторизация Google, только после подключения календаря |
| `oauth2.googleapis.com` | обмен, обновление и отзыв токена |
| `www.googleapis.com` | Google Calendar API |

Данные лежат в `~/.hermes/plugin-data/hermes-subscriptions/` (или в каталоге активного профиля).
Учётные данные Google — в `integrations/google/credentials.json` с правами только владельца, куда
поддерживается, и никогда не отдаются в API, логах или диагностике. Напоминания в Telegram
используют настройки Telegram из шлюза Hermes; плагин хранит только цель, время и флаг включения.
См. [SECURITY.md](SECURITY.md).

## Чат

```
/subscriptions                       сводка: месяц, год, ближайшие списания, курс
/subscriptions help                  список доступных подкоманд чата
/subscriptions list                  все подписки с суммами и периодами
/subscriptions add Command Code GOAT 20 USD monthly 10
/subscriptions add name="Music Box" amount=15 currency=EUR period=yearly day=5 month=3
/subscriptions edit Streaming amount=12 period=yearly
/subscriptions delete Netflix
/subscriptions paid Netflix 2026-12   отметить месяц оплаченным (по умолчанию текущий)
/subscriptions paid всё 2026-12       отметить оплаченными все списания за месяц
/subscriptions unpaid Netflix         снять отметку об оплате
/subscriptions freeze Netflix note=paused
/subscriptions unfreeze Netflix
/subscriptions upcoming 30           списания за 30 дней
/subscriptions month 2026-12         списания за месяц
/subscriptions status                количество, календарь, последняя синхронизация, конфликты
/subscriptions sync                  запустить синхронизацию
/subscriptions lang ru               язык ответов чата
/subscriptions netflix               поиск по подпискам
```

`add` принимает позиционные значения (`название сумма валюта период день`) и флаги `key=value`
(`name`, `amount`, `currency`, `period`, `day`, `month`, `weekday`, `date`, `remind`, `category`,
`note`); названия с пробелами можно брать в кавычки. Периоды принимают английские и русские
алиасы и позиционно, и в флагах (`monthly`, `annual`/`yearly`, `ежемесячно`, …). Если указать
только название, создаётся ежемесячная подписка на сегодняшний день в базовой валюте из настроек
с днями напоминаний по умолчанию из Настроек. `edit` принимает название (или id) и флаги
`field=value`. Русские алиасы работают для всех подкоманд (`список`, `добавь`, `измени`, `удали`,
`оплачено`, `неоплачено`, `заморозить`, `разморозить`, `статус`, `ближайшие`, `месяц`,
`синхронизация`, `язык`, `помощь`).

### Свободные фразы через agent tools Hermes

Плагин регистрирует восемь инструментов Hermes в toolset `subscriptions`: `subscriptions_list`,
`subscriptions_overview`, `subscriptions_add`, `subscriptions_update`, `subscriptions_delete`,
`subscriptions_set_paid`, `subscriptions_set_paid_bulk` и `subscriptions_set_frozen`. Поэтому агент
Hermes — в том числе
Telegram-бот через шлюз — понимает сообщения вроде «Какие у меня есть подписки?» или «Добавь
подписку на Command Code GOAT» и уточняет недостающие поля перед записью. Инструменты и
слэш-команда используют один слой действий, поэтому изменения сразу видны в десктопной странице,
синхронизации с Google Календарём и напоминаниях.

## Разработка

Нужны Python 3.11+, Node 20+ и опционально [`just`](https://github.com/casey/just).

```bash
python -m pip install -e ".[dev]"
npm ci
python -m pytest -q
npm test
npm run build
npm run build:check
npm run lint
npm run format:check
npm run i18n:check
npm run preview             # браузерная песочница с тестовыми данными
```

`desktop/plugin.js` — коммитируемый артефакт сборки: меняйте `desktop/src/`, запускайте
`npm run build` и коммитьте оба. См. [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md),
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API.md](docs/API.md) и
[docs/CALENDAR.md](docs/CALENDAR.md).

## Участие

Баги, переводы, документация и новые календарные провайдеры приветствуются. Начните с
[CONTRIBUTING.md](CONTRIBUTING.md) и [Кодекса поведения](CODE_OF_CONDUCT.md).

## Лицензия

[MIT](LICENSE) © 2026 NemoKing1210.

## Благодарности

- [Hermes Agent](https://github.com/NemoKing1210/hermes-subscriptions) за SDK и UI-кит.
- [open.er-api.com](https://open.er-api.com) за бесплатные курсы валют.
- [Google Calendar API](https://developers.google.com/calendar) за интеграцию с календарём.
