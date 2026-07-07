/**
 * User Test Data
 * --------------
 * Centralized source of truth for SauceDemo credentials.
 * These are the standard, publicly documented accounts shown on the
 * SauceDemo login page itself — nothing invented here.
 *
 * If SauceDemo ever changes these, this is the ONLY file that needs updating.
 */
export interface SauceUser {
  username: string;
  password: string;
}

export const USERS = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
  problem: { username: 'problem_user', password: 'secret_sauce' },
  performanceGlitch: { username: 'performance_glitch_user', password: 'secret_sauce' },
  visual: { username: 'visual_user', password: 'secret_sauce' },
} as const satisfies Record<string, SauceUser>;

export const INVALID_USER: SauceUser = {
  username: 'invalid_user_that_does_not_exist',
  password: 'wrong_password_123',
};
