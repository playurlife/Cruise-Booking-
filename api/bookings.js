import { neon } from '@neondatabase/serverless';

export async function POST(request) {
  try {
    const { name, email, cabinId, holdCode } = await request.json();

    if (!name || !email || !cabinId || !holdCode) {
      return Response.json({ error: 'Please check your details' }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      WITH cabin AS (
        UPDATE cabins
        SET booked = true
        WHERE id = ${cabinId}
          AND hold_code = ${holdCode}
          AND held_until > now()
          AND booked = false
        RETURNING id, cruise_id, price
      )
      INSERT INTO bookings (name, email, cruise_id, cabin_id, price)
      SELECT ${name}, ${email}, cruise_id, id, price FROM cabin
      RETURNING id
    `;

    if (rows.length === 0) {
      return Response.json({ error: 'Your hold has ended' }, { status: 409 });
    }

    return Response.json({ id: rows[0].id }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'We could not save your booking' }, { status: 500 });
  }
}
