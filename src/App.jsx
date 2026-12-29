import { useEffect, useState } from 'react';

const cruises = [
  { id: 1, name: 'Lakshadweep', nights: 4, price: 38500 },
  { id: 2, name: 'Goa weekend', nights: 3, price: 27000 },
  { id: 3, name: 'Kochi sea break', nights: 2, price: 16500 },
];

function readSavedHold() {
  const text = localStorage.getItem('hold');
  if (text === null) {
    return null;
  }

  const saved = JSON.parse(text);
  if (new Date(saved.hold.held_until) < new Date()) {
    localStorage.removeItem('hold');
    return null;
  }

  return saved;
}

export default function App() {
  const saved = readSavedHold();
  const [selected, setSelected] = useState(saved ? saved.cruise : null);
  const [hold, setHold] = useState(saved ? saved.hold : null);

  function keepHold(newHold) {
    localStorage.setItem('hold', JSON.stringify({ cruise: selected, hold: newHold }));
    setHold(newHold);
  }

  async function goBack() {
    try {
      await fetch('/api/release', {
        method: 'POST',
        body: JSON.stringify({ cabinId: hold.id, holdCode: hold.hold_code }),
      });
    } catch {
      // The hold will end by itself after 10 minutes.
    }
    localStorage.removeItem('hold');
    setHold(null);
  }

  if (selected === null) {
    return (
      <div>
        <h1>Choose your Cruise</h1>
        <p>Practice project. No real bookings.</p>
        {cruises.map((cruise) => (
          <div key={cruise.id}>
            <h3>{cruise.name}</h3>
            <p>
              {cruise.nights} nights, from ₹{cruise.price}
            </p>
            <button onClick={() => setSelected(cruise)}>Choose</button>
          </div>
        ))}
      </div>
    );
  }

  if (hold === null) {
    return (
      <CabinList
        cruise={selected}
        onHold={keepHold}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <BookingForm cruise={selected} hold={hold} onBack={goBack} />
  );
}
 
function CabinList({ cruise, onHold, onBack }) {
  const [cabins, setCabins] = useState(null);
  const [message, setMessage] = useState('');

  async function loadCabins() {
    try {
      const response = await fetch(`/api/cabins?cruise=${cruise.id}`);
      if (!response.ok) {
        throw new Error('Loading failed');
      }
      setCabins(await response.json());
    } catch {
      setMessage('We could not load the cabins. Please try again.');
    }
  }

  useEffect(() => {
    loadCabins();
  }, []);

  async function chooseCabin(cabinId) {
    setMessage('');
    try {
      const response = await fetch('/api/holds', {
        method: 'POST',
        body: JSON.stringify({ cabinId }),
      });
      const result = await response.json();

      if (!response.ok) {
        setMessage(`Sorry. ${result.error}.`);
        loadCabins();
        return;
      }

      onHold(result);
    } catch {
      setMessage('We could not hold this cabin. Please try again.');
    }
  }

  return (
    <div>
      <h1>{cruise.name}</h1>
      <p>Choose your cabin</p>
      <p>{message}</p>
      {cabins === null && message === '' && <p>Loading cabins...</p>}
      {cabins !== null &&
        cabins.map((cabin) => (
          <div key={cabin.id}>
            <h3>
              {cabin.type}, cabin {cabin.id}
            </h3>
            <p>₹{cabin.price}</p>
            <button disabled={!cabin.free} onClick={() => chooseCabin(cabin.id)}>
              {cabin.free ? 'Choose' : 'Not available'}
            </button>
          </div>
        ))}
      <p>
        <button onClick={onBack}>Back</button>
      </p>
    </div>
  );
}

function BookingForm({ cruise, hold, onBack }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [bookingId, setBookingId] = useState(null);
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
        body: JSON.stringify({
          name,
          email,
          cabinId: hold.id,
          holdCode: hold.hold_code,
        }),
      });

      const result = await response.json();

      if (response.status === 409) {
        setError('Your hold has ended. Please go back and choose a cabin again.');
      } else if (!response.ok) {
        throw new Error('Booking failed');
      } else {
        localStorage.removeItem('hold');
        setBookingId(result.id);
      }
    } catch {
      setError('We could not save your booking. Please try again.');
    }

    setSaving(false);
  }

  if (bookingId !== null) {
    return (
      <div>
        <h1>You are booked!</h1>
        <p>
          Thank you, {name}. Your booking number is {bookingId}.
        </p>
        <p>
          {cruise.name}, cabin {hold.id}, ₹{hold.price}
        </p>
      </div>
    );
  }

  const time = new Date(hold.held_until).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <form onSubmit={handleSubmit}>
      <h1>Book {cruise.name}</h1>
      <p>Practice project. No real bookings.</p>
      <p>
        Cabin {hold.id} is held for you until {time}.
      </p>
      <p>Your price is locked at ₹{hold.price}.</p>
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
