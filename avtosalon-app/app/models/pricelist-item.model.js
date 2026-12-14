module.exports = (sequelize, Sequelize) => {
  const PricelistItem = sequelize.define("pricelistItem", {
    pricelistId: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      references: { model: "pricelists", key: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    },
    carId: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      references: { model: "cars", key: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    },
    price: {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: false
    },
    leasing: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    credit: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, { underscored: true });

  return PricelistItem;
};
