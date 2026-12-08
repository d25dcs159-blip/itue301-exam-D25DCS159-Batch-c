require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const INITIAL_DOCTORS = [
  {
    name: 'Dr. Aarav Patel',
    specialization: 'General Physician',
    consultationFee: 500,
    phone: '9876543210',
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Shah',
    specialization: 'Dermatologist',
    consultationFee: 650,
    phone: '9876543211',
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Desai',
    specialization: 'Cardiologist',
    consultationFee: 850,
    phone: '9876543212',
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Nair',
    specialization: 'Orthopedist',
    consultationFee: 700,
    phone: '9876543213',
    isAvailable: false,
  },
];

async function seedInitialData() {
  for (const doctorData of INITIAL_DOCTORS) {
    const existingDoctor = await Doctor.findOne({ name: doctorData.name });
    if (!existingDoctor) {
      await Doctor.create(doctorData);
      console.log(`Seeded doctor: ${doctorData.name}`);
    } else {
      await Doctor.updateOne(
        {
          _id: existingDoctor._id,
          $or: [
            { phone: { $exists: false } },
            { isAvailable: { $exists: false } },
          ],
        },
        {
          $set: {
            phone: existingDoctor.phone || doctorData.phone,
            isAvailable: doctorData.isAvailable,
          },
        }
      );
    }
  }

  const unavailableDoctor = await Doctor.findOne({ isAvailable: false });
  if (!unavailableDoctor) {
    await Doctor.create(INITIAL_DOCTORS[3]);
    console.log('Added 1 unavailable doctor (Dr. Kavita Nair).');
  }

  const existingDoctorUser = await User.findOne({ role: 'doctor' });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Patel',
      email: 'doctor@medislot.com',
      phone: '9876543210',
      password: hashedPassword,
      role: 'doctor',
    });
    console.log('Seeded demo doctor account (doctor@medislot.com / Doctor@123).');
  } else if (!existingDoctorUser.phone) {
    await User.updateOne(
      { _id: existingDoctorUser._id, phone: { $exists: false } },
      { $set: { phone: '9876543210' } }
    );
  }
}

if (require.main === module) {
  connectDB()
    .then(seedInitialData)
    .then(() => {
      console.log('Seed completed successfully.');
      return mongoose.connection.close();
    })
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = seedInitialData;
