import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    doctorId: '',
    date: '',
    timeSlot: ALLOWED_TIME_SLOTS[0],
    visitType: 'in-person',
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function fetchDoctors() {
      setLoadingDoctors(true);
      setErrorMessage('');

      try {
        const response = await api.get('/api/v1/doctors', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const doctorList =
          response.data?.doctors || response.data?.data || response.data;
        setDoctors(Array.isArray(doctorList) ? doctorList : []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setErrorMessage(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Could not load doctors. Please try again.'
        );
      } finally {
        setLoadingDoctors(false);
      }
    }

    fetchDoctors();
  }, [token, logout, navigate]);

  // Derive payable fee during rendering (never stored in separate state)
  const selectedDoctor = doctors.find((doc) => doc._id === formData.doctorId);
  const payableFee = selectedDoctor
    ? formData.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    if (!formData.doctorId || !formData.date) {
      setErrorMessage('Please select a doctor and appointment date.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post(
        '/api/v1/appointments',
        {
          doctorId: formData.doctorId,
          date: formData.date,
          timeSlot: formData.timeSlot,
          visitType: formData.visitType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const created =
        response.data?.appointment || response.data?.data || response.data;
      const appointmentNo = created?.appointmentNo;

      setSuccessMessage(
        appointmentNo
          ? `Appointment booked successfully! Appointment No: ${appointmentNo}`
          : 'Appointment booked successfully!'
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setErrorMessage(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to book appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1 className="page-title">Book an Appointment</h1>
        <p className="page-subtitle">
          Choose your doctor, preferred date, time slot, and consultation mode.
        </p>

        {errorMessage && <p className="alert-error">{errorMessage}</p>}
        {successMessage && <p className="alert-success">{successMessage}</p>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="doctorId">Select Doctor</label>
            <select
              id="doctorId"
              name="doctorId"
              value={formData.doctorId}
              onChange={handleChange}
              disabled={loadingDoctors}
              required
            >
              <option value="">
                {loadingDoctors ? 'Loading doctors...' : '-- Choose a doctor --'}
              </option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} ({doctor.specialization}) - ₹{doctor.consultationFee}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Appointment Date</label>
            <input
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot">Time Slot</label>
            <select
              id="timeSlot"
              name="timeSlot"
              value={formData.timeSlot}
              onChange={handleChange}
              required
            >
              {ALLOWED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visitType">Visit Type</label>
            <select
              id="visitType"
              name="visitType"
              value={formData.visitType}
              onChange={handleChange}
              required
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video (20% Discount)</option>
            </select>
          </div>

          <div className="fee-box">
            <p className="fee-text">
              Payable fee: ₹{payableFee !== null ? payableFee : '___'}
            </p>
            {formData.visitType === 'video' && (
              <span className="fee-note">
                Video consultation is 80% of standard fee (rounded to nearest rupee).
              </span>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm Appointment'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
