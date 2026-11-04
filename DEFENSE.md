# OnlineCourses — руководство к защите

## 1. Архитектура
- Frontend: Angular 22.
- Backend: ASP.NET Core Web API (.NET 10).
- Database: SQLite.
- ORM: Entity Framework Core.

## 2. Основные возможности
- Просмотр каталога курсов.
- Поиск, фильтрация и сортировка.
- Пагинация.
- Просмотр подробностей курса.
- Регистрация и вход через JWT.
- Создание, редактирование и удаление курсов.
- Проверка прав владельца.
- Загрузка обложек JPG, PNG и WebP до 5 МБ.
- Валидация данных.

## 3. Технологии
Backend:
- Minimal API
- DTO
- Entity Framework Core
- FluentValidation
- JWT Authentication

Frontend:
- Angular Standalone Components
- Signals
- httpResource
- Reactive Forms
- HttpClient
- HTTP Interceptor
- Route Guard

## 4. Запуск проекта

Backend:
cd server
dotnet run

Frontend в отдельном терминале:
cd web
npm install
ng serve

Frontend: http://localhost:4200
Backend: http://localhost:5093
Swagger: http://localhost:5093/swagger

## 5. План защиты — 10 минут
1. Представление проекта и его назначения — 1 минута.
2. Архитектура и используемые технологии — 1 минута.
3. Каталог, поиск и фильтрация — 2 минуты.
4. Подробности курса — 1 минута.
5. Регистрация и авторизация — 1 минута.
6. Создание и редактирование курса — 1 минута.
7. Проверка владельца и загрузка обложки — 1 минута.
8. Валидация и ответы на вопросы — 2 минуты.

## 6. Проверенные возможности
- Angular production build.
- Получение каталога через API.
- Поиск курсов через API.
- Фильтрация и сортировка через API.
- Страница 404.
- Создание курса и проверка владельца.
