import { useEffect, useState } from 'react';
import { Loader2, Star, StarOff, Trash2 } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function GalleryManagementTab() {
  const { userData } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const canManage = userData?.role === 'admin' || userData?.role === 'cic';

  const loadItems = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('gallery_items')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error loading gallery items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const toggleFeatured = async (id: string, nextValue: boolean) => {
    try {
      const { error } = await supabase.from('gallery_items').update({ is_featured: nextValue }).eq('id', id);
      if (error) throw error;
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, is_featured: nextValue } : item)));
    } catch (error) {
      console.error('Error updating featured flag:', error);
      alert('Could not update featured flag.');
    }
  };

  const deleteItem = async (item: any) => {
    if (!window.confirm('Delete this gallery image?')) return;

    try {
      const { error: storageError } = await supabase.storage.from('gallery').remove([item.image_path]);
      if (storageError) throw storageError;

      const { error: rowError } = await supabase.from('gallery_items').delete().eq('id', item.id);
      if (rowError) throw rowError;

      setItems((prev) => prev.filter((entry) => entry.id !== item.id));
    } catch (error) {
      console.error('Error deleting gallery image:', error);
      alert('Could not delete image.');
    }
  };

  if (!canManage) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center text-gray-500">
        You can view the gallery at the public Gallery page.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-bold text-gray-900">Gallery Management</h3>
        <p className="text-sm text-gray-500 mt-1">Upload new media from the public Gallery page and manage featured/deletion here.</p>
      </div>

      {loading ? (
        <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#F4A228]" />
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm text-center text-sm text-gray-500">
          No gallery items found.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item) => (
            <article key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <img src={item.image_url} alt={item.title} className="h-44 w-full object-cover" />
              <div className="p-4">
                <div className="font-semibold text-gray-900 truncate">{item.title}</div>
                <div className="text-xs text-gray-500 mt-1">{item.program_year} • {item.category}</div>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => toggleFeatured(item.id, !item.is_featured)}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-700"
                  >
                    {item.is_featured ? <StarOff className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
                    {item.is_featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    onClick={() => deleteItem(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
