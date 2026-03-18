import { pool } from '../db/client';

export type ReserveResult =
  | { success: true }
  | { success: false; conflict: true }
  | { success: false; conflict: false; error: unknown };

export async function reserveSeat(seatId: string, userId: string): Promise<ReserveResult> {
  try {
    await pool.query('INSERT INTO reservations (seat_id, user_id) VALUES ($1, $2)', [
      seatId,
      userId,
    ]);
    return { success: true };
  } catch (err: unknown) {
    // PostgreSQL unique_violation error code – 23505
    if (isPostgresError(err) && err.code === '23505') {
      return { success: false, conflict: true };
    }
    return { success: false, conflict: false, error: err };
  }
}

function isPostgresError(err: unknown): err is { code: string } {
  return typeof err === 'object' && err !== null && 'code' in err;
}
