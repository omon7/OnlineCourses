# OnlineCourses

Веб-платформа для просмотра и управления онлайн-курсами. Проект состоит из REST API на ASP.NET Core и клиентского приложения на Angular. Данные хранятся в SQLite.

## Технологии

### Backend
- .NET 10 / ASP.NET Core Minimal API
- Entity Framework Core и SQLite
- FluentValidation
- JWT Bearer-аутентификация
- ASP.NET Core Identity `PasswordHasher` для хеширования паролей
- Swagger UI / OpenAPI

### Frontend
- Angular 22
- TypeScript
- Angular Router
- HttpClient и `httpResource`
- Signals, standalone components, `input()` и `output()`

## Возможности

- Просмотр каталога курсов и страницы отдельного курса.
- Поиск по названию курса и направлению.
- Фильтрация по направлению, уровню и бесплатным курсам.
- Сортировка по цене и количеству часов.
- Постраничная загрузка списка курсов.
- Регистрация, вход и получение данных текущего пользователя.
- Создание курса авторизованным пользователем.
- Редактирование и удаление только собственных курсов.
- Загрузка обложки собственного курса: JPG, PNG или WebP, не более 5 МБ.
- Проверка данных на Backend с помощью FluentValidation.

## Структура проекта

```text
OnlineCourses/
├── server/
│   ├── Auth/
│   ├── Data/
│   ├── DTOs/
│   ├── Endpoints/
│   ├── Migrations/
│   ├── Models/
│   ├── Validators/
│   ├── Properties/
│   ├── Program.cs
│   └── OnlineCourses.Api.csproj
├── web/
│   ├── public/
│   ├── src/app/
│   │   ├── components/
│   │   ├── guards/
│   │   ├── models/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── angular.json
├── .gitignore
├── README.md
└── OnlineCourses.http
```

## Требования для запуска

- .NET 10 SDK
- Node.js (проект разрабатывался на Node.js 22)
- npm
- Angular CLI доступен через локальный `npx`
- Для работы с миграциями — инструмент `dotnet-ef`

Проверьте версии:

```powershell
dotnet --version
node --version
npm --version
```

## Настройка Backend

Откройте PowerShell в корневой папке проекта и выполните:

```powershell
cd server
dotnet restore
```

### Настройка JWT через User Secrets

Backend ожидает настройки `Jwt:Key`, `Jwt:Issuer` и `Jwt:Audience` из конфигурации. Не записывайте секретный ключ в `appsettings.json`, исходный код или Git.

Если User Secrets ещё не инициализированы для проекта, выполните:

```powershell
dotnet user-secrets init
```

Сгенерируйте Base64-ключ длиной 32 случайных байта и сохраните его в User Secrets:

```powershell
$jwtKey = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
dotnet user-secrets set "Jwt:Key" $jwtKey
dotnet user-secrets set "Jwt:Issuer" "OnlineCourses"
dotnet user-secrets set "Jwt:Audience" "OnlineCoursesClient"
```

Если `dotnet user-secrets init` сообщает, что User Secrets уже настроены, повторно инициализировать их не нужно. Команды `set` можно выполнить отдельно.

### Подготовка базы данных

В проекте используются EF Core migrations. Если команда `dotnet ef` не найдена, установите инструмент:

```powershell
dotnet tool install --global dotnet-ef
```

Затем из папки `server` выполните:

```powershell
dotnet ef database update
```

SQLite-файл `onlinecourses.db` создаётся локально и намеренно исключён из Git. Начальные данные добавляются миграциями проекта.

### Запуск Backend

Из папки `server`:

```powershell
dotnet run
```

Адрес API:

- `http://localhost:5093`
- Swagger UI: `http://localhost:5093/swagger`

Порт `5093` задан в `server/Properties/launchSettings.json` для профиля HTTP.

## Настройка и запуск Frontend

Откройте **второй** терминал PowerShell из корня проекта:

```powershell
cd web
npm install
npx ng serve
```

Откройте в браузере:

```text
http://localhost:4200
```

Frontend обращается к Backend по адресу `http://localhost:5093`. Backend настроен разрешать CORS для `http://localhost:4200`.

Для production-сборки из папки `web`:

```powershell
npx ng build
```

## Проверка API

В корне проекта находится `OnlineCourses.http` с примерами запросов для расширения REST Client в Visual Studio Code. В файле есть примеры каталога, регистрации, входа, текущего пользователя, CRUD курсов и загрузки обложки.

Для защищённых запросов после входа скопируйте значение `accessToken` из ответа `/api/auth/login` и вставьте его в переменную `@token` в `OnlineCourses.http`.

## Основные правила валидации

- Название курса обязательно, максимум 150 символов.
- Количество уроков должно быть больше нуля.
- Количество часов должно быть больше нуля и не меньше половины количества уроков.
- Цена не может быть отрицательной.
- Уровень курса: `Junior`, `Middle` или `Senior`.
- Направление должно существовать.
- Email при регистрации должен быть корректным; имя пользователя — от 2 до 100 символов; пароль — от 8 до 128 символов.

## Безопасность и файлы

- Пароли сохраняются в виде хеша, а не открытым текстом.
- JWT-параметры задаются через .NET User Secrets в Development.
- Создание, изменение, удаление курсов и загрузка обложки требуют авторизации.
- Изменять и удалять курс, а также загружать для него обложку может только его автор.
- Для обложек разрешены JPG, PNG и WebP размером до 5 МБ; сервер также проверяет сигнатуру изображения.
- Локальная SQLite-база, артефакты сборки, Node modules и загруженные файлы исключены из Git через `.gitignore`.

## Демонстрационный аккаунт

Создайте отдельный демонстрационный аккаунт через форму регистрации приложения или запрос `Register` в `OnlineCourses.http`. Используйте тестовый адрес и пароль, не применяемые в других сервисах. Не записывайте личный пароль или JWT-токен в репозиторий.
