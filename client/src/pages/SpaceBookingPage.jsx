import { useState } from 'react';

export default function SpaceBookingPage() {
  const [booking, setBooking] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [message, setMessage] = useState('');

  function updateField(event) {
    setBooking((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (booking.endTime <= booking.startTime) {
      setMessage('End time must be after start time.');
      return;
    }
    setMessage(`Booking requested for ${booking.space} on ${booking.date}.`);
  }

  return (
    <main className="booking-page">
      <form className="auth-card booking-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Reserve a space</p>
        <h1>Space booking</h1>
        {message && <div className="form-result" role="status">{message}</div>}
        <label>
          Space
          <select name="space" value={booking.space} onChange={updateField} required>
            <option value="">Select a space</option>
            <option value="Study Room A">Study Room A</option>
            <option value="Study Room B">Study Room B</option>
            <option value="Reading Hall">Reading Hall</option>
            <option value="Computer Lab">Computer Lab</option>
          </select>
        </label>
        <label>Date<input name="date" type="date" value={booking.date} onChange={updateField} required /></label>
        <div className="time-fields">
          <label>Start time<input name="startTime" type="time" value={booking.startTime} onChange={updateField} required /></label>
          <label>End time<input name="endTime" type="time" value={booking.endTime} onChange={updateField} required /></label>
        </div>
        <button className="primary-button" type="submit">Request booking</button>
      </form>
    </main>
  );
}
