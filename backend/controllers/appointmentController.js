const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

const ALLOWED_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

function generateAppointmentNo() {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  const timePart = Date.now().toString().slice(-4);
  return `MS-${timePart}${randomPart}`;
}

async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Selected doctor was not found.',
      });
    }

    const existingBooking = await Appointment.findOne({
      doctor: doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.',
      });
    }

    const payableFee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patient: req.user.id,
      doctor: doctor._id,
      doctorName: doctor.name,
      date,
      timeSlot,
      visitType,
      fee: payableFee,
      status: 'booked',
    });

    res.status(201).json({
      success: true,
      appointmentNo: appointment.appointmentNo,
      appointment,
    });
  } catch (err) {
    next(err);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patient: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
}

async function getAllAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find()
      .populate('patient', 'name email')
      .sort({ date: 1, timeSlot: 1 });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patient.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status "${appointment.status}".`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment,
    });
  } catch (err) {
    next(err);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    appointment.status = status;
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Appointment status updated successfully.',
      appointment,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
