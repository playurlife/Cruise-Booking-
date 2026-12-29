import { useEffect, useState } from 'react';

const cruises = [
  { id: 1, name: 'Lakshadweep', nights: 4, price: 38500 },
  { id: 2, name: 'Goa weekend', nights: 3, price: 27000 },
  { id: 3, name: 'Kochi sea break', nights: 2, price: 16500 },
];

export default function App() {
  const [selected, setSelected] = useState(null);
  const [ready, setReady] = useState(false);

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

  if (!ready) {
    return (
      <CabinList
        cruise={selected}
        onContinue={() => setReady(true)}
        onBack={() => setSelected(null)}
      />
    );
  }

  return <BookingForm cruise={selected} onBack={() => setReady(false)} />;
}

function CabinList({ cruise, onContinue, onBack }) {
  const [cabins, setCabins] = useState(null);
  const [hold, setHold] = useState(null);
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

      setHold(result);
    } catch {
      setMessage('We could not hold this cabin. Please try again.');
    }
  }

  if (hold !== null) {
    const time = new Date(hold.held_until).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <div>
        <h1>{cruise.name}</h1>
        <p>
          Cabin {hold.id} is held for you until {time}.
        </p>
        <p>Your price is locked at ₹{hold.price}.</p>
        <button onClick={onContinue}>Continue</button>
      </div>
    );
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
