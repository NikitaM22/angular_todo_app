# Angular Todo App — QA Deliverables

Angular-приложение для управления списком дел с интеграцией JSONPlaceholder API и набором E2E-тестов на Playwright.

## Структура QA-артефактов

```
├── docs/
│   ├── TEST_CASES.md          # 13 тест-кейсов (позитивные, негативные, граничные, edge-cases)
│   └── BUG_REPORTS.md         # 8 баг-репортов с severity/priority
├── tests/
│   ├── fixtures/              # Playwright fixtures
│   ├── pages/                 # Page Object (TodoPage)
│   └── *.spec.ts              # Автотесты TC-01 … TC-13
├── playwright.config.ts
└── README.md
```

## Подход к автоматизации

**Паттерн: Page Object Model (POM).**

- `TodoPage` инкапсулирует локаторы и действия (добавление, редактирование, фильтры).
- Playwright fixture (`todo.fixture.ts`) создаёт `TodoPage` и выполняет начальную загрузку — тесты остаются декларативными.
- Асинхронность API обрабатывается через `page.waitForResponse()` для GET/POST/PUT/DELETE, что снижает flakiness при задержках до 2 с.

**Почему POM, а не Screenplay/Cucumber:** приложение небольшое, один основной экран; POM даёт баланс читаемости и поддерживаемости без лишней абстракции.

## Реализованные автотесты

| Тест-кейс | Spec-файл | Описание |
|-----------|-----------|----------|
| TC-01 | `todo-crud.spec.ts` | Загрузка задач с API |
| TC-02 | `todo-crud.spec.ts` | Создание задачи |
| TC-03 | `todo-crud.spec.ts` | Отметка выполнения |
| TC-04 | `todo-crud.spec.ts` | Редактирование |
| TC-05 | `todo-crud.spec.ts` | Удаление |
| TC-06 | `todo-filters.spec.ts` | Фильтр Active |
| TC-07 | `todo-filters.spec.ts` | Фильтр Completed |
| TC-08 | `todo-validation.spec.ts` | Пустой/пробельный заголовок |
| TC-09 | `todo-api.spec.ts` | Потеря данных после reload |
| TC-10 | `todo-api.spec.ts` | Серверный ID в ответе POST |
| TC-11 | `todo-boundary.spec.ts` | Заголовок из одного символа |
| TC-12 | `todo-edit-ux.spec.ts` | Режим edit только у выбранной задачи |
| TC-13 | `todo-edit-ux.spec.ts` | Edit одной из нескольких новых задач |

## Требования

- Node.js v18+
- npm v9+

## Установка и запуск приложения

```bash
npm install
npm start
```

Приложение: [http://localhost:4200](http://localhost:4200)

## Запуск E2E-тестов

```bash
# Установить браузеры Playwright (первый раз)
npx playwright install

# Запустить все тесты (Chromium, Firefox, WebKit)
npm run test:e2e

# UI-режим
npm run test:e2e:ui

# HTML-отчёт
npm run test:e2e:report
```

`playwright.config.ts` поднимает dev-сервер автоматически (`webServer`). Если приложение уже запущено на порту 4200, сервер переиспользуется.

Запуск одного браузера:

```bash
npx playwright test --project=chromium
```

## Сложности при выполнении

1. **Mock API:** JSONPlaceholder не сохраняет данные — тест TC-09 проверяет это явно, а не как регрессию.
2. **Задержки API:** использованы `waitForResponse` и увеличенный `actionTimeout` (15 с) вместо фиксированных `waitForTimeout`.
3. **Параллельность:** тесты выполняются последовательно (`workers: 1`) из-за rate-limit внешнего API.
4. **PUT после POST:** JSONPlaceholder не сохраняет POST-записи — TC-04 редактирует предзагруженную задачу, а не только что созданную.