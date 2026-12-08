function DoctorPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <h1 className="page-title">Doctor Dashboard</h1>
        <p className="page-subtitle">
          Manage daily patient queue and update appointment consultation statuses.
        </p>
      </div>

      <div className="card">
        <h2 className="section-title">Appointment Status Updates</h2>
        <p className="section-description">
          This section is ready for backend integration to view assigned
          appointments and transition patient status across:
        </p>
        <div className="status-flow">
          <span className="status-badge status-blue">booked</span>
          <span className="flow-arrow">&rarr;</span>
          <span className="status-badge status-teal">checked-in</span>
          <span className="flow-arrow">&rarr;</span>
          <span className="status-badge status-orange">in-consultation</span>
          <span className="flow-arrow">&rarr;</span>
          <span className="status-badge status-green">completed</span>
        </div>
      </div>
    </section>
  );
}

export default DoctorPanel;
