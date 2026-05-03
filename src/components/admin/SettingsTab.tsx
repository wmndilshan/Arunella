import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function SettingsTab() {
  const { user, userData } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: userData?.name || '',
    mobile_number: userData?.mobileNumber || '',
    reg_no: userData?.regNo || '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('users')
          .select('name, mobile_number, reg_no')
          .eq('id', user.id)
          .maybeSingle();
        if (error) throw error;
        setForm({
          name: data?.name || userData?.name || '',
          mobile_number: data?.mobile_number || userData?.mobileNumber || '',
          reg_no: data?.reg_no || userData?.regNo || '',
        });
      } catch (error) {
        console.error('Error loading settings profile:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user?.id]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage('');
    try {
      const { error } = await supabase
        .from('users')
        .update({
          name: form.name,
          mobile_number: form.mobile_number || null,
          reg_no: form.reg_no || null,
        })
        .eq('id', user.id);

      if (error) throw error;
      setMessage('Settings saved successfully.');
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-900">Profile Settings</h3>
        <p className="text-sm text-gray-500 mt-1">Update your basic account information used across the dashboard.</p>
      </div>

      <form onSubmit={saveProfile} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        {loading ? (
          <div className="py-8 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#F4A228]" />
          </div>
        ) : (
          <>
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Display Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Mobile Number</label>
              <input
                type="text"
                value={form.mobile_number}
                onChange={(e) => setForm((prev) => ({ ...prev, mobile_number: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Registration Number</label>
              <input
                type="text"
                value={form.reg_no}
                onChange={(e) => setForm((prev) => ({ ...prev, reg_no: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-[#0D1B2A] text-white rounded-lg px-4 py-2.5 text-sm font-semibold hover:bg-[#1a2d45] disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
              </button>
              {message && <span className="text-sm text-gray-600">{message}</span>}
            </div>
          </>
        )}
      </form>
    </div>
  );
}
