const db = require("../models");
const queries = require("../controllers/queries.controller");

module.exports = [
  {
    path: "categories", tag: "Категории", model: db.category,
    queries: [
      { path: "/:id/cars", handler: queries.getCarsByCategory, summary: "Автомобили категории", result: "Car", list: true }
    ]
  },
  {
    path: "cars", tag: "Автомобили", model: db.car, paged: true,
    queries: [
      { path: "/:id/categoryname", handler: queries.getCategoryName, summary: "Название категории автомобиля", result: "CategoryName" },
      { path: "/:id/category", handler: queries.getCategory, summary: "Категория автомобиля", result: "Category" },
      {
        path: "/:id/price", handler: queries.getPrice, summary: "Последняя цена автомобиля на указанную дату", result: "PricelistItem",
        parameters: [{ name: "date", in: "query", required: true, schema: { type: "string", format: "date" }, example: "2026-12-31" }]
      }
    ]
  },
  {
    path: "clients", tag: "Клиенты", model: db.client,
    queries: [
      {
        path: "/:id/sales", handler: queries.getClientSales, summary: "Продажи клиента", result: "Sale", list: true,
        parameters: [{ name: "cancelled", in: "query", description: "Фильтр по признаку аннулирования", schema: { type: "boolean" } }]
      }
    ]
  },
  {
    path: "pricelists", tag: "Прайс-листы", model: db.pricelist,
    queries: [
      { path: "/:id/cars", handler: queries.getPricelistCars, summary: "Позиции прайс-листа", result: "PricelistItem", list: true }
    ]
  },
  {
    path: "sales", tag: "Продажи", model: db.sale,
    queries: [
      { path: "/:id/items", handler: queries.getSaleItems, summary: "Позиции продажи", result: "SaleItem", list: true }
    ]
  },
  { path: "pricelist-items", tag: "Позиции прайс-листов", model: db.pricelistItem },
  { path: "sale-items", tag: "Позиции продаж", model: db.saleItem }
];
