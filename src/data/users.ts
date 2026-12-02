import { env } from '../utils/env';
import type { User, UserRole } from '../types';

/** All sauce_demo test accounts. Credentials come from .env. */
export const users: Readonly<Record<UserRole, User>> = {
  standard: { username: env.users.standard, password: env.password },
  lockedOut: { username: env.users.lockedOut, password: env.password },
  problem: { username: env.users.problem, password: env.password },
  performanceGlitch: { username: env.users.performanceGlitch, password: env.password },
};
