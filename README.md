# PulseNative 

Личный мобильный дневник артериального давления и пульса на **React Native**. Делал для себя: быстрый ввод замеров, локальное хранение без зависимости от сети и наглядная история.

![React Native](https://img.shields.io/badge/React%20Native-Mobile-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white)

## Возможности
- Быстрое добавление замеров: САД, ДАД, пульс, дата/время и теги (утро/вечер, после нагрузки, таблетки).
- Offline-first: данные хранятся локально на устройстве.
- Графики и история изменений за период.
- Экспорт в CSV/JSON.

## Стек
- **Фреймворк:** React Native *(Expo)*.
- **Язык:** TypeScript.
- **Хранение данных:** SQLite.
- **Навигация и UI:** React Navigation.

## Структура проекта

```text
bp-diary/
├── app/                      # Экраны и маршруты Expo Router
│   ├── (tabs)/               # Основные вкладки приложения
│   │   ├── _layout.tsx
│   │   ├── export.tsx
│   │   ├── guides.tsx
│   │   ├── index.tsx
│   │   ├── search.tsx
│   │   └── stats.tsx
│   └── guide/                # Вложенная навигация статей/гайдов
│       └── _layout.tsx
├── assets/                   # Иконки, splash-экраны и медиаресурсы
├── drizzle/                  # Схемы и миграции Drizzle ORM
├── src/                      # Основной код приложения
│   ├── components/           # UI-компоненты (ReadingCard, WellbeingPicker и др.)
│   ├── data/                 # Статические данные / справочники
│   ├── db/                   # Подключение БД и репозитории (readingsRepo)
│   ├── services/             # Сервисный слой (экспорт/импорт и др.)
│   ├── theme/                # Контекст и палитры темы
│   ├── types/                # TypeScript-типы
│   └── utils/                # Вспомогательные функции (даты, классификация АД)
├── app.json                  # Конфигурация Expo
├── babel.config.js           # Настройки Babel
├── drizzle.config.js         # Конфиг Drizzle Kit
├── metro.config.js           # Конфиг Metro bundler
├── package.json              # Зависимости и скрипты
└── tsconfig.json             # Конфигурация TypeScript
```
> [!IMPORTANT]
> Если точка входа в `package.json` задана как `expo-router/entry`, корневые `App.tsx` и `index.ts` (если остались от шаблона) можно проверить на неиспользуемые импорты и при необходимости удалить. Артефакты `node_modules/`, `.expo` и `.idea/` или `.vscode` должны оставаться в `.gitignore.`

## Клонирование репозитория
```shell
git clone <URL_РЕПОЗИТОРИЯ>
cd bp-diary
npm install
npx expo start --clear
```
Полезные проверки перед коммитом:
```shell
npx tsc --noEmit
```

## Сборка APK (Android)

<details>
<summary><b>Вариант 1: облачная сборка через EAS (рекомендуемый)</b></summary>

```powershell
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```
Если в `eas.json` для профиля `preview` задан `"buildType": "apk"`, `EAS` соберёт готовый `.apk` файл для скачивания.

</details>

<details>
<summary><b>Вариант 2: локальная сборка (нужен установленный Android SDK / Gradle)</b></summary>

```bash
npx expo prebuild -p android
cd android
./gradlew assembleRelease
# На Windows (PowerShell/CMD): .\gradlew.bat assembleRelease
```
Готовый файл появится в `android/app/build/outputs/apk/release/`.

</details>

## Сборка IPA (iOS)

Для сборки `.ipa` требуется аккаунт `Apple Developer Program` (для распространения/TestFlight/установки на устройства) и настройка подписи в `eas.json` либо `macOS` с `Xcode`.

<details>
<summary><b>Вариант 1: облачная сборка через EAS</b></summary>

```powershell
eas build -p ios --profile production
```
После завершения сборки `.ipa` можно скачать со страницы сборки `EAS` или отправить в `TestFlight` (`eas submit -p ios`).

</details>

<details>
<summary><b>Вариант 2: локальная сборка на macOS через Xcode</b></summary>

```bash
npx expo prebuild -p ios
open ios/*.xcworkspace
```
В `Xcode` выберите команду/схему, укажите `Team` и `Signing Certificate`, затем выполните `Product → Archive` и в `Organizer` нажмите `Distribute App → Custom / Ad Hoc / App Store Connect` для экспорта `.ipa`.

</details>
