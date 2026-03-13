import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Info, Plus, Check, Zap } from 'lucide-react';
import { PHOTO_STYLES } from '../constants';
import { Button } from '../components/UI/Button';
import { CATEGORIES, PhotoStyle } from '../types';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [featuredStyle, setFeaturedStyle] = useState<PhotoStyle>(PHOTO_STYLES[0]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (userInteracted) return;

    const interval = setInterval(() => {
      setFeaturedStyle(prev => {
        const currentIndex = PHOTO_STYLES.findIndex(s => s.id === prev.id);
        const nextIndex = (currentIndex + 1) % PHOTO_STYLES.length;
        return PHOTO_STYLES[nextIndex];
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [userInteracted]);

  const filteredStyles = activeCategory === 'all' 
    ? PHOTO_STYLES 
    : PHOTO_STYLES.filter(s => s.category === activeCategory);

  const handleStyleClick = (style: PhotoStyle) => {
    setUserInteracted(true);
    if (featuredStyle.id === style.id) return;
    
    setIsTransitioning(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Preload image logic
    const img = new Image();
    img.src = style.thumbnail_url;
    
    // Ensure we show the scanning effect for at least 600ms for UX,
    // but also wait for image to load if it takes longer.
    const minTimePromise = new Promise(resolve => setTimeout(resolve, 600));
    const imageLoadPromise = new Promise(resolve => {
        img.onload = resolve;
        img.onerror = resolve; // Continue even if error to avoid stuck state
    });

    Promise.all([minTimePromise, imageLoadPromise]).then(() => {
        setFeaturedStyle(style);
        // Small buffer to allow React to render the new image
        setTimeout(() => {
            setIsTransitioning(false);
        }, 100);
    });
  };

  return (
    <div className="relative pb-20">
      {/* Hero Section */}
      <div className="relative pt-32 pb-16 px-4 md:px-12 w-full bg-[#0a0a0a]">
        <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-light mb-6 tracking-tight text-white">
                Elevate your <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">digital presence</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto font-light">
                Generate photorealistic, high-quality dating profile pictures using advanced AI. Select a style, describe yourself, and stand out.
            </p>
            <div className="flex justify-center gap-4">
                <Button 
                    size="lg" 
                    className="bg-white text-black hover:bg-gray-200 font-medium px-8 rounded-full"
                    onClick={() => navigate('/generate')}
                >
                    Start Generating
                </Button>
                <Button 
                    size="lg" 
                    variant="outline"
                    className="rounded-full border-white/20 hover:bg-white/5"
                    onClick={() => {
                        document.getElementById('styles-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                >
                    Browse Styles
                </Button>
            </div>
        </div>
      </div>

      {/* Categories & Rows */}
      <div id="styles-section" className="relative z-10 px-4 md:px-12 py-12 space-y-12 max-w-7xl mx-auto">
        
        {/* Category Filter */}
        <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar">
            {CATEGORIES.map(cat => (
                <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                        activeCategory === cat.id 
                        ? 'bg-white text-black' 
                        : 'bg-[#141414] text-gray-400 hover:text-white border border-white/10 hover:border-white/30'
                    }`}
                >
                    {cat.label}
                </button>
            ))}
        </div>

        {/* Style Row */}
        <div>
          <h2 className="text-2xl font-light mb-6 text-white flex items-center gap-2">
            Trending Styles 
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredStyles.map((style) => {
              return (
                <div 
                  key={style.id} 
                  className="aspect-[3/4] relative rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden bg-[#141414] border border-white/5 hover:border-white/20"
                  onClick={() => navigate('/generate', { state: { styleId: style.id } })}
                >
                  <img 
                    src={style.thumbnail_url} 
                    alt={style.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                    <h3 className="font-medium text-white text-lg">{style.name}</h3>
                    <p className="text-sm text-gray-300 mt-1 line-clamp-2">{style.description}</p>
                    <div className="mt-4">
                       <div className="inline-flex items-center justify-center bg-white text-black px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                          Use Style
                       </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Second Row */}
        <div>
          <h2 className="text-2xl font-light mb-6 text-white">New Releases</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[...filteredStyles].reverse().map((style) => (
               <div 
               key={`new-${style.id}`} 
               className="aspect-[3/4] relative rounded-xl cursor-pointer transition-all duration-300 group overflow-hidden bg-[#141414] border border-white/5 hover:border-white/20"
               onClick={() => navigate('/generate', { state: { styleId: style.id } })}
             >
               <img 
                 src={style.thumbnail_url} 
                 alt={style.name} 
                 className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
               />
               <div className="absolute top-3 right-3 bg-white text-black text-[10px] font-bold px-2 py-1 rounded-full shadow-md uppercase tracking-wider">NEW</div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <h3 className="font-medium text-white text-lg">{style.name}</h3>
                  <div className="mt-4">
                     <div className="inline-flex items-center justify-center bg-white text-black px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                        Use Style
                     </div>
                  </div>
                </div>
             </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};