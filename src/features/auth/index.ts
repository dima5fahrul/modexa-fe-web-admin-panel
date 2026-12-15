// Public surface of the auth feature. Pages are not exported: src/app/routes.ts imports them lazily.
export { login } from "./data/authRepository";
export { signInAdmin } from "./application/auth";
export type { SignInResult } from "./domain/auth";
