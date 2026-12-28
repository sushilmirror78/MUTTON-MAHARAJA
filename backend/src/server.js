import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { Product, Order } from './models.js';

const app = express();
app.use(helmet(), cors({ origin: process.env.CLIENT_URL }), express.json({ limit: '20kb' }));

let mongoConnection;
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured');
  if (!mongoConnection) {
    mongoConnection = mongoose.connect(process.env.MONGODB_URI).catch(error => {
      mongoConnection = null;
      throw error;
    });
  }
  await mongoConnection;
}

app.get('/', (req, res) => res.json({ status: 'ok', service: 'mutton-maharaja-api' }));
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'mutton-maharaja-api' }));
app.use('/api/v1', async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    res.status(503).json({ message: 'Database is not configured or could not be reached.' });
  }
});

app.get('/api/v1/products', async (req, res) =>
  res.json(await Product.find().sort('sortOrder name').lean()));

const schema = z.object({
  customerName: z.string().trim().min(2).max(60),
  customerPhone: z.string().regex(/^[6-9]\d{9}$/),
  orderType: z.enum(['Delivery', 'Pickup']),
  deliveryAddress: z.string().trim().max(300).default(''),
  landmark: z.string().trim().max(100).default(''),
  specialInstructions: z.string().trim().max(300).default(''),
  items: z.array(z.object({ id: z.string().regex(/^[a-f\d]{24}$/), qty: z.number().int().min(1).max(50) })).min(1).max(40)
}).refine(o => o.orderType === 'Pickup' || o.deliveryAddress.length >= 10);

app.post('/api/v1/orders', rateLimit({ windowMs: 600000, limit: 10 }), async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Check your name, 10-digit mobile number and full address.' });
  const o = parsed.data;
  const found = await Product.find({ _id: { $in: o.items.map(i => i.id) }, isAvailable: true });
  const items = o.items.flatMap(i => {
    const p = found.find(f => f.id === i.id);
    return p ? [{ name: p.name, price: p.price, qty: i.qty }] : [];
  });
  if (items.length !== o.items.length) return res.status(409).json({ message: 'A dish is no longer available. Refresh the page and check your cart.' });

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const set = process.env.DELIVERY_CHARGE;
  const delivery = o.orderType === 'Pickup' ? 0 : set ? Number(set) : null;
  const orderId = `MM-${Date.now().toString(36)}-${randomBytes(2).toString('hex')}`.toUpperCase();
  const address = o.orderType === 'Delivery' ? [o.deliveryAddress, o.landmark].filter(Boolean).join(', Landmark: ') : '';
  const grandTotal = subtotal + (delivery ?? 0);
  await Order.create({ ...o, orderId, items, subtotal, deliveryCharges: delivery, grandTotal, deliveryAddress: address });

  const message = [
    'NEW ORDER - MUTTON MAHARAJA', `Order ID: ${orderId}`,
    `Customer Name: ${o.customerName}`, `Customer Phone: ${o.customerPhone}`,
    `Order Type: ${o.orderType}`, address && `Delivery Address: ${address}`,
    '', 'ORDER ITEMS:',
    ...items.map((i, n) => `${n + 1}. ${i.name} x ${i.qty} = ₹${i.price * i.qty}`),
    '', `Subtotal: ₹${subtotal}`,
    `Delivery Charges: ${delivery === null ? 'To be confirmed' : `₹${delivery}`}`,
    `Grand Total: ₹${grandTotal}${delivery === null ? ' + delivery' : ''}`,
    o.specialInstructions && `Special Instructions: ${o.specialInstructions}`
  ].filter(l => l !== false && l !== undefined && l !== null).join('\n');
  res.status(201).json({ message, total: grandTotal, deliveryPending: delivery === null });
});

app.use((err, req, res, next) => { console.error(err); res.status(500).json({ message: 'Something went wrong. Please try again or message us on WhatsApp.' }); });
if (process.env.VERCEL !== '1') app.listen(process.env.PORT || 5000);
export default app;
