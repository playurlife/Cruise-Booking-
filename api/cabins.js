import { neon } from '@neondatabase/serverless';

export async function GET(request) {
  try {
    const url = new URL(request.url, 'http://localhost');
    const cruiseId = url.searchParams.get('cruise');

    const sql = neon(process.env.DATABASE_URL);
    const cabins = await sql`
      SELECT id, type, price,
        (booked = false AND (held_until IS NULL OR held_until < now())) AS free
      FROM cabins
      WHERE cruise_id = ${cruiseId}
      ORDER BY id
    `;

    return Response.json(cabins);
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'We could not load the cabins' }, { status: 500 });
  }
}
