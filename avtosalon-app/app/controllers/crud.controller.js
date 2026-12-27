const { Transaction } = require("sequelize");
const { readPagination } = require("./pagination");

function wrap(handler) {
  return (req, res) => {
    Promise.resolve(handler(req, res)).catch((err) => {
      const status = err.name === "SequelizeUniqueConstraintError" ? 409 : 400;
      res.status(status).json({ message: err.message });
    });
  };
}

function whereFrom(params, keys) {
  const where = {};
  for (const key of keys) where[key] = params[key];
  return where;
}

function createController(model, keys = ["id"]) {
  return {
    create: wrap(async (req, res) => {
      const record = await model.create(req.body);
      res.status(201).json(record);
    }),

    findAll: wrap(async (_req, res) => {
      res.json(await model.findAll({ order: keys.map((key) => [key, "ASC"]) }));
    }),

    findAllPaged: wrap(async (req, res) => {
      const [page, size] = readPagination(req.query);
      const offset = (page - 1) * size;
      if (!Number.isSafeInteger(offset)) throw new Error("Page offset is out of range");

      const { count, rows } = await model.sequelize.transaction(
        { isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ },
        (transaction) => model.findAndCountAll({
          order: keys.map((key) => [key, "ASC"]),
          offset,
          limit: size,
          transaction
        })
      );

      res.json({
        totalItems: count,
        totalPages: Math.ceil(count / size),
        currentPage: page,
        items: rows
      });
    }),

    findOne: wrap(async (req, res) => {
      const record = await model.findOne({ where: whereFrom(req.params, keys) });
      return record ? res.json(record) : res.status(404).json({ message: "Not found" });
    }),

    update: wrap(async (req, res) => {
      const values = { ...req.body };
      for (const key of keys) delete values[key];
      const [count, records] = await model.update(values, {
        where: whereFrom(req.params, keys),
        returning: true
      });
      return count ? res.json(records[0]) : res.status(404).json({ message: "Not found" });
    }),

    delete: wrap(async (req, res) => {
      const count = await model.destroy({ where: whereFrom(req.params, keys) });
      return count ? res.status(204).end() : res.status(404).json({ message: "Not found" });
    }),

    deleteAll: wrap(async (_req, res) => {
      res.json(await model.destroy({ where: {} }));
    })
  };
}

module.exports = { createController, wrap };
