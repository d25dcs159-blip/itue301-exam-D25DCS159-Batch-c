const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

function registerReminderListener() {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  appointmentEvents.on('error', (err) => {
    console.error(`[REMINDER] emitter error at ${new Date().toISOString()}:`, err.message);
  });

  appointmentEvents.on('appointment-booked', (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};
      console.log(
        `[REMINDER] start | ${new Date().toISOString()} | Sending SMS reminder for #${appointmentNo} (${doctorName}, ${date} ${timeSlot})`
      );

      setTimeout(() => {
        try {
          console.log(
            `[REMINDER] done  | ${new Date().toISOString()} | SMS reminder sent for #${appointmentNo}`
          );
        } catch (innerErr) {
          console.error('[REMINDER] callback error:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[REMINDER] listener error:', err.message);
    }
  });
}

module.exports = registerReminderListener;
