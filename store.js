import mongoose from 'mongoose';
import { maskAmount, formatName } from './helpers.js';

// connect to mongodb
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('mongodb connected'))
  .catch(err => console.error('mongodb connection error:', err.message));

// donation schema
const donationSchema = new mongoose.Schema({
  _id:          String,  // transaction ref number (prevents duplicates)
  name:         String,
  amount:       Number,  // real amount saved for records
  maskedAmount: String,  // masked amount for frontend
  date:         String,
  timestamp:    { type: Date, default: Date.now }
});

const Donation = mongoose.model('Donation', donationSchema);

// save a donation, return existing if duplicate
export async function recordDonation(name, amount, txnId = null) {
  const id = txnId ? String(txnId).trim() : `m_${Date.now()}`;

  const existing = await Donation.findById(id);
  if (existing) return existing;

  const date = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  return await Donation.create({
    _id: id,
    name: formatName(name),
    amount: Number(amount),
    maskedAmount: maskAmount(amount),
    date
  });
}

// return public list without real amounts
export async function getPublicDonations() {
  return await Donation.find({}, 'name maskedAmount date')
    .sort({ timestamp: -1 })
    .limit(50);
}
