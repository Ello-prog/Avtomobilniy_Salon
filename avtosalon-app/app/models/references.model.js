function link(parent, child, foreignKey, onDelete = "RESTRICT", constraints = true) {
  parent.hasMany(child, { foreignKey, onDelete, constraints });
  child.belongsTo(parent, { foreignKey, onDelete, constraints });
}

module.exports = (db) => {
  db.category.hasMany(db.category, {
    as: "children",
    foreignKey: "parentId",
    onDelete: "CASCADE"
  });
  db.category.belongsTo(db.category, {
    as: "parent",
    foreignKey: "parentId",
    onDelete: "CASCADE"
  });

  link(db.category, db.car, "categoryId", "RESTRICT");
  link(db.client, db.sale, "clientId", "RESTRICT");
  link(db.pricelist, db.sale, "pricelistId", "RESTRICT");

  link(db.pricelist, db.pricelistItem, "pricelistId", "CASCADE", false);
  link(db.car, db.pricelistItem, "carId", "RESTRICT", false);
  link(db.sale, db.saleItem, "saleId", "CASCADE", false);
  link(db.car, db.saleItem, "carId", "RESTRICT", false);
};
