import * as Icons from 'lucide-react';
import React, { ReactNode } from 'react';

// Map icon names to Lucide React icon components
const ICON_COMPONENTS: Record<string, React.ComponentType<any>> = {
  BarChart3: Icons.BarChart3,
  Bell: Icons.Bell,
  School: Icons.School,
  ClipboardList: Icons.ClipboardList,
  Users: Icons.Users,
  GraduationCap: Icons.GraduationCap,
  FileText: Icons.FileText,
  TrendingUp: Icons.TrendingUp,
  Calendar: Icons.Calendar,
  Ticket: Icons.Ticket,
  ShoppingBag: Icons.ShoppingBag,
  DollarSign: Icons.DollarSign,
  Settings: Icons.Settings,
  ImageIcon: Icons.Image,
  Database: Icons.Database,
  Home: Icons.Home,
  Search: Icons.Search,
  Mail: Icons.Mail,
  Lock: Icons.Lock,
  AlertCircle: Icons.AlertCircle,
  Loader2: Icons.Loader2,
  ChevronDown: Icons.ChevronDown,
  ChevronUp: Icons.ChevronUp,
  MapPin: Icons.MapPin,
  CheckCircle2: Icons.CheckCircle2,
  Clock: Icons.Clock,
  Plus: Icons.Plus,
  X: Icons.X,
  Check: Icons.Check,
  LogOut: Icons.LogOut,
  LogIn: Icons.LogIn,
};

/**
 * Get a Lucide React icon component by name
 * @param iconName - The name of the icon (e.g., 'BarChart3', 'Bell')
 * @param className - Optional CSS class name
 * @returns The icon component or null if not found
 */
export function getIcon(iconName?: string, className = 'w-4 h-4'): ReactNode {
  if (!iconName) return null;
  
  const IconComponent = ICON_COMPONENTS[iconName];
  if (!IconComponent) {
    console.warn(`Icon "${iconName}" not found in ICON_COMPONENTS`);
    return null;
  }
  
  return React.createElement(IconComponent, { className });
}

/**
 * Get a Lucide React icon component directly
 * @param iconName - The name of the icon
 * @returns The icon component class or null
 */
export function getIconComponent(iconName?: string): React.ComponentType<any> | null {
  if (!iconName) return null;
  return ICON_COMPONENTS[iconName] || null;
}
