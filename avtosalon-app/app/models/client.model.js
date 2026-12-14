module.exports = (sequelize, Sequelize) => {
  const Client = sequelize.define("client", {
    fullName: {
      type: Sequelize.STRING(50),
      allowNull: false
    },
    passport: {
      type: Sequelize.STRING(40),
      allowNull: false,
      unique: true
    },
    phone: {
      type: Sequelize.STRING(20),
      allowNull: false
    },
    address: {
      type: Sequelize.STRING(256)
    }
  }, { underscored: true });

  return Client;
};
