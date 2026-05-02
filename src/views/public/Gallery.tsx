import { useEffect, useMemo, useState } from 'react';
import { Loader2, Upload, Trash2, ImagePlus } from 'lucide-react';
import { cn } from '../../lib/utils';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type { GalleryItem } from '../../types';

const FILTERS = ['All', '2026', '2025', 'Musical Shows', 'School Visits', 'Dramas'];
const CATEGORY_OPTIONS: Array<{ label: string; value: GalleryItem['category'] }> = [
  { label: 'Musical Shows', value: 'musical-shows' },
  { label: 'School Visits', value: 'school-visits' },
  { label: 'Dramas', value: 'dramas' },
  { label: 'Other', value: 'other' },
];

const FILTER_TO_CATEGORY: Record<string, GalleryItem['category'] | null> = {
  All: null,
  'Musical Shows': 'musical-shows',
  'School Visits': 'school-visits',
  Dramas: 'dramas',
  '2026': null,
  '2025': null,
};

const ALLOWED_UPLOAD_ROLES = new Set(['admin', 'cic']);

const buildSafeFileName = (name: string) =>
  name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9.-]/g, '');

type UploadForm = {
  title: string;
  description: string;
  programYear: string;
  category: GalleryItem['category'];
};

const formatCategory = (category: GalleryItem['category']) => {
  switch (category) {
    case 'musical-shows':
      return 'Musical Shows';
    case 'school-visits':
      return 'School Visits';
    case 'dramas':
      return 'Dramas';
    default:
      return 'Other';
  }
};

export default function Gallery() {
  const { user, userData } = useAuth();
  const [activeFilter, setActiveFilter] = useState('All');
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [uploadForm, setUploadForm] = useState<UploadForm>({
    title: '',
    description: '',
    programYear: '2026',
    category: 'other',
  });

  const canUpload = !!user && !!userData && ALLOWED_UPLOAD_ROLES.has(userData.role);

  const fetchGalleryItems = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('gallery_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems((data || []) as GalleryItem[]);
    } catch (error) {
      console.error('Error fetching gallery items:', error);
      setMessage('Unable to load gallery right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGalleryItems();
  }, []);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'All') return items;

    if (/^\d{4}$/.test(activeFilter)) {
      return items.filter(item => item.program_year === activeFilter);
    }

    const category = FILTER_TO_CATEGORY[activeFilter];
    if (!category) return items;
    return items.filter(item => item.category === category);
  }, [activeFilter, items]);

  const resetUploadForm = () => {
    setSelectedFile(null);
    setUploadForm({
      title: '',
      description: '',
      programYear: '2026',
      category: 'other',
    });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUpload || !user) {
      setMessage('You do not have permission to upload images.');
      return;
    }
    if (!selectedFile) {
      setMessage('Please choose an image file first.');
      return;
    }

    setUploading(true);
    setMessage('Uploading...');

    const extension = selectedFile.name.split('.').pop() || 'jpg';
    const baseName = buildSafeFileName(selectedFile.name.replace(/\.[^.]+$/, '')) || 'gallery-image';
    const objectPath = `${uploadForm.programYear}/${Date.now()}-${baseName}.${extension}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('gallery')
        .upload(objectPath, selectedFile, {
          upsert: false,
          contentType: selectedFile.type,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('gallery')
        .getPublicUrl(objectPath);

      const { error: insertError } = await supabase.from('gallery_items').insert([
        {
          title: uploadForm.title,
          description: uploadForm.description || null,
          program_year: uploadForm.programYear,
          category: uploadForm.category,
          image_path: objectPath,
          image_url: publicUrlData.publicUrl,
          created_by: user.id,
        },
      ]);

      if (insertError) {
        await supabase.storage.from('gallery').remove([objectPath]);
        throw insertError;
      }

      setMessage('Image uploaded successfully.');
      resetUploadForm();
      await fetchGalleryItems();
    } catch (error) {
      console.error('Error uploading image:', error);
      setMessage('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!canUpload) return;
    if (!window.confirm('Delete this gallery item?')) return;

    try {
      const { error: removeFileError } = await supabase.storage
        .from('gallery')
        .remove([item.image_path]);

      if (removeFileError) throw removeFileError;

      const { error: deleteRowError } = await supabase
        .from('gallery_items')
        .delete()
        .eq('id', item.id);

      if (deleteRowError) throw deleteRowError;

      setMessage('Image deleted.');
      await fetchGalleryItems();
    } catch (error) {
      console.error('Error deleting image:', error);
      setMessage('Failed to delete image.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 w-full">
      <div className="mb-10">
        <h1 className="text-4xl font-black font-serif text-gray-900 mb-2">Gallery & Events Archive</h1>
        <p className="text-gray-500">17 years of moments, memories and impact</p>
      </div>

      {canUpload && (
        <form onSubmit={handleUpload} className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ImagePlus className="w-5 h-5 text-[#E05C1A]" /> Upload Gallery Image
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              type="text"
              value={uploadForm.title}
              onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Image title"
              className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
            />
            <select
              value={uploadForm.programYear}
              onChange={(e) => setUploadForm(prev => ({ ...prev, programYear: e.target.value }))}
              className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
            >
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>
            <select
              value={uploadForm.category}
              onChange={(e) => setUploadForm(prev => ({ ...prev, category: e.target.value as GalleryItem['category'] }))}
              className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
            >
              {CATEGORY_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <input
              required
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="border border-gray-300 rounded-xl px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#0D1B2A] file:px-3 file:py-1.5 file:text-white"
            />
            <textarea
              value={uploadForm.description}
              onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Short description (optional)"
              rows={3}
              className="md:col-span-2 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-[#0D1B2A] focus:border-[#0D1B2A]"
            />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D1B2A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1a2d45] disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
            </button>
            {message && <span className="text-sm text-gray-600">{message}</span>}
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2 mb-10">
        {FILTERS.map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={cn(
              "px-5 py-2 rounded-full text-sm font-medium transition-colors border",
              activeFilter === filter 
                ? "bg-[#0D1B2A] text-white border-[#0D1B2A]" 
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#F4A228] mb-3" />
          Loading gallery...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">🖼️</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No gallery items yet</h3>
          <p className="text-gray-500">Upload your first images to showcase program moments.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map(item => (
            <article key={item.id} className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <img
                src={item.image_url}
                alt={item.title}
                loading="lazy"
                className="h-56 w-full object-cover"
              />
              <div className="p-4">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <h3 className="font-bold text-gray-900 truncate">{item.title}</h3>
                  <span className="text-[11px] font-bold px-2 py-1 rounded-full bg-[#F4A228]/15 text-[#E05C1A]">
                    {item.program_year}
                  </span>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5rem]">{item.description || 'No description'}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-600">{formatCategory(item.category)}</span>
                  {canUpload && (
                    <button
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
