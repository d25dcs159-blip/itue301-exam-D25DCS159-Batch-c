import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

function MyAppointmentsPage() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Backend integration point (Task 2+):
    // Fetch logged-in user's appointments from GET /api/v1/appointments/my
    // using Authorization: Bearer ${token}
    if (!token) return;
    setLoading(false);
    setAppointments([]);
  }, [token]);

  const handleCancel = (appointmentNo) => {
    // Backend integration point (Task 2+):
    // Call PATCH /api/v1/appointments/${appointmentNo}/cancel and refresh state
    setAppointments((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo
          ? { ...item, status: 'cancelled' }
          : item
      )
    );
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Appointments</h1>
        <p className="page-subtitle">
          View your scheduled clinic and video consultations.
        </p>
      </div>

      {loading ? (
        <p className="loading-text">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <div className="card empty-state">
          <p>No appointments found yet.</p>
          <p className="empty-subtext">
            Appointments fetched from the backend API will be displayed here.
          </p>
          <Link to="/book" className="btn-primary btn-inline">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
