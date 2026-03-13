import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, AlertCircle } from 'lucide-react';
import { Button } from '../components/UI/Button';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../services/supabase';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { initialize } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Basic validation
      if (file.size > 2 * 1024 * 1024) {
        setError("File size must be less than 2MB");
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const clearAvatar = () => {
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!supabase) {
        // Demo mode simulation
        await new Promise(resolve => setTimeout(resolve, 1000));
        await initialize(); // Load mock user
        navigate('/');
        return;
      }

      if (isLogin) {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
      } else {
        // Sign Up
        const { data, error: authError } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            data: {
              full_name: email.split('@')[0] // Default name derived from email
            }
          }
        });

        if (authError) throw authError;

        // Handle Avatar Upload if user was created and file exists
        if (data.user && avatarFile) {
          const fileExt = avatarFile.name.split('.').pop();
          const fileName = `${data.user.id}-${Date.now()}.${fileExt}`;
          
          const { error: uploadError } = await supabase.storage
            .from('user-avatars')
            .upload(fileName, avatarFile);

          if (!uploadError) {
            const { data: { publicUrl } } = supabase.storage
              .from('user-avatars')
              .getPublicUrl(fileName);

            await supabase
              .from('profiles')
              .update({ avatar_url: publicUrl })
              .eq('id', data.user.id);
          } else {
            console.error("Avatar upload failed:", uploadError);
            // We don't stop the flow here, the user is created, just without avatar
          }
        }
      }

      await initialize();
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    clearAvatar();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative flex items-center justify-center">
      {/* Header */}
      <div className="absolute top-0 left-0 p-6 md:p-12 w-full flex justify-between items-center z-10">
         <div className="text-white font-bold text-2xl tracking-tighter flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-black rounded-full" />
            </div>
            VibeCast
         </div>
      </div>

      {/* Auth Card */}
      <div className="relative z-10 bg-[#141414] p-8 md:p-12 rounded-2xl w-full max-w-md flex flex-col justify-center border border-white/10 shadow-2xl">
        <h2 className="text-3xl font-light mb-8 text-white tracking-tight">{isLogin ? 'Welcome back' : 'Create account'}</h2>
        
        {error && (
            <div className="mb-6 p-4 bg-red-900/20 border-l-4 border-netflix-red rounded text-red-100 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-netflix-red shrink-0" />
                <div>
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
            <div>
                <input 
                    type="email" 
                    placeholder="Email address" 
                    className="w-full bg-transparent text-white rounded-xl px-4 py-3 outline-none border border-white/20 focus:border-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                />
            </div>
            <div>
                <input 
                    type="password" 
                    placeholder="Password" 
                    className="w-full bg-transparent text-white rounded-xl px-4 py-3 outline-none border border-white/20 focus:border-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    required
                />
            </div>

            {!isLogin && (
              <div className="mt-4">
                <label className="block text-gray-400 text-sm mb-2">Profile Picture <span className="text-gray-500 text-xs">(Optional)</span></label>
                {!avatarPreview ? (
                  <label 
                    className={`w-full h-24 border-2 border-dashed border-gray-600 rounded bg-gray-800/50 flex flex-col items-center justify-center transition-all group ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-800 hover:border-gray-400 cursor-pointer'}`}
                  >
                    <div className="flex flex-col items-center">
                        <Upload className="w-6 h-6 text-gray-400 group-hover:text-gray-200 mb-2 transition-colors" />
                        <span className="text-xs text-gray-400 group-hover:text-gray-200 transition-colors font-medium">Click to upload photo</span>
                    </div>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/png, image/jpeg, image/gif"
                      onChange={handleFileChange}
                      disabled={loading}
                    />
                  </label>
                ) : (
                  <div className="flex items-center gap-4 bg-gray-800 p-3 rounded border border-gray-600">
                    <div className="relative w-16 h-16 shrink-0">
                        <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover rounded-full border border-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-300 truncate font-medium">{avatarFile?.name}</p>
                        <p className="text-xs text-gray-500">{(avatarFile?.size ? (avatarFile.size / 1024 / 1024).toFixed(2) : 0)} MB</p>
                    </div>
                    <button 
                      type="button"
                      onClick={clearAvatar}
                      disabled={loading}
                      className="text-gray-400 hover:text-white p-2 hover:bg-gray-700 rounded-full transition-colors"
                      title="Remove image"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            )}
            
            <Button 
                type="submit" 
                className="w-full py-3 mt-6 font-medium text-base rounded-xl bg-white text-black hover:bg-gray-200" 
                isLoading={loading}
                disabled={loading}
            >
                {isLogin ? 'Sign In' : 'Continue'}
            </Button>

            <div className="flex justify-between text-gray-400 text-sm mt-2">
                <label className="flex items-center gap-1 cursor-pointer">
                    <input type="checkbox" className="accent-gray-500" disabled={loading} /> Remember me
                </label>
                <a href="#" className="hover:underline">Need help?</a>
            </div>
        </form>

        <div className="mt-8 text-gray-400 text-sm text-center">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button 
                type="button"
                onClick={toggleMode}
                disabled={loading}
                className="text-white hover:underline ml-2 disabled:opacity-50 disabled:no-underline font-medium"
            >
                {isLogin ? 'Sign up' : 'Sign in'}
            </button>
        </div>
      </div>
    </div>
  );
};