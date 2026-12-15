import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool } from './db/pool.js';

const PgSession = connectPgSimple(session);

export const sessionMiddleware = session({
  // The table comes from migrations/001_init.sql. Don't use createTableIfMissing:
  // it caches its first table check, so if the DB is down when the server first
  // touches a session, every later session read fails until the server restarts.
  store: new PgSession({ pool }),
  secret: process.env.SESSION_SECRET ?? 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
  },
});

declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}
