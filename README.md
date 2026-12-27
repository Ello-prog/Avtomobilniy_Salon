# Автомобильный салон

Учебное REST API по дисциплине «База данных». Приложение хранит каталог автомобилей, прайс-листы и продажи. Сервер работает на Node.js и Express, модели Sequelize используют PostgreSQL. Лабораторные работы № 13 и № 14 запускаются в одном проекте Docker Compose `avtosalon-project`.

Автор: Куртсеитов Али, группа И-2-25.

## Схема базы данных

| Раздел | Таблицы | Назначение |
| --- | --- | --- |
| Каталог | `categories`, `cars` | Иерархия категорий и автомобили, идентифицируемые по VIN |
| Цены | `pricelists`, `pricelist_items` | Прайс-листы по датам и цены автомобилей |
| Продажи | `clients`, `sales`, `sale_items` | Клиенты, продажи и автомобили в каждой продаже |

![Схема первичных и внешних ключей PostgreSQL](docs/schema-keys.svg)

[Открыть схему со всеми полями и типами](docs/schema-full.svg).

Категория может ссылаться на родительскую категорию через `parent_id`. В таблице `pricelist_items` пара `(pricelist_id, car_id)` образует первичный ключ. В таблице `sale_items` первичный ключ — пара `(sale_id, car_id)`. Продажа ссылается на клиента и прайс-лист через `client_id` и `pricelist_id`.

## Установка и запуск

Требуются Git, Docker Desktop или Docker Engine с Docker Compose.

```bash
git clone -b lab14 https://github.com/Ello-prog/Avtomobilniy_Salon.git
cd Avtomobilniy_Salon
docker compose up -d --build --wait
docker compose ps
curl -fsS http://127.0.0.1:6868/health
```

Ответ проверки запуска — `{"status":"ok"}`. Compose запускает сервисы `app` и `postgresdb` в группе `avtosalon-project`. API доступен на `127.0.0.1:6868`, PostgreSQL — на `127.0.0.1:5433`. Учебная база называется `avtosalon_labs`. Параметры находятся в `.env`, значения для нового окружения приведены в `.env.sample`.

Если группа `avtosalon-project` уже запущена со старым томом, создайте учебную базу внутри существующего PostgreSQL и пересоберите сервис приложения. Команды сохраняют прежние базы и том.

```bash
docker compose exec -T postgresdb psql -U postgres -d postgres -v ON_ERROR_STOP=1 <<'SQL'
SELECT 'CREATE DATABASE avtosalon_labs'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'avtosalon_labs')\gexec
SQL
docker compose up -d --no-deps --build --wait app
```

Остановить все сервисы проекта можно командой `docker compose stop`.

## Учебные данные

```bash
docker compose exec -T app npm run demo
```

Скрипт загружает шесть автомобилей с учебными VIN, категорию, прайс-лист и одну цену. При повторном запуске он находит существующие автомобили по VIN. На чистой базе после загрузки будет шесть машин. В базе, где уже выполнялась ЛР № 13, сохраняются автомобили, добавленные через Swagger UI.

## Запросы к API

```bash
curl -fsS http://127.0.0.1:6868/api/cars
curl -fsS 'http://127.0.0.1:6868/api/cars/paged?page=2&size=5'
curl -fsS http://127.0.0.1:6868/api/cars/1/category
curl -fsS 'http://127.0.0.1:6868/api/cars/1/price?date=2026-12-31'
```

Примеры с `id=1` рассчитаны на свежую базу после загрузки учебных данных. Для существующей базы возьмите идентификатор из ответа `GET /api/cars` или вывода `npm run demo`. Пагинация возвращает `totalItems`, `totalPages`, `currentPage` и отсортированный по `id` массив `items`. При размере страницы 5 в чистой базе на второй странице будет один автомобиль.

```bash
curl -i -X POST http://127.0.0.1:6868/api/categories \
  -H 'Content-Type: application/json' \
  -d '{"name":"Электромобили"}'
```

Первый запрос создаёт категорию и возвращает `201`. Повторный запрос с тем же названием возвращает `409`. Несуществующий идентификатор даёт `404` при запросе отдельной записи.

## Документация API

- [Swagger UI](http://127.0.0.1:6868/api-docs/) для просмотра и выполнения запросов.
- [OpenAPI 3.0.0](http://127.0.0.1:6868/openapi.json) для импорта в другие инструменты.
- [Коллекция Postman ЛР № 11](postman/ЛР11.postman_collection.json) и [коллекция Postman ЛР № 12](postman/ЛР12.postman_collection.json). Они содержат адреса и идентификаторы прежних стендов. При использовании на общем стенде подставьте порт `6868` и идентификаторы текущей базы.

## Проверка и изменения

```bash
docker compose exec -T app npm test
```

Тесты проверяют формат OpenAPI, совпадение описанных операций с маршрутами и параметры пагинации. При изменении моделей или маршрутов обновите документацию и повторите тесты.

## Автор и зависимости

Куртсеитов Али, И-2-25. [Профиль автора на GitHub](https://github.com/Ello-prog).

[Express](https://expressjs.com/), [Sequelize v6](https://sequelize.org/docs/v6/), [PostgreSQL](https://www.postgresql.org/), [Swagger UI Express](https://www.npmjs.com/package/swagger-ui-express). В `avtosalon-app/package.json` для приложения указана лицензия ISC.
