import React, { useState, useEffect } from 'react';
import { supabase } from '../../config/supabase';
import { Loader2, Image as ImageIcon, X, Maximize2, Calendar, MapPin } from 'lucide-react';

interface GalleryItem {
  id: string;
  url: string;
  title: string;
  event: string;
  date: string;
  location: string;
  category: string;
}

export default function Gallery() {
  const [images, setImages] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchImages();
  }, []);

  async function fetchImages() {
    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error('Error fetching gallery:', error);
    } finally {
      setLoading(false);
    }
  }

  const categories = ['All', ...new Array(0).concat(...new Set(images.map(img => img.category)))];
  const filteredImages = filter === 'All' 
    ? images 
    : images.filter(img => img.category === filter);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-slate-900 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Curating gallery...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
            Our Gallery
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Capturing moments of growth, learning, and community across our various programs and events.
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                filter === cat
                  ? 'bg-slate-900 text-white shadow-lg'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredImages.map((image) => (
            <div
              key={image.id}
              className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={image.url}
                  alt={image.title}
                  className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <h3 className="text-white font-bold text-xl mb-2">{image.title}</h3>
                <div className="flex items-center text-slate-200 text-sm mb-4">
                  <Calendar className="w-4 h-4 mr-2" />
                  {image.date}
                </div>
                <button
                  onClick={() => setSelectedImage(image)}
                  className="w-full py-2 bg-white text-slate-900 rounded-xl font-bold flex items-center justify-center hover:bg-slate-100 transition-colors"
                >
                  <Maximize2 className="w-4 h-4 mr-2" />
                  View Full Size
                </button>
              </div>
            </div>
          ))}
        </div>

        {images.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <ImageIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No photos yet</h3>
            <p className="text-slate-500">Check back soon for updates from our latest events.</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-sm">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 p-2 text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-8 h-8" />
          </button>
          
          <div className="max-w-5xl w-full flex flex-col items-center">
            <img
              src={selectedImage.url}
              alt={selectedImage.title}
              className="max-h-[70vh] w-auto object-contain rounded-lg shadow-2xl mb-8"
            />
            
            <div className="text-center text-white max-w-2xl">
              <h2 className="text-3xl font-bold mb-4">{selectedImage.title}</h2>
              <div className="flex flex-wrap justify-center gap-6 text-slate-300">
                <div className="flex items-center capitalize">
                  <MapPin className="w-5 h-5 mr-2 text-slate-400" />
                  {selectedImage.location || 'Main Campus'}
                </div>
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-slate-400" />
                  {selectedImage.date}
                </div>
              </div>
              {selectedImage.event && (
                <p className="mt-6 text-slate-400 italic">
                  Event: {selectedImage.event}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
