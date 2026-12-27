# Автомобильный салон

Учебный проект по дисциплине «База данных». Автор — Куртсеитов Али, И-2-25.

В ЛР № 11 к автомобильному салону добавлено HTTP API. Предметная область взята из ЛР № 6, схема из ЛР № 7, окружение Docker Compose из ЛР № 8, модели Sequelize из ЛР № 9, ассоциации в `references.model.js` из ЛР № 10. Модель `Category` соответствует иерархии категорий автомобилей из методички ЛР № 11.

В ЛР № 12 добавлены маршруты с прямыми запросами к PostgreSQL. `define.underscored` сохраняет имена столбцов в snake_case. `sequelize.query` получает значения через именованные `replacements`, а `model` и `mapToModel: true` сопоставляют поля результата с моделью Sequelize.

## Запуск

```sh
docker compose -p avtosalon-project up -d --build --wait
docker compose -p avtosalon-project ps
docker compose -p avtosalon-project logs app
curl -fsS http://127.0.0.1:6868/health
```

По умолчанию используются API `http://127.0.0.1:6868`, PostgreSQL `127.0.0.1:5433`, база `avtosalon_labs`. Порт Node.js в контейнере — `8080`. Для своих настроек скопируйте `.env.sample` в `.env`.

Если PostgreSQL уже работает в группе `avtosalon-project` со старым томом, создайте новую учебную базу внутри существующего контейнера и пересоберите приложение:

```bash
docker compose exec -T postgresdb psql -U postgres -d postgres -v ON_ERROR_STOP=1 <<'SQL'
SELECT 'CREATE DATABASE avtosalon_labs'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'avtosalon_labs')\gexec
SQL
docker compose up -d --no-deps --build --wait app
```

## ЛР № 13. Swagger и постраничная выдача

- [Swagger UI](http://127.0.0.1:6868/api-docs/) открывает документацию и позволяет отправлять запросы.
- [OpenAPI 3.0.0](http://127.0.0.1:6868/openapi.json) содержит машиночитаемую спецификацию.
- `GET /api/cars/paged?page=2&size=5` возвращает поля `totalItems`, `totalPages`, `currentPage` и массив `items`, отсортированный по `id`.
- По умолчанию используются `page=1` и `size=10`. Размер страницы от 1 до 100. При неверных параметрах API возвращает `400`. Страница за пределами каталога содержит пустой массив.

```sh
docker compose exec -T app npm run demo
docker compose exec -T app npm test
curl -fsS 'http://127.0.0.1:6868/api/cars/paged?page=2&size=5'
```

Команда `npm run demo` загружает шесть учебных автомобилей, категорию и одну цену. При повторном запуске автомобили ищутся по VIN.

## Маршруты

`GET`, `POST` и `DELETE` принимают путь коллекции под `/api`. `GET`, `PUT` и `DELETE` для записи принимают параметры ключа. Поля JSON записываются в camelCase, как в моделях Sequelize.

- Каталог: `/categories`, `/cars`.
- Цены: `/pricelists`, `/pricelist-items`.
- Продажи: `/clients`, `/sales`, `/sale-items`.

Обычный ключ — `/:id`. Для `/pricelist-items` используется `/:pricelistId/:carId`, для `/sale-items` — `/:saleId/:carId`.

`POST` возвращает созданную запись и `201`. `PUT` обновляет переданные поля и возвращает запись с `200`. Удаление одной записи возвращает `204`, удаление всех записей коллекции — `200` и число удалённых строк в теле ответа. Внешние ключи PostgreSQL ограничивают удаление связанных записей. У категорий действует каскадное удаление дочерних строк, заданное связью в ЛР № 10.

## Запросы ЛР № 12

Все пути перечислены с общим префиксом `/api`. Метод — `GET`.

- `/cars/:id/categoryname` — имя категории автомобиля в поле `name`.
- `/cars/:id/category` — полная запись категории.
- `/cars/:id/price?date=2026-12-31` — цена автомобиля на указанную дату. Формат даты — `YYYY-MM-DD`.
- `/categories/:id/cars` — автомобили выбранной категории.
- `/sales/:id/items` — позиции указанной продажи.
- `/clients/:id/sales?cancelled=false` — продажи клиента с фильтром по признаку аннулирования.
- `/pricelists/:id/cars` — автомобили прайс-листа.

Запросы к одной записи возвращают `404` при её отсутствии. Запросы к спискам возвращают пустой массив, если совпадений нет. Некорректные параметры дают `400`. Поля моделей в JSON используют camelCase.

## Проверка

Коллекция Postman для ЛР № 12 содержит адреса и идентификаторы прежнего стенда. Для запуска на общем стенде подставьте порт `6868` и идентификаторы текущей базы. В первом разделе коллекция обращается к CRUD API. Во втором проверяет ответы нестандартных маршрутов.

В pgAdmin подключитесь к `127.0.0.1:5433`, выберите базу `avtosalon_labs` и откройте Query Tool. Пользователь и пароль берутся из параметров Compose или локального `.env`.

```
SELECT car.id AS car_id, car.vin, car.category_id,
       c.name AS category_name, c.parent_id
FROM public.cars AS car
JOIN public.categories AS c ON c.id = car.category_id
ORDER BY car.id;
```
