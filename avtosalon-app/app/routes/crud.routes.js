const express = require("express");

module.exports = (controller, keys = ["id"], { paged = false } = {}) => {
  const router = express.Router();
  const item = "/" + keys.map((key) => ":" + key).join("/");

  router.post("/", controller.create);
  router.get("/", controller.findAll);
  router.delete("/", controller.deleteAll);
  if (paged) router.get("/paged", controller.findAllPaged);
  router.get(item, controller.findOne);
  router.put(item, controller.update);
  router.delete(item, controller.delete);
  return router;
};
