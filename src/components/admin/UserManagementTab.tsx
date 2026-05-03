import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';

const ROLES = ['admin', 'cic', 'teacher', 'observer', 'public'] as const;

export default function UserManagementTab() {
  const { userData } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [centers, setCenters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, centersRes] = await Promise.all([
        supabase.from('users').select('id, email, name, role, center_id, mobile_number, created_at').order('created_at', { ascending: false }),
        supabase.from('centers').select('id, name, location').order('name', { ascending: true }),
      ]);
      if (usersRes.error) throw usersRes.error;
      if (centersRes.error) throw centersRes.error;
      setUsers(usersRes.data || []);
      setCenters(centersRes.data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateUser = async (id: string, updates: { role?: string; center_id?: string | null }) => {
    setSavingId(id);
    try {
      const { error } = await supabase.from('users').update(updates).eq('id', id);
      if (error) throw error;
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user.');
    } finally {
      setSavingId(null);
    }
  };

  if (userData?.role !== 'admin') {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center text-gray-500">
        Only admins can manage users.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-100">
        <h3 className="font-bold text-gray-900">User Management</h3>
        <p className="text-sm text-gray-500 mt-1">Manage role and center assignment for registered users.</p>
      </div>
      {loading ? (
        <div className="p-8 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#F4A228]" />
        </div>
      ) : users.length === 0 ? (
        <p className="p-8 text-center text-sm text-gray-500">No users available.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left p-3 font-semibold">Name</th>
                <th className="text-left p-3 font-semibold">Email</th>
                <th className="text-left p-3 font-semibold">Role</th>
                <th className="text-left p-3 font-semibold">Center</th>
                <th className="text-left p-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-gray-100">
                  <td className="p-3 font-medium">{user.name}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">
                    <select
                      value={user.role}
                      onChange={(e) =>
                        setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: e.target.value } : u)))
                      }
                      className="border border-gray-300 rounded-lg p-2 text-sm"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={user.center_id || ''}
                      onChange={(e) =>
                        setUsers((prev) =>
                          prev.map((u) => (u.id === user.id ? { ...u, center_id: e.target.value || null } : u))
                        )
                      }
                      className="border border-gray-300 rounded-lg p-2 text-sm"
                    >
                      <option value="">Unassigned</option>
                      {centers.map((center) => (
                        <option key={center.id} value={center.id}>
                          {center.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => updateUser(user.id, { role: user.role, center_id: user.center_id || null })}
                      disabled={savingId === user.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0D1B2A] text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#1a2d45] disabled:opacity-50"
                    >
                      {savingId === user.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
