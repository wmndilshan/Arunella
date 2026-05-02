# Project Structure Guide

## Directory Organization

```
arunella/
├── src/
│   ├── components/              # Reusable React components
│   │   └── admin/              # Admin-specific components
│   │       ├── AttendanceTab.tsx
│   │       ├── StudentsTab.tsx
│   │       └── TeacherVisitsTab.tsx
│   ├── config/                 # Application configuration
│   │   ├── supabase.ts         # Supabase client initialization
│   │   ├── app.ts              # App constants (colors, years, roles)
│   │   └── index.ts            # Config exports
│   ├── constants/              # Static constants
│   │   ├── routes.ts           # Route definitions and role-based access
│   │   ├── sidebar.ts          # Dashboard sidebar menu structure
│   │   └── index.ts            # Constants exports
│   ├── contexts/               # React Context providers
│   │   └── AuthContext.tsx     # Authentication state management
│   ├── hooks/                  # Custom React hooks (export hub)
│   │   └── index.ts
│   ├── lib/                    # Utility functions
│   │   ├── utils.ts            # Tailwind cn() and helper utilities
│   │   └── icons.ts            # Icon mapping and rendering
│   ├── services/               # API services (optional, for future expansion)
│   │   └── (empty - ready for use)
│   ├── types/                  # TypeScript type definitions
│   │   ├── index.ts            # Main type exports (User, Center, etc.)
│   │   └── env.d.ts            # Vite environment variable types
│   ├── views/                  # Page-level components (routes)
│   │   ├── admin/              # Admin dashboard pages
│   │   │   └── Dashboard.tsx
│   │   ├── auth/               # Authentication pages
│   │   │   └── Login.tsx
│   │   ├── mobile/             # Mobile app preview
│   │   │   └── MobileApp.tsx
│   │   ├── public/             # Public website pages
│   │   │   ├── Landing.tsx
│   │   │   ├── Shop.tsx
│   │   │   ├── Events.tsx
│   │   │   ├── StudentPortal.tsx
│   │   │   └── Gallery.tsx
│   │   └── teacher/            # Teacher-specific pages
│   │       └── TeacherProfile.tsx
│   ├── App.tsx                 # Main app component & routing
│   ├── main.tsx                # React entry point
│   └── index.css               # Global Tailwind styles
├── public/                     # Static assets
│   └── (images, logos)
├── .env                        # Environment variables (git ignored)
├── .env.example                # Template for environment variables
├── .gitignore                  # Git ignore rules
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite build configuration
├── index.html                  # HTML entry point
└── README.md                   # Project documentation
```

## Key Changes Made

### 1. **Removed Unnecessary Files**
   - ✅ Deleted `src/supabase.ts` (moved to `src/config/supabase.ts`)
   - ✅ Deleted `src/test.ts` (scratch file)
   - ✅ Deleted `firebase-applet-config.json` (not used)
   - ✅ Deleted `firebase-blueprint.json` (not used)
   - ✅ Deleted `firestore.rules` (Supabase used instead)

### 2. **Environment Configuration**
   - ✅ Created `.env` with proper structure
   - ✅ Created `.env.example` with template
   - ✅ Updated `.gitignore` to exclude sensitive files
   - ✅ Removed hardcoded API keys from source code
   - ✅ Added error handling for missing env variables

### 3. **Type Safety**
   - ✅ Created `src/types/index.ts` with consolidated types
   - ✅ Created `src/types/env.d.ts` for environment variable typing
   - ✅ All data types now properly defined and exported

### 4. **Configuration & Constants**
   - ✅ `src/config/supabase.ts` - Centralized Supabase client
   - ✅ `src/config/app.ts` - App configuration and color scheme
   - ✅ `src/constants/routes.ts` - Route definitions and role-based access
   - ✅ `src/constants/sidebar.ts` - Dashboard menu structure

### 5. **Utilities**
   - ✅ `src/lib/icons.ts` - Icon mapping for dynamic rendering
   - ✅ Proper React.createElement usage for dynamic components

### 6. **Documentation**
   - ✅ Updated `README.md` with comprehensive setup guide
   - ✅ Created this structure documentation

## Import Patterns

### Supabase Client
```typescript
import { supabase } from '@/config/supabase';
```

### Types
```typescript
import type { UserData, Center, Student } from '@/types';
```

### Constants
```typescript
import { ROUTES, ADMIN_SIDEBAR_ITEMS } from '@/constants';
```

### Utilities
```typescript
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
```

## Environment Variables

All sensitive data is now managed through `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_GEMINI_API_KEY=your-gemini-key-here (optional)
VITE_APP_ENV=development
```

## Best Practices

1. **Always import from centralized locations**
   - Types from `@/types`
   - Config from `@/config`
   - Constants from `@/constants`

2. **Use TypeScript types everywhere**
   - All function parameters should be typed
   - Use interfaces for data structures

3. **Keep components focused**
   - View components in `views/`
   - Reusable components in `components/`
   - Services for API calls

4. **Environment variables**
   - Never commit `.env` files
   - Always use `.env.example` as template
   - Check `.gitignore` before committing

## Next Steps (Optional Improvements)

- [ ] Add `src/services/` for API abstraction layer
- [ ] Add `src/hooks/useAuth.ts` and `useApi.ts` custom hooks
- [ ] Add `src/components/shared/` for truly reusable components
- [ ] Add unit tests in `tests/` directory
- [ ] Add GitHub Actions CI/CD workflow

---

**Last Updated**: May 2, 2026
