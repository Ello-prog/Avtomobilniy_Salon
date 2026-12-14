module.exports = (sequelize, Sequelize) => {
  const Car = sequelize.define("car", {
    vin: {
      type: Sequelize.CHAR(17),
      allowNull: false,
      unique: true
    },
    carYear: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    trimLevel: {
      type: Sequelize.STRING(50),
      allowNull: false
    },
    interior: {
      type: Sequelize.STRING(50)
    },
    color: {
      type: Sequelize.STRING(50),
      allowNull: false
    },
    engine: {
      type: Sequelize.STRING(50),
      allowNull: false
    },
    gearbox: {
      type: Sequelize.STRING(50),
      allowNull: false
    },
    power: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    description: {
      type: Sequelize.STRING(256)
    }
  }, { underscored: true });

  return Car;
};
