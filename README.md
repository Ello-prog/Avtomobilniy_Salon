# Автомобильный салон

Учебный проект по дисциплине «База данных». Лабораторная работа № 9 продолжает проект ЛР № 8 и переносит полноатрибутную модель из ЛР № 7 в Sequelize.

**Автор** — Куртсеитов Али, И-2-25.

## Запуск

```sh
cp -n .env.sample .env
docker compose -p bd-lab-9 up --build -d
docker compose -p bd-lab-9 ps
docker compose -p bd-lab-9 logs app
curl http://localhost:6869/health
```

Используйте для ЛР № 9 отдельную пустую базу `avtosalon_lab9` и новый том Compose `bd-lab-9_db`. Если в рабочей папке уже есть настройки ЛР № 8, подготовьте для ЛР № 9 отдельную копию `.env.sample` и передайте её через `docker compose --env-file ПУТЬ -p bd-lab-9`. Старую базу можно продолжать запускать из копии проекта ЛР № 8.

С хоста клиент PostgreSQL подключается к `127.0.0.1:5435`. Имя базы, пользователь и пароль берутся из файла настроек. Контейнер приложения использует адрес `postgresdb:5432`. API сохраняет маршруты `/` и `/health`.

## ЛР № 10

Запустите проект из репозитория с отдельной базой и портами для ЛР № 10.

```sh
POSTGRESDB_DATABASE=avtosalon_lab10 POSTGRESDB_LOCAL_PORT=5436 NODE_LOCAL_PORT=6870 \
  docker compose -p bd-lab-10 up -d --build
curl http://127.0.0.1:6870/health
```

В pgAdmin подключитесь к `127.0.0.1:5436`, база `avtosalon_lab10`. Имя пользователя и пароль берутся из `.env` или из значений по умолчанию.

## Модель данных

- Каталог: `categories`, `cars`.
- Цены: `pricelists`, `pricelist_items`.
- Продажи: `clients`, `sales`, `sale_items`.

Модели зарегистрированы в `avtosalon-app/app/models/index.js`. В ЛР № 10 их ассоциации вынесены в `avtosalon-app/app/models/references.model.js`, который вызывается после регистрации моделей. Sequelize создаёт таблицы и внешние ключи. Для позиций прайс-листа и продаж определены составные первичные ключи. При старте применяются ограничения из `constraints.js`.

Код сохраняет имена полей JavaScript в camelCase, а Sequelize сопоставляет их с колонками PostgreSQL в snake_case.

## Просмотр таблиц

```sh
docker compose -p bd-lab-10 exec postgresdb sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

В `psql` выполните `\dt` для списка таблиц, `\d categories` для структуры категорий и `\d sale_items` для ключей позиций продажи.
