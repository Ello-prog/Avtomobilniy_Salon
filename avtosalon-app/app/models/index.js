const dbConfig = require("../config/db.config.js");

const Sequelize = require("sequelize");
const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  port: dbConfig.port,
  pool: {
    max: dbConfig.pool.max,
    min: dbConfig.pool.min,
    acquire: dbConfig.pool.acquire,
    idle: dbConfig.pool.idle
  }
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.category = require("./category.model.js")(sequelize, Sequelize);
db.car = require("./car.model.js")(sequelize, Sequelize);
db.client = require("./client.model.js")(sequelize, Sequelize);
db.pricelist = require("./pricelist.model.js")(sequelize, Sequelize);
db.sale = require("./sale.model.js")(sequelize, Sequelize);
db.pricelistItem = require("./pricelist-item.model.js")(sequelize, Sequelize);
db.saleItem = require("./sale-item.model.js")(sequelize, Sequelize);

db.category.hasMany(db.car, { foreignKey: "categoryId", onDelete: "RESTRICT" });
db.car.belongsTo(db.category, { foreignKey: "categoryId" });

db.client.hasMany(db.sale, { foreignKey: "clientId", onDelete: "RESTRICT" });
db.sale.belongsTo(db.client, { foreignKey: "clientId" });

db.pricelist.hasMany(db.sale, { foreignKey: "pricelistId", onDelete: "RESTRICT" });
db.sale.belongsTo(db.pricelist, { foreignKey: "pricelistId" });

db.pricelistItem.belongsTo(db.pricelist, { foreignKey: "pricelistId", constraints: false });
db.pricelist.hasMany(db.pricelistItem, { foreignKey: "pricelistId", constraints: false });
db.pricelistItem.belongsTo(db.car, { foreignKey: "carId", constraints: false });
db.car.hasMany(db.pricelistItem, { foreignKey: "carId", constraints: false });

db.saleItem.belongsTo(db.sale, { foreignKey: "saleId", constraints: false });
db.sale.hasMany(db.saleItem, { foreignKey: "saleId", constraints: false });
db.saleItem.belongsTo(db.car, { foreignKey: "carId", constraints: false });
db.car.hasMany(db.saleItem, { foreignKey: "carId", constraints: false });

module.exports = db;
