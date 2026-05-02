# Arunella — Education Platform

A comprehensive web application for the ESU's O/L Science, Maths & English educational program. Built with React, TypeScript, Vite, and Supabase.

## Features

- **Public Website**: Landing page, event management, merchandise shop, and gallery
- **Authentication**: Role-based access control (Admin, CIC, Teacher, Observer, Public)
- **Admin Dashboard**: Center management, attendance tracking, student records, teacher visits
- **Teacher Portal**: Profile management and visit history
- **Mobile App Preview**: Responsive interface for Center In-Charges
- **Student Portal**: Grade reports and performance tracking

## Project Structure

```
src/
├── components/          # Reusable React components
│   └── admin/          # Admin-specific components (tabs, forms)
├── config/             # Configuration files
│   ├── supabase.ts     # Supabase client setup
│   └── app.ts          # App constants and colors
├── constants/          # Application constants
│   ├── routes.ts       # Route definitions
│   └── sidebar.ts      # Sidebar menu items
├── contexts/           # React context providers
│   └── AuthContext.tsx # Authentication state management
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
│   └── utils.ts        # Classname and helper utilities
├── services/           # API services (optional)
├── types/              # TypeScript type definitions
│   ├── index.ts        # Main type exports
│   └── env.d.ts        # Environment variable types
├── views/              # Page components
│   ├── admin/          # Admin dashboard pages
│   ├── auth/           # Authentication pages
│   ├── mobile/         # Mobile app preview
│   ├── public/         # Public website pages
│   └── teacher/        # Teacher profile pages
├── App.tsx             # Main application component & routing
├── main.tsx            # React entry point
└── index.css           # Global styles
```

## Installation

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd arunella
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Update `.env` with your credentials**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key-here
   VITE_GEMINI_API_KEY=your-gemini-key-here (optional)
   VITE_APP_ENV=development
   ```

## Running the Application

### Development
```bash
npm run dev
```
The app will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
```

### Preview Build
```bash
npm run preview
```

### Type Checking
```bash
npm run lint
```

## Environment Variables

### Required
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` - Your Supabase publishable key

### Optional
- `VITE_GEMINI_API_KEY` - Google Gemini API key (for AI features)
- `VITE_APP_ENV` - Environment mode (development/production)

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS with custom branding
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React
- **Router**: React Router v7
- **UI Components**: Custom Tailwind-based components
- **Animations**: Motion.js

## Database Schema

### Core Tables
- `users` - User accounts and roles
- `centers` - School centers running the program
- `students` - Student records
- `attendance_sessions` - Daily attendance sessions
- `student_attendance_records` - Individual attendance records
- `teacher_visits` - Teacher visit tracking
- `events` - Program events
- `products` - Merchandise shop items

## Authentication & Authorization

### Roles
- **admin** - Full system access, manage all centers and users
- **cic** - Center In-Charge, manage their assigned center
- **teacher** - View own profile and visit history
- **observer** - Read-only access
- **public** - Guest users, access to public pages only

### Protected Routes
- `/dashboard/*` → admin, cic
- `/teacher-profile` → teacher, cic
- `/mobile/*` → admin, cic, teacher

## Development Guide

### Adding a New Page

1. Create component in `src/views/[section]/YourPage.tsx`
2. Add route in `src/App.tsx`
3. Add to navigation if needed

### Adding a New Component

1. Create in `src/components/YourComponent.tsx`
2. Use TypeScript for type safety
3. Import from `src/types` for type definitions

### Adding a New Type

1. Define in `src/types/index.ts`
2. Export from `src/types/index.ts`
3. Import and use in components

### Using Supabase

```typescript
import { supabase } from '../config/supabase';

// Fetch data
const { data, error } = await supabase
  .from('table_name')
  .select('*');

// Insert data
const { data, error } = await supabase
  .from('table_name')
  .insert([record]);

// Update data
const { error } = await supabase
  .from('table_name')
  .update(updates)
  .eq('id', id);
```

## Build & Deploy

### Build for Production
```bash
npm run build
npm run preview
```

### Clean Build
```bash
npm run clean
```

## Troubleshooting

### Missing Environment Variables
Ensure all required variables are set in `.env`:
```bash
cp .env.example .env
# Then edit .env with your actual credentials
```

### Type Errors
Run type checking:
```bash
npm run lint
```

### Build Issues
Clear cache and reinstall:
```bash
npm run clean
npm install
npm run build
```

## Performance Optimizations

- Lazy loading routes for faster initial load
- Supabase real-time subscriptions for live updates
- Tailwind CSS tree-shaking for minimal bundle size
- Image optimization through Tailwind

## Security Considerations

- ✅ API keys stored in `.env` (not in code)
- ✅ Row-level security policies on Supabase
- ✅ Client-side auth with JWT tokens
- ✅ Environment-based sensitive data handling

## License

All rights reserved © 2024 ESU Arunella

## Support

For issues or questions, please reach out to the development team.

---

**Last Updated**: May 2, 2026

