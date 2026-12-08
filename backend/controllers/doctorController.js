const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');

const DOCTORS_CACHE_KEY = 'doctors:all';
const doctorCache = new NodeCache({ stdTTL: 60 });

async function getDoctors(req, res, next) {
  try {
    const cachedDoctors = doctorCache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    doctorCache.set(DOCTORS_CACHE_KEY, doctors, 60);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (err) {
    next(err);
  }
}

async function updateDoctor(req, res, next) {
  try {
    const allowedFields = [
      'name',
      'specialization',
      'consultationFee',
      'phone',
      'isAvailable',
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one valid doctor field to update.',
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    doctorCache.del(DOCTORS_CACHE_KEY);

    res.status(200).json({
      success: true,
      message: 'Doctor updated successfully.',
      doctor,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDoctors,
  updateDoctor,
};
