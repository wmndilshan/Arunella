import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../config/supabase';
import type { UserData } from '../types';



interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string, role?: UserData['role'], regNo?: string, centerId?: string, mobileNumber?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user);
      } else {
        setUserData(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserData = async (authUser: User) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching user data:", error);
        setUserData(null);
      } else if (data) {
        setUserData({
          uid: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          centerId: data.center_id,
          regNo: data.reg_no,
          batch: data.batch,
          mobileNumber: data.mobile_number,
          createdAt: data.created_at
        });
      } else {
        setUserData({
          uid: authUser.id,
          name: (authUser.user_metadata?.name as string) || authUser.email || 'User',
          email: authUser.email || '',
          role: ((authUser.user_metadata?.role as UserData['role']) || 'public'),
          centerId: authUser.user_metadata?.centerId as string | undefined,
          regNo: authUser.user_metadata?.regNo as string | undefined,
          batch: authUser.user_metadata?.batch as string | undefined,
          mobileNumber: authUser.user_metadata?.mobileNumber as string | undefined,
          createdAt: authUser.created_at,
        });
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) throw error;
  };

  const signUpWithEmail = async (email: string, pass: string, name: string, role: UserData['role'] = 'public', regNo?: string, centerId?: string, mobileNumber?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          name,
          role: finalRole,
          regNo,
          centerId,
          mobileNumber,
        }
      }
    });

    if (error) throw error;
    if (!data.user) throw new Error("No user returned from signup");

    const isSuperAdmin = email === 'itzmerandunu@gmail.com';
    const finalRole = isSuperAdmin ? 'admin' : role;
    
    let batch = '';
    if (regNo && regNo.startsWith('E/')) {
      const parts = regNo.split('/');
      if (parts.length >= 2) {
        batch = '20' + parts[1]; // e.g., E/24/322 -> 2024
      }
    }

    // Create user document in public.users
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        {
          id: data.user.id,
          email: email,
          name: name,
          role: finalRole,
          reg_no: regNo || null,
          batch: batch || null,
          center_id: centerId || null,
          mobile_number: mobileNumber || null
        }
      ]);

    if (insertError) {
      console.error("Error creating user record:", insertError);
      throw insertError;
    }

    // If role is cic and centerId is provided, update the centers table
    if (finalRole === 'cic' && centerId) {
      const { error: updateCenterError } = await supabase
        .from('centers')
        .update({
          coordinator_name: name,
          coordinator_phone: mobileNumber || null
        })
        .eq('id', centerId);
        
      if (updateCenterError) {
        console.error("Error updating center record:", updateCenterError);
        // We don't throw here to not break the signup flow if center update fails
      }
    }

    // Update local state
    setUserData({
      uid: data.user.id,
      name: name,
      email: email,
      role: finalRole,
      regNo: regNo,
      batch: batch,
      centerId: centerId,
      mobileNumber: mobileNumber,
      createdAt: new Date().toISOString()
    });
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, signInWithEmail, signUpWithEmail, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
