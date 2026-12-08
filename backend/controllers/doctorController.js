const Doctor = require('../models/Doctor');

async function getDoctors(req, res, next) {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDoctors,
};
