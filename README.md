# Crawfish Plugin Icon Library

**[Открыть папку с PNG](icons/AU/)** · [Индекс JSON](icons.json) · [Предложить значок](https://github.com/sinitsinmike/Crawfish-UI-Icons/issues/new?template=au-icon.yml) · [Каких значков не хватает](https://github.com/sinitsinmike/Crawfish-UI-Icons/issues/1)

Каталог для окна выбора AU-инструментов в Crawfish Studio. Стартовый набор содержит 50 PNG. Значки марок и временные плитки моделей оформлены в стиле Crawfish и не являются официальными логотипами производителей.

## Значки производителей

| Korg | Roland | Yamaha | Native Instruments | Arturia |
|---|---|---|---|---|
| ![](icons/AU/vendor-korg.png) | ![](icons/AU/vendor-roland.png) | ![](icons/AU/vendor-yamaha.png) | ![](icons/AU/vendor-native-instruments.png) | ![](icons/AU/vendor-arturia.png) |
| Xfer Records | Wallander Instruments | Spectrasonics | Spitfire Audio | Steinberg |
| ![](icons/AU/vendor-xfer-records.png) | ![](icons/AU/vendor-wallander-instruments.png) | ![](icons/AU/vendor-spectrasonics.png) | ![](icons/AU/vendor-spitfire-audio.png) | ![](icons/AU/vendor-steinberg.png) |
| U-He | IK Multimedia | Universal Audio | Apple | Crawfish |
| ![](icons/AU/vendor-u-he.png) | ![](icons/AU/vendor-ik-multimedia.png) | ![](icons/AU/vendor-universal-audio.png) | ![](icons/AU/vendor-apple.png) | ![](icons/AU/vendor-crawfish.png) |

## Примеры моделей

| PRA32U | Granular | Kontakt 8 | Serum 2 | JUNO-106 |
|---|---|---|---|---|
| ![](icons/AU/pra32u.png) | ![](icons/AU/granular.png) | ![](icons/AU/kontakt-8.png) | ![](icons/AU/serum-2.png) | ![](icons/AU/juno-106.png) |

Первые два значка взяты из [CrawfishStudio_Plugins](https://github.com/sinitsinmike/CrawfishStudio_Plugins/tree/main/assets). Остальные 33 плитки моделей и 15 марок можно заменить после получения оригиналов. Полную галерею с поиском можно открыть через [index.html](index.html) в распакованном [архиве](https://github.com/sinitsinmike/Crawfish-UI-Icons/archive/refs/heads/main.zip).

## Как пополнить каталог

1. Разработчик [создаёт заявку](https://github.com/sinitsinmike/Crawfish-UI-Icons/issues/new?template=au-icon.yml) с PNG, названием, источником и разрешением на распространение. Локальная форма [AU-Developer.html](AU-Developer.html) проверяет размер и разрешение. Вложения GitHub публичны.
2. После проверки автор репозитория помещает квадратный PNG в [icons/AU](icons/AU/). Размеры 256, 512 или 1024 px, не более 1 МиБ. Имя файла состоит из латинских строчных букв, цифр и дефисов, например `korg-m1.png`.
3. Для точного совпадения добавьте данные в [sources.json](sources.json). При замене временной плитки сохраните slug, поставьте `kind` равным `original`, обновите источник, уберите badge, hue и group. Для manufacturer и subtype скопируйте четыре символа из AudioComponents без изменения пробелов и регистра.
4. После push в main [GitHub Actions](https://github.com/sinitsinmike/Crawfish-UI-Icons/actions/workflows/catalog.yml) проверяет заголовки файлов, пересобирает галерею и индекс. Без описания новый файл индексируется по имени как временный значок.

## Подключение

[Клиентский пример](client/match.mjs) ищет точное совпадение по типу, производителю и подтипу AU. Приоритет у пользовательского значка, затем у оригинала модели, локального значка плагина, временной плитки и марки. Если нет совпадения, интерфейс может показать универсальный значок. Заглушки не закрывают заявку.

[Модуль добровольных отчётов](client/report.mjs) по умолчанию выключен. Для работы нужны [сервер и интеграция с приложением](reporting/README.md). До их подключения можно использовать форму GitHub. Автоматический сбор в установленной DAW пока не работает.

Локальные проверки из корня репозитория с Node.js 20 и Python 3:

```sh
node tools/build.mjs
node tools/test.mjs
```

[Генератор временных плиток](tools/tiles.swift) работает в macOS. Запуск через `swift tools/tiles.swift` создаёт только недостающие PNG. Файлы AU-30.html и AU-Icons.html — ранние демонстрации, для интеграции используйте icons.json.
