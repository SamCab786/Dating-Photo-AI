import React, { useState, useEffect, useRef } from 'react';
import { Download, Share2, Heart, MoreVertical, AlertCircle, RefreshCw, X, SlidersHorizontal, Trash2 } from 'lucide-react';
import { Skeleton } from '../components/UI/Skeleton';
import { supabase } from '../services/supabase';
import { useAuthStore } from '../store/authStore';
import { GeneratedPhoto } from '../types';
import { PHOTO_STYLES } from '../constants';
import { useToastStore } from '../store/toastStore';

interface GalleryItemProps {
    photo: GeneratedPhoto & { styleName?: string };
    onDownload: (url: string, id: string, filter?: string) => void;
    isDownloading: boolean;
    onClick: () => void;
}

const GalleryItem: React.FC<GalleryItemProps> = ({ photo, onDownload, isDownloading, onClick }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const { addToast } = useToastStore();

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'My VibeCast Photo',
                    text: 'Check out my AI generated photo!',
                    url: photo.image_url
                });
                addToast('Opened share menu', 'info');
            } catch (err) {
                // User cancelled or not supported
            }
        } else {
            // Fallback copy to clipboard
            navigator.clipboard.writeText(photo.image_url);
            addToast('Link copied to clipboard', 'success');
        }
    };

    return (
        <div className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-[#141414] border border-white/5 hover:border-white/20 transition-all cursor-pointer" onClick={onClick}>
            {!imageLoaded && <Skeleton className="absolute inset-0 w-full h-full" />}
            <img 
                loading="lazy" 
                src={photo.image_url} 
                alt={photo.prompt} 
                onLoad={() => setImageLoaded(true)}
                className={`w-full h-full object-cover transition-all duration-700 ${imageLoaded ? 'opacity-100 group-hover:scale-105' : 'opacity-0'}`} 
            />
            
            {/* Overlay Actions */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-opacity flex flex-col justify-between p-4 ${imageLoaded ? 'opacity-0 group-hover:opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="flex justify-end">
                    <button className="p-2 rounded-full hover:bg-white/10 text-white transition-colors">
                        <MoreVertical className="w-4 h-4" />
                    </button>
                </div>
                
                <div>
                    <p className="text-sm font-medium text-white mb-4 truncate">{photo.styleName || 'Custom Style'}</p>
                    <div className="flex gap-2">
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onDownload(photo.image_url, photo.id);
                            }}
                            disabled={isDownloading}
                            className="flex-1 bg-white text-black py-2 rounded-full text-xs font-medium flex items-center justify-center gap-1 hover:bg-gray-200 transition-colors disabled:opacity-70 disabled:cursor-wait"
                        >
                            {isDownloading ? (
                                <span className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                            ) : (
                                <Download className="w-3 h-3" />
                            )} 
                            {isDownloading ? 'Saving' : 'Save'}
                        </button>
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                handleShare();
                            }}
                            className="p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors backdrop-blur-md"
                        >
                            <Share2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const GalleryPage: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [isLoading, setIsLoading] = useState(true);
  const [photos, setPhotos] = useState<(GeneratedPhoto & { styleName?: string })[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Lightbox state
  const [selectedPhoto, setSelectedPhoto] = useState<(GeneratedPhoto & { styleName?: string }) | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('none');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (id: string) => {
      if (!confirm("Are you sure you want to delete this photo?")) return;
      
      setIsDeleting(true);
      try {
          if (supabase) {
              const { error } = await supabase.from('generated_photos').delete().eq('id', id);
              if (error) throw error;
          }
          setPhotos(prev => prev.filter(p => p.id !== id));
          setSelectedPhoto(null);
          addToast('Photo deleted', 'success');
      } catch (err) {
          console.error("Delete error", err);
          addToast('Failed to delete photo', 'error');
      } finally {
          setIsDeleting(false);
      }
  };

  const FILTERS = [
    { id: 'none', label: 'Normal', css: 'none' },
    { id: 'bw', label: 'B&W', css: 'grayscale(100%) contrast(120%)' },
    { id: 'sepia', label: 'Vintage', css: 'sepia(80%) contrast(110%) brightness(90%)' },
    { id: 'cinematic', label: 'Cinematic', css: 'contrast(120%) saturate(130%) brightness(90%)' },
    { id: 'cyberpunk', label: 'Cyberpunk', css: 'hue-rotate(180deg) saturate(200%) contrast(120%)' },
  ];

  const fetchPhotos = async () => {
    if (!user || !supabase) return;
    
    setIsLoading(true);
    setError(null);
    try {
        const { data, error: fetchError } = await supabase
            .from('generated_photos')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (fetchError) throw fetchError;

        // Map style names
        const enrichedData = data?.map(photo => ({
            ...photo,
            styleName: PHOTO_STYLES.find(s => s.id === photo.styleid)?.name
        })) || [];

        setPhotos(enrichedData as any);
    } catch (err: any) {
        console.error("Fetch error", err);
        setError("Failed to load your gallery.");
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    // If we have a supabase client, fetch real data. 
    // Otherwise we might show empty state or handle demo mode differently.
    if (supabase && user) {
        fetchPhotos();
    } else {
        setIsLoading(false);
    }
  }, [user]);

  const handleDownload = async (imageUrl: string, imageId: string, filterCss: string = 'none') => {
    setDownloadingId(imageId);
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      // If no filter, download directly
      if (filterCss === 'none') {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `vibecast-${imageId}.jpg`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
      } else {
          // Apply filter using canvas
          const img = new Image();
          const url = window.URL.createObjectURL(blob);
          
          await new Promise((resolve, reject) => {
              img.onload = resolve;
              img.onerror = reject;
              img.src = url;
          });

          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
              ctx.filter = filterCss;
              ctx.drawImage(img, 0, 0);
              
              const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
              const link = document.createElement('a');
              link.href = dataUrl;
              link.download = `vibecast-${imageId}-filtered.jpg`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
          }
          window.URL.revokeObjectURL(url);
      }
      addToast('Image downloaded successfully', 'success');
    } catch (error) {
      console.error('Error downloading image:', error);
      window.open(imageUrl, '_blank');
      addToast('Opened in new tab', 'info');
    } finally {
        setDownloadingId(null);
    }
  };

  return (
    <div className="pt-24 px-4 md:px-12 min-h-screen max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-light flex items-center gap-2 tracking-tight text-white">
            My Gallery
            {!isLoading && (
                <button 
                    onClick={fetchPhotos} 
                    className="p-1 hover:bg-white/10 rounded-full transition-colors"
                    title="Refresh"
                >
                    <RefreshCw className="w-5 h-5 text-gray-500" />
                </button>
            )}
        </h1>
        <div className="flex gap-2">
            {photos.length > 0 && (
                <button 
                    onClick={async () => {
                        for (const photo of photos) {
                            await handleDownload(photo.image_url, photo.id);
                            // Small delay to prevent browser blocking multiple downloads
                            await new Promise(r => setTimeout(r, 500));
                        }
                    }}
                    className="bg-white hover:bg-gray-200 text-black text-sm rounded-full px-5 py-2 font-medium transition-colors flex items-center gap-2"
                >
                    <Download className="w-4 h-4" /> Download All
                </button>
            )}
            <select className="bg-[#141414] border border-white/10 text-white text-sm rounded-full px-4 py-2 outline-none">
                <option>Most Recent</option>
                <option>Favorites</option>
            </select>
        </div>
      </div>

      {error && (
          <div className="bg-red-900/20 border border-red-800 text-red-200 p-4 rounded mb-8 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              {error}
          </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {isLoading ? (
            // Skeleton Loading State
            Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl overflow-hidden">
                    <Skeleton className="w-full h-full" />
                </div>
            ))
        ) : photos.length > 0 ? (
            // Photo Grid
            photos.map((photo) => (
                <GalleryItem 
                    key={photo.id} 
                    photo={photo} 
                    onDownload={handleDownload}
                    isDownloading={downloadingId === photo.id}
                    onClick={() => {
                        setSelectedPhoto(photo);
                        setActiveFilter('none');
                    }}
                />
            ))
        ) : (
            // Empty State
            <div className="col-span-full py-24 flex flex-col items-center justify-center text-gray-500 bg-[#141414] rounded-2xl border border-white/5">
                <Heart className="w-12 h-12 mb-4 text-gray-700" />
                <h3 className="text-2xl font-light text-white mb-2">No photos yet</h3>
                <p className="mb-8 max-w-sm text-center font-light text-gray-400">Start generating photos to fill your personal gallery with amazing shots.</p>
                <button 
                    onClick={() => window.location.hash = '#/generate'} 
                    className="bg-white text-black px-8 py-3 rounded-full font-medium hover:bg-gray-200 transition-colors"
                >
                    Create First Photo
                </button>
            </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedPhoto && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 md:p-12">
              <button 
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-6 right-6 p-2 bg-gray-800/50 hover:bg-gray-700 rounded-full text-white transition-colors z-10"
              >
                  <X className="w-6 h-6" />
              </button>

              <div className="flex flex-col md:flex-row gap-8 w-full max-w-6xl h-full md:h-auto max-h-full">
                  {/* Image Preview */}
                  <div className="flex-1 flex items-center justify-center min-h-0 relative">
                      <img 
                          src={selectedPhoto.image_url} 
                          alt={selectedPhoto.prompt}
                          className="max-w-full max-h-full object-contain rounded shadow-2xl transition-all duration-300"
                          style={{ filter: FILTERS.find(f => f.id === activeFilter)?.css || 'none' }}
                      />
                  </div>

                  {/* Sidebar Controls */}
                  <div className="w-full md:w-80 flex flex-col gap-6 bg-gray-900/80 p-6 rounded-lg border border-gray-800 overflow-y-auto">
                      <div>
                          <h3 className="text-xl font-bold text-white mb-1">{selectedPhoto.styleName || 'Custom Style'}</h3>
                          <p className="text-xs text-gray-400">{new Date(selectedPhoto.created_at).toLocaleDateString()}</p>
                      </div>

                      <div>
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Prompt Details</label>
                          <p className="text-sm text-gray-300 bg-black/50 p-3 rounded border border-gray-800 leading-relaxed">
                              {selectedPhoto.prompt}
                          </p>
                      </div>

                      <div>
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <SlidersHorizontal className="w-4 h-4" />
                              Apply Filter
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                              {FILTERS.map(filter => (
                                  <button
                                      key={filter.id}
                                      onClick={() => setActiveFilter(filter.id)}
                                      className={`py-2 px-3 text-xs font-medium rounded border transition-all ${
                                          activeFilter === filter.id 
                                              ? 'bg-netflix-red text-white border-transparent' 
                                              : 'bg-black text-gray-400 border-gray-700 hover:border-gray-500'
                                      }`}
                                  >
                                      {filter.label}
                                  </button>
                              ))}
                          </div>
                      </div>

                      <div className="mt-auto pt-6 border-t border-gray-800 flex flex-col gap-3">
                          <button 
                              onClick={() => handleDelete(selectedPhoto.id)}
                              disabled={isDeleting}
                              className="w-full bg-red-900/20 text-red-500 py-3 rounded font-bold flex items-center justify-center gap-2 hover:bg-red-900/40 border border-red-900/50 transition-colors disabled:opacity-70 mb-2"
                          >
                              {isDeleting ? (
                                  <span className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"/>
                              ) : (
                                  <Trash2 className="w-4 h-4" />
                              )}
                              Delete Photo
                          </button>

                          <button 
                              onClick={() => handleDownload(selectedPhoto.image_url, selectedPhoto.id, FILTERS.find(f => f.id === activeFilter)?.css)}
                              disabled={downloadingId === selectedPhoto.id}
                              className="w-full bg-white text-black py-3 rounded font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors disabled:opacity-70"
                          >
                              {downloadingId === selectedPhoto.id ? (
                                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                              ) : (
                                  <Download className="w-4 h-4" />
                              )}
                              Download {activeFilter !== 'none' ? 'with Filter' : ''}
                          </button>
                          
                          <button 
                              className="w-full bg-transparent text-white py-3 rounded font-bold flex items-center justify-center gap-2 hover:bg-gray-800 border border-gray-700 transition-colors"
                              onClick={() => {
                                  if (navigator.share) {
                                      navigator.share({
                                          title: 'My VibeCast Photo',
                                          url: selectedPhoto.image_url
                                      });
                                  } else {
                                      navigator.clipboard.writeText(selectedPhoto.image_url);
                                      addToast('Link copied to clipboard', 'success');
                                  }
                              }}
                          >
                              <Share2 className="w-4 h-4" />
                              Share Link
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};