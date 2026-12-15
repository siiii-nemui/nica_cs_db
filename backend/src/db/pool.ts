import { Pool } from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes('supabase.co') ? { rejectUnauthorized: false } : undefined,
});

// Idle connections get dropped when Supabase restarts or pauses. Without a
// listener, node-postgres rethrows that as an uncaught error and kills the server.
pool.on('error', (err) => {
  console.error('Idle database connection error:', err.message);
});
