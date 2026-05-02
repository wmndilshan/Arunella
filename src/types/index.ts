// User and Authentication Types
export interface UserData {
  uid: string;
  name: string;
  email: string;
  role: 'admin' | 'cic' | 'teacher' | 'observer' | 'public';
  centerId?: string;
  regNo?: string;
  batch?: string;
  mobileNumber?: string;
  createdAt?: string;
}

export type UserRole = UserData['role'];

// Center Type
export interface Center {
  id: string;
  name: string;
  location: string;
  program_year: string;
  coordinator_name?: string;
  coordinator_phone?: string;
  schedule?: string[];
  male_count?: number;
  female_count?: number;
  attendance_rate?: number;
  test_score?: string;
  created_at?: string;
}

// Student Type
export interface Student {
  id: string;
  name: string;
  gender: 'male' | 'female';
  grade: string;
  center_id: string;
  access_code: string;
  created_at?: string;
}

// Attendance Type
export interface AttendanceSession {
  id: string;
  center_id: string;
  date: string;
  session: 'AM' | 'PM';
  marked_by: string;
  created_at?: string;
}

export interface StudentAttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  is_present: boolean;
  created_at?: string;
}

// Teacher Visit Type
export interface TeacherVisit {
  id: string;
  center_id: string;
  teacher_id: string;
  date: string;
  session?: 'AM' | 'PM';
  status: 'confirmed' | 'not-marked' | 'pending';
  created_at?: string;
}

// Event Type
export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  program_year: string;
  ticket_price?: number;
  ticket_prices?: number[];
  created_at?: string;
}

// Product Type
export interface Product {
  id: string;
  name: string;
  description?: string;
  category: 'Apparel' | 'Accessories' | 'Bundles';
  price: number;
  image?: string;
  created_at?: string;
}

// Gallery Type
export interface GalleryItem {
  id: string;
  title: string;
  description?: string;
  program_year: string;
  category: 'musical-shows' | 'school-visits' | 'dramas' | 'other';
  image_path: string;
  image_url: string;
  is_featured?: boolean;
  created_by?: string;
  created_at?: string;
}
