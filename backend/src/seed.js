import fs from 'node:fs';
import mongoose from 'mongoose';
import { Product } from './models.js';
await mongoose.connect(process.env.MONGODB_URI);
const items = JSON.parse(fs.readFileSync(new URL('../menu.json', import.meta.url)));
for (const p of items) await Product.findOneAndUpdate({ name: p.name }, p, { upsert: true, runValidators: true });
console.log(`Saved ${items.length} dishes`);
await mongoose.disconnect();
