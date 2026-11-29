export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'https://white-wheels-backend.onrender.com';
export const APP_NAME = 'White Wheels';
export const BRAND_COLOR = '#FFAA00';

export const ROUTES = {
  HOME:        '/',
  LOGIN:       '/login',
  SIGNUP:      '/signup',
  DASHBOARD:   '/dashboard',
  BOOKINGS:    '/bookings',
  NEW_BOOKING: '/bookings/new',
  COURIER:     '/courier',
  PROFILE:     '/profile',
  PASSENGERS:  '/profile/passengers',
  ADMIN:       '/admin',
  ADMIN_USERS: '/admin/users',
} as const;

const BACK_OFFICE_ROLES = ['admin', 'sub_admin', 'staff'] as const;

export function isBackOfficeRole(role: string | null | undefined): boolean {
  return BACK_OFFICE_ROLES.some((backOfficeRole) => backOfficeRole === role);
}

export function getRoleHomeRoute(role: string | null | undefined): string {
  return isBackOfficeRole(role) ? ROUTES.ADMIN : ROUTES.DASHBOARD;
}
