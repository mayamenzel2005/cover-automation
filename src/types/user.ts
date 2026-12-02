/** Credentials used to log in to sauce_demo. */
export interface User {
  readonly username: string;
  readonly password: string;
}

/** The demo accounts sauce_demo provides, each with different built-in behavior. */
export type UserRole = 'standard' | 'lockedOut' | 'problem' | 'performanceGlitch';
