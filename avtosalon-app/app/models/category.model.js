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

  Category.belongsTo(Category, {
    as: "parent",
    foreignKey: "parentId",
    onDelete: "CASCADE"
  });
  Category.hasMany(Category, { as: "children", foreignKey: "parentId" });

  return Category;
};
