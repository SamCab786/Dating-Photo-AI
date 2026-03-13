import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Image as ImageIcon, Wand2, ChevronLeft, AlertCircle, History, Clock, Trash2, Save, Settings2, ChevronDown, ChevronUp, Upload, X, RefreshCw, Check } from 'lucide-react';
import { Button } from '../components/UI/Button';
import { PHOTO_STYLES } from '../constants';
import { generatePhoto, enhancePrompt } from '../services/gemini';
import { uploadGeneratedImage, savePhotoRecord } from '../services/storage';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { supabase } from '../services/supabase';

const ASPECT_RATIOS = [
  { value: '1:1', label: 'Square (1:1)' },
  { value: '3:4', label: 'Portrait (3:4)' },
  { value: '4:3', label: 'Landscape (4:3)' },
  { value: '9:16', label: 'Story (9:16)' },
  { value: '16:9', label: 'Cinematic (16:9)' },
];

export const GeneratePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedStyleId, setSelectedStyleId] = useState<string>(location.state?.styleId || PHOTO_STYLES[0].id);
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('3:4');
  const [seed, setSeed] = useState<string>('');
  const [enhanceFace, setEnhanceFace] = useState(false);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);

  const selectedStyle = PHOTO_STYLES.find(s => s.id === selectedStyleId) || PHOTO_STYLES[0];

  useEffect(() => {
    const saved = localStorage.getItem('vibecast_prompt_history');
    if (saved) {
      try {
        setPromptHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse prompt history", e);
      }
    }
  }, []);

  const addToHistory = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    
    // Add to front, remove duplicates, keep max 5
    const updated = [trimmed, ...promptHistory.filter(p => p !== trimmed)].slice(0, 5);
    setPromptHistory(updated);
    localStorage.setItem('vibecast_prompt_history', JSON.stringify(updated));
  };

  const clearHistory = () => {
    setPromptHistory([]);
    localStorage.removeItem('vibecast_prompt_history');
    addToast('History cleared', 'info');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
             addToast('Image too large (max 5MB)', 'error');
             return;
        }
        
        const reader = new FileReader();
        reader.onloadend = () => {
            setReferenceImage(reader.result as string);
            addToast('Reference image added', 'success');
        };
        reader.readAsDataURL(file);
    }
  };

  const clearReferenceImage = () => {
      setReferenceImage(null);
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
        setError("Please describe yourself.");
        return;
    }
    if (user?.credits !== undefined && user.credits <= 0) {
        setError("Out of credits. Please upgrade your plan.");
        addToast("Out of credits", 'error');
        return;
    }

    addToHistory(prompt);
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      // 1. Generate Image with Gemini
      const parsedSeed = seed ? parseInt(seed, 10) : undefined;
      const options = {
        aspectRatio,
        negativePrompt: negativePrompt.trim(),
        seed: parsedSeed
      };

      // Pass referenceImage if it exists (undefined if null)
      const finalPrompt = enhanceFace ? `${prompt}, highly detailed face, perfect symmetry, sharp focus on eyes, 8k resolution portrait, flawless skin` : prompt;
      const base64Result = await generatePhoto(
          finalPrompt, 
          selectedStyle.prompt_template, 
          options, 
          referenceImage || undefined
      );

      setGeneratedImage(base64Result);
      addToast('Image generated! Auto-saving...', 'success');

      // 2. Auto-save to Supabase if user exists
      if (user && supabase) {
        setIsSaving(true);
        const publicUrl = await uploadGeneratedImage(base64Result, user.id, selectedStyle.id);
        
        if (publicUrl) {
            await savePhotoRecord(
              user.id, 
              publicUrl, 
              selectedStyle.id, 
              prompt, 
              options.negativePrompt, 
              { 
                  aspectRatio, 
                  seed: options.seed,
                  hasReferenceImage: !!referenceImage
              }
            );
            addToast('Saved to your gallery', 'success');
        } else {
            console.warn("Failed to upload image to storage");
            addToast('Could not save to cloud storage', 'error');
        }
        setIsSaving(false);
      }

    } catch (err: any) {
      setError(err.message || "Failed to generate image. Please try again.");
      addToast(err.message, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="pt-24 min-h-screen px-4 md:px-12 flex flex-col md:flex-row gap-8">
      
      {/* Left Panel: Controls */}
      <div className="w-full md:w-1/3 flex flex-col gap-6">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Browse
        </button>

        <div className="bg-[#141414] p-6 md:p-8 rounded-2xl border border-white/5 shadow-2xl">
          <h1 className="text-3xl font-light mb-8 text-white tracking-tight">Create Your Look</h1>
          
          <div className="mb-6">
            <label className="block text-gray-400 text-sm mb-2">Selected Style</label>
            <div className="flex items-center gap-4 p-4 bg-black/50 rounded-xl border border-white/10">
               <img src={selectedStyle.thumbnail_url} className="w-16 h-20 object-cover rounded-lg" alt="style" />
               <div>
                  <p className="font-medium text-white text-lg">{selectedStyle.name}</p>
                  <p className="text-sm text-gray-400 mt-1">{selectedStyle.category}</p>
               </div>
               <Button size="sm" variant="outline" className="ml-auto text-xs rounded-full" onClick={() => navigate('/')}>Change</Button>
            </div>
          </div>

          {/* Reference Image Upload */}
          <div className="mb-6">
            <label className="block text-gray-400 text-sm mb-2 font-medium flex items-center gap-2">
                Reference Photo <span className="text-xs font-normal text-gray-500">(Optional - for better likeness)</span>
            </label>
            
            {!referenceImage ? (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-32 border border-dashed border-white/20 hover:border-white/50 bg-black/20 hover:bg-black/40 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all group"
                >
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-2 group-hover:bg-white/10 transition-colors">
                        <Upload className="w-5 h-5 text-gray-400 group-hover:text-white" />
                    </div>
                    <p className="text-sm text-gray-300 font-medium">Upload a Selfie</p>
                    <p className="text-xs text-gray-500 mt-1">JPG or PNG, max 5MB</p>
                </div>
            ) : (
                <div className="relative w-full h-32 bg-black border border-white/10 rounded-xl overflow-hidden group">
                    <img src={referenceImage} alt="Reference" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                            onClick={clearReferenceImage}
                            className="bg-red-600/90 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 hover:bg-red-600"
                        >
                            <X className="w-3 h-3" /> Remove
                        </button>
                    </div>
                    <div className="absolute top-2 right-2 bg-green-500/90 text-white p-1 rounded-full shadow-lg">
                        <ImageIcon className="w-3 h-3" />
                    </div>
                </div>
            )}
            <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageUpload}
            />
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-gray-400 text-sm">Describe Yourself</label>
              <button 
                onClick={async () => {
                  if (!prompt.trim()) return;
                  setIsEnhancing(true);
                  const enhanced = await enhancePrompt(prompt);
                  setPrompt(enhanced);
                  setIsEnhancing(false);
                  addToast('Prompt magically enhanced!', 'success');
                }}
                disabled={isEnhancing || !prompt.trim()}
                className="text-xs flex items-center gap-1 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/40 hover:text-indigo-300 px-2 py-1 rounded transition-colors disabled:opacity-50"
              >
                {isEnhancing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                {isEnhancing ? 'Enhancing...' : 'Magic Enhance'}
              </button>
            </div>
            <textarea
              className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-white focus:border-white/30 transition-all outline-none resize-none h-32"
              placeholder={referenceImage ? "Describe changes (e.g., 'wearing a red dress', 'smiling more')..." : "E.g., A 28 year old man with a beard, blue eyes, wearing a denim jacket..."}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          {/* Prompt History */}
          {promptHistory.length > 0 && (
            <div className="mb-6">
               <div className="flex items-center justify-between mb-2">
                 <div className="flex items-center gap-2 text-xs text-gray-400 uppercase tracking-wider font-semibold">
                   <History className="w-3 h-3" />
                   Recent Prompts
                 </div>
                 <button 
                   onClick={clearHistory}
                   className="text-xs text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1"
                 >
                   <Trash2 className="w-3 h-3" /> Clear
                 </button>
               </div>
               <div className="flex flex-col gap-2">
                 {promptHistory.map((hist, idx) => (
                   <div 
                     key={idx}
                     onClick={() => setPrompt(hist)}
                     className="group flex items-center gap-3 p-2 rounded bg-black/50 border border-gray-800 hover:border-gray-600 cursor-pointer transition-all"
                   >
                     <Clock className="w-3 h-3 text-gray-600 group-hover:text-netflix-red transition-colors shrink-0" />
                     <p className="text-xs text-gray-300 line-clamp-1 group-hover:text-white">{hist}</p>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {/* Advanced Settings */}
          <div className="mb-6 border-t border-gray-800 pt-4">
             <button 
               onClick={() => setShowAdvanced(!showAdvanced)}
               className="flex items-center justify-between w-full text-sm font-medium text-gray-300 hover:text-white transition-colors"
             >
               <div className="flex items-center gap-2">
                 <Settings2 className="w-4 h-4" />
                 Advanced Settings
               </div>
               {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
             </button>

             {showAdvanced && (
               <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 fade-in">
                 <div>
                   <label className="block text-gray-400 text-xs mb-2 uppercase tracking-wide">Aspect Ratio</label>
                   <div className="grid grid-cols-3 gap-2">
                     {ASPECT_RATIOS.map((ratio) => (
                       <button
                         key={ratio.value}
                         onClick={() => setAspectRatio(ratio.value)}
                         className={`px-2 py-2 text-xs rounded border transition-colors ${
                           aspectRatio === ratio.value 
                             ? 'bg-netflix-red text-white border-transparent' 
                             : 'bg-black text-gray-400 border-gray-700 hover:border-gray-500'
                         }`}
                       >
                         {ratio.label}
                       </button>
                     ))}
                   </div>
                 </div>

                 <div>
                    <label className="block text-gray-400 text-xs mb-2 uppercase tracking-wide">Negative Prompt</label>
                    <textarea 
                        className="w-full bg-black border border-gray-700 rounded p-2 text-sm text-white focus:border-gray-500 transition-colors outline-none resize-none h-20"
                        placeholder="Items to exclude (e.g. glasses, hats, bright colors)..."
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                    />
                 </div>

                 <div>
                    <label className="block text-gray-400 text-xs mb-2 uppercase tracking-wide">Seed (Optional)</label>
                    <div className="flex gap-2">
                        <input 
                            type="number"
                            className="w-full bg-black border border-gray-700 rounded p-2 text-sm text-white focus:border-gray-500 transition-colors outline-none"
                            placeholder="Random seed number"
                            value={seed}
                            onChange={(e) => setSeed(e.target.value)}
                        />
                        <button 
                            onClick={() => setSeed(Math.floor(Math.random() * 1000000).toString())}
                            className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-2 rounded text-xs transition-colors border border-gray-700 flex items-center justify-center min-w-[40px]"
                            title="Randomize Seed"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>
                    </div>
                 </div>

                 <div>
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${enhanceFace ? 'bg-netflix-red border-netflix-red' : 'bg-black border-gray-700 group-hover:border-gray-500'}`}>
                            {enhanceFace && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Enhance Facial Details</span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-7">Automatically adds prompt modifiers for sharper, more detailed facial features.</p>
                 </div>
               </div>
             )}
          </div>

          {error && (
            <div className="p-4 bg-red-900/20 border-l-4 border-netflix-red rounded text-red-100 text-sm mb-6 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 text-netflix-red shrink-0" />
                <div>
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            </div>
          )}

          <Button 
            className="w-full" 
            size="lg" 
            onClick={handleGenerate}
            isLoading={isGenerating}
            disabled={!prompt}
          >
            {isGenerating ? 'Dreaming...' : `Generate (${selectedStyle.is_premium ? '2' : '1'} Credit)`}
          </Button>
          
          <p className="text-center text-xs text-gray-500 mt-4">
             AI-generated images may not be perfect. Results vary based on prompt detail.
          </p>
        </div>
      </div>

      {/* Right Panel: Preview */}
      <div className="w-full md:w-2/3 bg-[#141414] rounded-2xl border border-white/5 flex items-center justify-center p-8 min-h-[500px] relative overflow-hidden">
        
        {isGenerating && (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 backdrop-blur-md">
              <div className="w-16 h-16 rounded-full border-2 border-white/20 border-t-white animate-spin mb-6"></div>
              <p className="text-xl font-light animate-pulse text-white tracking-wide">Constructing Reality...</p>
              <p className="text-sm text-gray-500 mt-2">This may take a few seconds</p>
           </div>
        )}

        {generatedImage ? (
            <div className="relative w-full max-w-lg animate-in fade-in duration-700">
                <img src={generatedImage} alt="Generated" className="w-full rounded-xl shadow-2xl border border-white/10" />
                <div className="absolute -bottom-20 left-0 right-0 flex justify-center gap-4">
                    <Button variant="outline" className="rounded-full border-white/20" onClick={() => setGeneratedImage(null)}>Discard</Button>
                    <Button className="rounded-full bg-white text-black hover:bg-gray-200" onClick={() => navigate('/gallery')}>
                        {isSaving ? 'Saving...' : 'View in Gallery'}
                    </Button>
                </div>
                {isSaving && (
                    <div className="absolute top-4 right-4 bg-black/70 px-3 py-1 rounded text-xs flex items-center gap-2 text-white">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        Syncing to cloud...
                    </div>
                )}
            </div>
        ) : (
            <div className="text-center text-gray-600">
                <div className="w-24 h-24 bg-gray-800 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Wand2 className="w-10 h-10 text-gray-500" />
                </div>
                <h3 className="text-xl font-medium mb-2">Ready to Create</h3>
                <p className="max-w-xs mx-auto">Select a style, upload a reference (optional), and describe yourself to generate your perfect dating photo.</p>
            </div>
        )}

        {/* Background Ambient Effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-white blur-[150px] opacity-[0.02] pointer-events-none" />
      </div>
    </div>
  );
};