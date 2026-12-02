import path from 'node:path';
import dotenv from 'dotenv';

/**
 * Values are taken from, in this order:
 * 1. real environment variables (e.g. set in CI),
 * 2. `.env` (local, never committed),
 * 3. `.env.example` (committed defaults), so a fresh clone runs without any setup.
 */
const root = path.resolve(__dirname, '../..');
dotenv.config({ path: [path.join(root, '.env'), path.join(root, '.env.example')], quiet: true });

/** Reads a required variable and fails fast with a clear message if it is missing. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env variable "${name}". Add it to .env (see .env.example).`);
  }
  return value;
}

export const env = {
  baseUrl: required('BASE_URL'),
  password: required('PASSWORD'),
  users: {
    standard: required('STANDARD_USER'),
    lockedOut: required('LOCKED_OUT_USER'),
    problem: required('PROBLEM_USER'),
    performanceGlitch: required('PERFORMANCE_GLITCH_USER'),
  },
} as const;
