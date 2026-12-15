const db = require("../models");
const { createController } = require("../controllers/crud.controller");
const crudRoutes = require("./crud.routes");

module.exports = (app) => {
  app.use("/api/categories", crudRoutes(createController(db.category)));
  app.use("/api/cars", crudRoutes(createController(db.car)));
  app.use("/api/clients", crudRoutes(createController(db.client)));
  app.use("/api/pricelists", crudRoutes(createController(db.pricelist)));
  app.use("/api/sales", crudRoutes(createController(db.sale)));
  app.use("/api/pricelist-items", crudRoutes(
    createController(db.pricelistItem, ["pricelistId", "carId"]),
    ["pricelistId", "carId"]
  ));
  app.use("/api/sale-items", crudRoutes(
    createController(db.saleItem, ["saleId", "carId"]),
    ["saleId", "carId"]
  ));
};
