module.exports = (sequelize, Sequelize) => {
  const Sale = sequelize.define("sale", {
    saleDate: {
      type: Sequelize.DATEONLY,
      allowNull: false
    },
    payDeadline: {
      type: Sequelize.DATEONLY,
      allowNull: false
    },
    payDate: {
      type: Sequelize.DATEONLY
    },
    issueDate: {
      type: Sequelize.DATEONLY
    },
    cancelled: {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, { underscored: true });

  return Sale;
};
