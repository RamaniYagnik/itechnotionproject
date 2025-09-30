import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import userModel from "./userModel.js";
import productModel from "./productModel.js";

const cartModel = sequelize.define(
  "cartModel",
  {
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: userModel, key: "id" },
      onDelete: "CASCADE",
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: productModel, key: "id" },
      onDelete: "CASCADE",
    },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    tableName: "cart-items",
    timestamps: false,
  }
);

// 🔗 Associations
userModel.hasMany(cartModel, { foreignKey: "user_id" });
cartModel.belongsTo(userModel, { foreignKey: "user_id" });

productModel.hasMany(cartModel, { foreignKey: "product_id" });
cartModel.belongsTo(productModel, { foreignKey: "product_id" });

export default cartModel;
