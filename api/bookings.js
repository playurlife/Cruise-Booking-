import { neon } from '@neondatabase/serverless';

const prices = { 1: 38500, 2: 27000, 3: 16500 };

export async function POST(request) {
  try {
    const { name, email, cruiseId } = await request.json();
    const price = prices[cruiseId];

    if (!name || !email || !price) {
      return Response.json({ error: 'Please check your details' }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      INSERT INTO bookings (name, email, cruise_id, price)
      VALUES (${name}, ${email}, ${cruiseId}, ${price})
      RETURNING id
    `;

    return Response.json({ id: rows[0].id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'We could not save your booking' }, { status: 500 });
  }
}
