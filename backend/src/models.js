import mongoose from 'mongoose';
const { Schema, model } = mongoose;
export const Product = model('Product', new Schema({
  name: { type: String, required: true, unique: true },
  description: String, category: String, portionSize: String, image: String,
  price: { type: Number, required: true, min: 1 },
  isAvailable: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true }));
export const Order = model('Order', new Schema({
  orderId: { type: String, unique: true }, customerName: String, customerPhone: String,
  orderType: String, deliveryAddress: String, items: [{ name: String, price: Number, qty: Number }],
  subtotal: Number, deliveryCharges: Number, grandTotal: Number, specialInstructions: String
}, { timestamps: true }));
