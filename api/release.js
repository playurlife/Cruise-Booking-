import { neon } from '@neondatabase/serverless';

export async function POST(request) {
  try {
    const { cabinId, holdCode } = await request.json();

    const sql = neon(process.env.DATABASE_URL);
    await sql`
      UPDATE cabins
      SET held_until = NULL, hold_code = NULL
      WHERE id = ${cabinId}
        AND hold_code = ${holdCode}
        AND booked = false
    `;

    return Response.json({ done: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'We could not release this cabin' }, { status: 500 });
  }
}
