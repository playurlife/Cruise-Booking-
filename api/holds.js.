import { neon } from '@neondatabase/serverless';

export async function POST(request) {
  try {
    const { cabinId } = await request.json();

    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      UPDATE cabins
      SET held_until = now() + interval '10 minutes',
          hold_code = gen_random_uuid()
      WHERE id = ${cabinId}
        AND booked = false
        AND (held_until IS NULL OR held_until < now())
      RETURNING id, price, held_until, hold_code
    `;

    if (rows.length === 0) {
      return Response.json({ error: 'This cabin was just taken' }, { status: 409 });
    }

    return Response.json(rows[0], { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'We could not hold this cabin' }, { status: 500 });
  }
}
