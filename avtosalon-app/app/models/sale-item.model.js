module.exports = (sequelize, Sequelize) => {
  const SaleItem = sequelize.define("saleItem", {
    saleId: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      references: { model: "sales", key: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    },
    carId: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      references: { model: "cars", key: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    }
  }, { underscored: true });

  return SaleItem;
};
