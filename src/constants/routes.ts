// Route paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SHOP: '/shop',
  EVENTS: '/events',
  STUDENT_PORTAL: '/student-portal',
  GALLERY: '/gallery',
  TEACHER_PROFILE: '/teacher-profile',
  DASHBOARD: '/dashboard',
  MOBILE: '/mobile',
} as const;

// Protected route role requirements
export const ROUTE_ROLES = {
  [ROUTES.DASHBOARD]: ['admin', 'cic'],
  [ROUTES.TEACHER_PROFILE]: ['teacher', 'cic'],
  [ROUTES.MOBILE]: ['admin', 'cic', 'teacher'],
} as const;
