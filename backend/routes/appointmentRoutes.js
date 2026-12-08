const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const {
  validateAppointmentId,
  validateAppointmentBody,
} = require('../middleware/validateAppointment');
const {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');

const router = express.Router();

router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointmentBody,
  bookAppointment
);

router.get('/my', authGuard, authorize('patient'), getMyAppointments);

router.get('/', authGuard, authorize('doctor'), getAllAppointments);

router.patch(
  '/:id/cancel',
  authGuard,
  authorize('patient'),
  validateAppointmentId,
  cancelAppointment
);

router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  validateAppointmentId,
  updateAppointmentStatus
);

module.exports = router;
