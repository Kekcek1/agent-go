# agent-go

Личный каталог проектов: браузерные игры, учебные работы и эксперименты.
Статический сайт на GitHub Pages, без фреймворков и сборки.

**Живой каталог:** https://kekcek1.github.io/agent-go/

## Что внутри

| Проект | Тип | Где открывается |
|---|---|---|
| «Призраки Везенбергского квартала» | игра | https://kekcek1.github.io/gp/ |
| Pulsebound | игра | [`games/yandex/pulsebound/`](games/yandex/pulsebound/) |
| Сияние рифа | игра | [`games/yandex/reef-glow/`](games/yandex/reef-glow/) |
| Астрощит | игра | [`games/yandex/astroshield/`](games/yandex/astroshield/) |
| Звездолов | игра | [`games/yandex/starhook/`](games/yandex/starhook/) |
| Сад Лучей | игра | [`games/yandex/garden-of-rays/`](games/yandex/garden-of-rays/) |
| EMBERSHIFT | игра | https://kekcek1.github.io/embershift/ |
| Garden of Rays + Echo Station | игра | https://kekcek1.github.io/astra-game/ |
| Форма | эксперимент | https://kekcek1.github.io/forma-pwa/ |
| OpenCode Panel | эксперимент | https://kekcek1.github.io/opencode-telegram-panel/ |
| School 21 — кейсы | учебные | GitHub-репозитории |

Новелла живёт в отдельном репозитории [`Kekcek1/gp`](https://github.com/Kekcek1/gp)
и открывается с корня его GitHub Pages.

## Структура

```text
index.html                  каталог: поиск, фильтры, сетка карточек
projects.json               единственный источник данных о проектах
assets/
  css/site.css              стили каталога
  js/site.js                загрузка данных, поиск, фильтры, звёздный фон
  fonts/                    Russo One + Exo 2 (OFL, локально)
  img/                      обложки проектов
games/yandex/               пять браузерных игр, папки не переименовывать
projects/README.md          как добавить новый проект
404.html                    страница ошибки
.nojekyll                   отключает Jekyll на GitHub Pages
```

## Локальный просмотр

Каталог загружает `projects.json` через `fetch`, поэтому нужен HTTP-сервер,
а не `file://`:

```powershell
python -m http.server 8080
# или
npx serve .
```

Открой `http://127.0.0.1:8080/`.

## Как добавить проект

Одна запись в `projects.json` плюс папка или внешняя ссылка. Подробности и
таблица полей — в [`projects/README.md`](projects/README.md).

## Публикация

GitHub Pages: ветка `main`, папка `/ (root)`. Файл `.nojekyll` уже в репозитории.

```powershell
git add .
git commit -m "feat: add project"
git push origin main
```

После push Pages пересобирается автоматически за 1–2 минуты.
