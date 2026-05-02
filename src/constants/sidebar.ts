export interface SidebarItem {
  name: string;
  icon?: string;
  badge?: number;
}

export interface SidebarSection {
  label: string;
  items: SidebarItem[];
}

// Admin and CIC Dashboard sidebar structure
export const ADMIN_SIDEBAR_ITEMS: SidebarSection[] = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', icon: 'BarChart3' },
      { name: 'Notifications', icon: 'Bell', badge: 3 },
    ],
  },
  {
    label: 'Centers',
    items: [
      { name: 'All Centers', icon: 'School' },
      { name: 'Attendance', icon: 'ClipboardList' },
      { name: 'Teacher Visits', icon: 'Users' },
      { name: 'Students', icon: 'GraduationCap' },
    ],
  },
  {
    label: 'Academics',
    items: [
      { name: 'Test Results', icon: 'FileText' },
      { name: 'Grade Reports', icon: 'TrendingUp' },
      { name: 'Schedule', icon: 'Calendar' },
    ],
  },
  {
    label: 'Fundraising',
    items: [
      { name: 'Events & Tickets', icon: 'Ticket' },
      { name: 'Shop Orders', icon: 'ShoppingBag' },
      { name: 'Finances', icon: 'DollarSign' },
    ],
  },
  {
    label: 'System',
    items: [
      { name: 'User Management', icon: 'Users' },
      { name: 'Gallery', icon: 'ImageIcon' },
      { name: 'Settings', icon: 'Settings' },
    ],
  },
];

// CIC filtered sidebar
export const CIC_SIDEBAR_ITEMS: SidebarSection[] = [
  {
    label: 'Center Management',
    items: [
      { name: 'Attendance', icon: 'ClipboardList' },
      { name: 'Students', icon: 'GraduationCap' },
      { name: 'Test Results', icon: 'FileText' },
    ],
  },
];
