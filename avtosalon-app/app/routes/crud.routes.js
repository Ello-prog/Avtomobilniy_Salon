const express = require("express");

module.exports = (controller, keys = ["id"]) => {
  const router = express.Router();
  const item = "/" + keys.map((key) => ":" + key).join("/");

  router.post("/", controller.create);
  router.get("/", controller.findAll);
  router.delete("/", controller.deleteAll);
  router.get(item, controller.findOne);
  router.put(item, controller.update);
  router.delete(item, controller.delete);
  return router;
};
