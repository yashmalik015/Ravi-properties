import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';

const run = async () => {
  const email = (process.env.SEED_ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.SEED_ADMIN_PASSWORD || '';
  const name = (process.env.SEED_ADMIN_NAME || 'Ravi Properties Admin').trim();
  const phone = (process.env.SEED_ADMIN_PHONE || '+91 78706 22222').trim();

  if (!email || !password) {
    throw new Error(
      'Both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be provided via environment variables.'
    );
  }
  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
  }

  await connectDB();

  let admin = await User.findOne({ email }).select('+password');
  if (!admin) {
    admin = await User.create({
      name,
      email,
      phone,
      password,
      role: 'admin',
      isActive: true,
      isVerified: true,
      city: 'Rohtak',
      state: 'Haryana',
    });
    console.log(`Initial admin account created: ${admin.email}`);
  } else {
    console.log(`Admin account already exists: ${admin.email} (no changes made).`);
  }

  const existingSettings = await WebsiteSettings.findOne();
  if (!existingSettings) {
    await WebsiteSettings.create({
      siteName: 'Ravi Properties',
      contact: {
        phone: '+91 78706 22222',
        whatsapp: '917870622222',
        address: 'Ladhot Road, Rohtak, Haryana, India',
        officeHours: 'Mon – Sat, 9:30 AM – 7:00 PM IST',
      },
    });
    console.log('Initial WebsiteSettings created with Ravi Properties Rohtak contact details.');
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error('Admin bootstrap failed:', err.message);
  process.exit(1);
});
