const db = require("../models");
const { createController } = require("../controllers/crud.controller");
const crudRoutes = require("./crud.routes");
const queries = require("../controllers/queries.controller");

module.exports = (app) => {
  const categories = crudRoutes(createController(db.category));
  categories.get("/:id/cars", queries.getCarsByCategory);

  const cars = crudRoutes(createController(db.car));
  cars.get("/:id/categoryname", queries.getCategoryName);
  cars.get("/:id/category", queries.getCategory);
  cars.get("/:id/price", queries.getPrice);

  const clients = crudRoutes(createController(db.client));
  clients.get("/:id/sales", queries.getClientSales);

  const pricelists = crudRoutes(createController(db.pricelist));
  pricelists.get("/:id/cars", queries.getPricelistCars);

  const sales = crudRoutes(createController(db.sale));
  sales.get("/:id/items", queries.getSaleItems);

  app.use("/api/categories", categories);
  app.use("/api/cars", cars);
  app.use("/api/clients", clients);
  app.use("/api/pricelists", pricelists);
  app.use("/api/sales", sales);
  app.use("/api/pricelist-items", crudRoutes(
    createController(db.pricelistItem, ["pricelistId", "carId"]),
    ["pricelistId", "carId"]
  ));
  app.use("/api/sale-items", crudRoutes(
    createController(db.saleItem, ["saleId", "carId"]),
    ["saleId", "carId"]
  ));
};
