const { createController } = require("../controllers/crud.controller");
const crudRoutes = require("./crud.routes");
const resources = require("./resources");

module.exports = (app) => {
  for (const { path, model, paged, queries = [] } of resources) {
    const keys = model.primaryKeyAttributes;
    const router = crudRoutes(createController(model, keys), keys, { paged });

    for (const query of queries) {
      router.get(query.path, query.handler);
    }

    app.use(`/api/${path}`, router);
  }
};
