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

  async function handleSubmit(event) {
    event.preventDefault();
    if (booking.endTime <= booking.startTime) {
      setMessage('End time must be after start time.');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/bookings`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            spaceId: Number(booking.space),
            date: booking.date,
            startTime: `${booking.date}T${booking.startTime}:00.000Z`,
            endTime: `${booking.date}T${booking.endTime}:00.000Z`,
          }),
        },
      );
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || 'Booking failed');
      setMessage('Booking requested successfully.');
    } catch (error) {
      setMessage(error.message);
    }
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
            <option value="1">Study Room A</option>
            <option value="2">Study Room B</option>
            <option value="3">Reading Hall</option>
            <option value="4">Computer Lab</option>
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
