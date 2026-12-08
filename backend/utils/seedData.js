const bcrypt = require('bcryptjs');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const INITIAL_DOCTORS = [
  {
    name: 'Dr. Aarav Patel',
    specialization: 'General Physician',
    consultationFee: 500,
  },
  {
    name: 'Dr. Meera Shah',
    specialization: 'Dermatologist',
    consultationFee: 650,
  },
  {
    name: 'Dr. Rohan Desai',
    specialization: 'Cardiologist',
    consultationFee: 850,
  },
];

async function seedInitialData() {
  const doctorCount = await Doctor.countDocuments();
  if (doctorCount === 0) {
    await Doctor.insertMany(INITIAL_DOCTORS);
    console.log('Seeded initial doctors.');
  }

  const existingDoctorUser = await User.findOne({ role: 'doctor' });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Patel',
      email: 'doctor@medislot.com',
      password: hashedPassword,
      role: 'doctor',
    });
    console.log('Seeded demo doctor account (doctor@medislot.com / Doctor@123).');
  }
}

module.exports = seedInitialData;
