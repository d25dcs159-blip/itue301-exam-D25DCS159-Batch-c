import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');

  useEffect(() => {
    async function fetchMyAppointments() {
      setLoading(true);
      setError('');

      try {
        const response = await api.get('/api/v1/appointments/my', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const list =
          response.data?.appointments || response.data?.data || response.data;
        setAppointments(Array.isArray(list) ? list : []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Could not load appointments. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      fetchMyAppointments();
    }
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setError('');
    const target = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );
    const appointmentId = target?._id || target?.id || appointmentNo;

    try {
      await api.patch(
        `/api/v1/appointments/${appointmentId}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update local state directly without refetching
      setAppointments((prev) =>
        prev.map((item) =>
          item.appointmentNo === appointmentNo
            ? { ...item, status: 'cancelled' }
            : item
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Could not cancel appointment. Please try again.'
      );
    }
  };

  // Combined client-side filtering without triggering another API request
  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus =
      statusFilter === 'all' || appt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'all' || appt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <section className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Appointments</h1>
        <p className="page-subtitle">
          View your scheduled clinic and video consultations.
        </p>
      </div>

      <div className="card filter-bar">
        <div className="filter-group">
          <label htmlFor="statusFilter">Filter by Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked-In</option>
            <option value="in-consultation">In Consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visitTypeFilter">Filter by Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="all">All Visit Types</option>
            <option value="in-person">In-Person</option>
            <option value="video">Video</option>
          </select>
        </div>
      </div>

      {error && <p className="alert-error">{error}</p>}

      {loading ? (
        <p className="loading-text">Loading appointments...</p>
      ) : filteredAppointments.length === 0 ? (
        <div className="card empty-state">
          <p>
            {appointments.length === 0
              ? 'No appointments found yet.'
              : 'No appointments match the selected filters.'}
          </p>
          <p className="empty-subtext">
            {appointments.length === 0
              ? 'Book your first appointment to see it listed here.'
              : 'Try changing the status or visit type filter.'}
          </p>
          <Link to="/book" className="btn-primary btn-inline">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName || appt.doctor?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee ?? appt.payableFee ?? 0}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
