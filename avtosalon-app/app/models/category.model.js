module.exports = (sequelize, Sequelize) => {
  const Category = sequelize.define("category", {
    name: {
      type: Sequelize.STRING(50),
      allowNull: false,
      unique: true
    },
    description: {
      type: Sequelize.STRING(256)
    },
    parentId: {
      type: Sequelize.INTEGER
    }
  }, { underscored: true });

  return Category;
};
