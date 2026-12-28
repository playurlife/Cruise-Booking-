import { useState } from 'react';

const cruises = [
  { id: 1, name: 'Lakshadweep', nights: 4, price: 38500 },
  { id: 2, name: 'Goa weekend', nights: 3, price: 27000 },
  { id: 3, name: 'Kochi sea break', nights: 2, price: 16500 },
];

export default function App() {
  const [selected, setSelected] = useState(null);

  if (selected === null) {
    return (
      <div>
        <h1>Choose your Cruise</h1>
        <p>Practice project. No real bookings.</p>
        {cruises.map((cruise) => (
          <div key={cruise.id}>
            <h3>{cruise.name}</h3>
            <p>
              {cruise.nights} nights, ₹{cruise.price}
            </p>
            <button onClick={() => setSelected(cruise)}>Choose</button>
          </div>
        ))}
      </div>
    );
  }

  return <BookingForm cruise={selected} onBack={() => setSelected(null)} />;
}

function BookingForm({ cruise, onBack }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (name === '') {
      setError('Enter your name');
      return;
    }
    if (email === '') {
      setError('Enter your email');
      return;
    }

    setError('');
    setSaving(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, cruiseId: cruise.id }),
      });

      if (!response.ok) {
        throw new Error('Booking failed');
      }

      setBooked(true);
    } catch {
      setError('We could not save your booking. Please try again.');
    }

    setSaving(false);
  }

  if (booked) {
    return (
      <h2>
        Thank you, {name}. {cruise.name} is booked!
      </h2>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Book {cruise.name}</h1>
      <p>Practice project. No real bookings.</p>
      <p>Total: ₹{cruise.price}</p>
      <p>Name</p>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <p>Email</p>
      <input value={email} onChange={(event) => setEmail(event.target.value)} />
      <p>{error}</p>
      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Book now'}
      </button>
      <button type="button" onClick={onBack}>
        Back
      </button>
    </form>
  );
}
