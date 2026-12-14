module.exports = (sequelize, Sequelize) => {
  const Pricelist = sequelize.define("pricelist", {
    plDate: {
      type: Sequelize.DATEONLY,
      allowNull: false,
      unique: true
    },
    approvedBy: {
      type: Sequelize.STRING(50),
      allowNull: false
    },
    description: {
      type: Sequelize.STRING(256)
    }
  }, { underscored: true });

  return Pricelist;
};
