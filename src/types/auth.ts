import type { User } from './user';

export interface AuthResult {
  user: User;
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  refreshToken?: string;
}

export interface LoginDto { email: string; password: string; }
export interface SignupDto { email: string; password: string; fullName: string; phone: string; }
export interface GoogleAuthDto { idToken: string; }

export interface ApiErrorBody { code: string; details?: Record<string, unknown>; }
export interface ApiErrorResponse { success: false; message: string; error: ApiErrorBody; }
export interface ApiSuccessResponse<T> { success: true; message: string; data: T; }
