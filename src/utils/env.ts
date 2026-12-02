import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

/** Reads a required variable and fails fast with a clear message if it is missing. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env variable "${name}". Copy .env.example to .env and fill it in.`);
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
