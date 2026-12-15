const { QueryTypes } = require("sequelize");
const db = require("../models");
const { wrap } = require("./crud.controller");

function integer(value, name) {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) {
    const error = new Error(`${name} must be a positive integer`);
    error.status = 400;
    throw error;
  }
  return number;
}

async function select(sql, replacements, model) {
  const options = { type: QueryTypes.SELECT, replacements };
  if (model) {
    options.model = model;
    options.mapToModel = true;
  }
  return db.sequelize.query(sql, options);
}

function sendOne(res, rows) {
  return rows.length ? res.json(rows[0]) : res.status(404).json({ message: "Not found" });
}

exports.getCategoryName = wrap(async (req, res) => {
  const id = integer(req.params.id, "id");
  return sendOne(res, await select(`
    SELECT c.name
    FROM categories AS c
    JOIN cars AS car ON car.category_id = c.id
    WHERE car.id = :id
  `, { id }));
});

exports.getCategory = wrap(async (req, res) => {
  const id = integer(req.params.id, "id");
  return sendOne(res, await select(`
    SELECT c.*
    FROM categories AS c
    JOIN cars AS car ON car.category_id = c.id
    WHERE car.id = :id
  `, { id }, db.category));
});

exports.getPrice = wrap(async (req, res) => {
  const id = integer(req.params.id, "id");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.query.date || "")) {
    return res.status(400).json({ message: "date must be YYYY-MM-DD" });
  }
  return sendOne(res, await select(`
    SELECT pi.*
    FROM pricelist_items AS pi
    JOIN pricelists AS pl ON pl.id = pi.pricelist_id
    WHERE pi.car_id = :id AND pl.pl_date <= :date
    ORDER BY pl.pl_date DESC
    LIMIT 1
  `, { id, date: req.query.date }, db.pricelistItem));
});

exports.getCarsByCategory = wrap(async (req, res) => {
  const id = integer(req.params.id, "id");
  res.json(await select(`
    SELECT car.*
    FROM cars AS car
    WHERE car.category_id = :id
    ORDER BY car.id
  `, { id }, db.car));
});

exports.getSaleItems = wrap(async (req, res) => {
  const id = integer(req.params.id, "id");
  res.json(await select(`
    SELECT si.*
    FROM sale_items AS si
    WHERE si.sale_id = :id
    ORDER BY si.car_id
  `, { id }, db.saleItem));
});

exports.getClientSales = wrap(async (req, res) => {
  const id = integer(req.params.id, "id");
  const cancelled = req.query.cancelled === undefined ? null : req.query.cancelled === "true";
  const replacements = { id };
  let filter = "";
  if (cancelled !== null) {
    filter = "AND s.cancelled = :cancelled";
    replacements.cancelled = cancelled;
  }
  res.json(await select(`
    SELECT s.*
    FROM sales AS s
    WHERE s.client_id = :id
      ${filter}
    ORDER BY s.id
  `, replacements, db.sale));
});

exports.getPricelistCars = wrap(async (req, res) => {
  const id = integer(req.params.id, "id");
  res.json(await select(`
    SELECT pi.*
    FROM pricelist_items AS pi
    WHERE pi.pricelist_id = :id
    ORDER BY pi.car_id
  `, { id }, db.pricelistItem));
});
