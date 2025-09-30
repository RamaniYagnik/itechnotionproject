import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import userModel from "./userModel.js";

const orderModel = sequelize.define(
  "orderModel",
  {
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: userModel, key: "id", }, onDelete: "CASCADE",
    },
    items: { type: DataTypes.JSON, allowNull: false, },
    orderValue: { type: DataTypes.FLOAT, allowNull: false },
    shipping: { type: DataTypes.FLOAT, defaultValue: 0, },
    grandTotal: { type: DataTypes.FLOAT, allowNull: false, },
    status: { type: DataTypes.ENUM("Pending", "Paid", "Failed"), defaultValue: "Pending", },
    orderStatus: { type: DataTypes.ENUM("placed", "confirmed", "canceled"), defaultValue: "placed", },
    razorpayOrderId: { type: DataTypes.STRING, },
    razorpayPaymentId: { type: DataTypes.STRING, },
  },
  {
    tableName: "orders",
    timestamps: false,
  }
);

userModel.hasMany(orderModel, { foreignKey: "user_id" });
orderModel.belongsTo(userModel, { foreignKey: "user_id" });

export default orderModel;
