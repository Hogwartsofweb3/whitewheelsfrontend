export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'https://white-wheels-backend.onrender.com';
export const APP_NAME = 'White Wheels';
export const BRAND_COLOR = '#FFAA00';
export const TOKEN_KEY = 'ww_access_token';

export const ROUTES = {
  HOME:        '/',
  LOGIN:       '/login',
  SIGNUP:      '/signup',
  DASHBOARD:   '/dashboard',
  BOOKINGS:    '/bookings',
  NEW_BOOKING: '/bookings/new',
  COURIER:     '/courier',
  PROFILE:     '/profile',
  ADMIN:       '/admin',
  ADMIN_USERS: '/admin/users',
} as const;
