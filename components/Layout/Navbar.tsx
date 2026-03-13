import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Camera, User, LogOut, Bell, Sparkles, X, Check } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useToastStore } from '../../store/toastStore';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuthStore();
  const { addToast } = useToastStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Browse Styles', path: '/' },
    { name: 'My Gallery', path: '/gallery' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-colors duration-300 ${isScrolled ? 'bg-[#0a0a0a]/90 backdrop-blur-md border-b border-white/5' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-white font-bold text-xl tracking-tighter flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-black rounded-full" />
            </div>
            VibeCast
          </Link>
          
          <div className="hidden md:flex gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm transition-colors ${
                  location.pathname === link.path ? 'text-white font-bold' : 'text-gray-300 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button 
             onClick={() => setShowPricing(true)}
             className="hidden md:flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-all border border-white/10"
          >
             <Sparkles className="w-4 h-4 text-yellow-400" />
             <span>{user?.credits || 0} Credits</span>
          </button>
          
          <Bell className="w-5 h-5 text-white cursor-pointer hover:text-gray-300" />
          
          <div className="group relative flex items-center gap-2 cursor-pointer">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-white/20 group-hover:border-white transition-all">
              <img src={user?.avatar_url || "https://picsum.photos/200"} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            
            <div className="absolute right-0 top-full mt-2 w-48 bg-[#141414] border border-white/10 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right">
              <div className="py-2">
                <div className="px-4 py-2 border-b border-white/5 mb-2">
                   <p className="text-xs text-gray-400">Signed in as</p>
                   <p className="text-sm text-white truncate font-medium">{user?.email}</p>
                </div>
                <Link to="/settings" className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                  Account Settings
                </Link>
                <div className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer" onClick={() => signOut()}>
                  Sign out of VibeCast
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Pricing Modal */}
      {showPricing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
              <div className="bg-[#141414] w-full max-w-4xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200">
                  <button 
                      onClick={() => setShowPricing(false)}
                      className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-white/10 rounded-full text-white transition-colors z-10"
                  >
                      <X className="w-5 h-5" />
                  </button>
                  
                  <div className="p-8 md:p-12 text-center border-b border-white/5">
                      <h2 className="text-3xl md:text-4xl font-light mb-4 tracking-tight text-white">Upgrade Your Vibe</h2>
                      <p className="text-gray-400 max-w-xl mx-auto font-light">Get more credits to generate high-quality, photorealistic dating profile pictures. Stand out from the crowd.</p>
                  </div>
                      
                  <div className="grid md:grid-cols-3 gap-6 text-left p-8 md:p-12 bg-[#0a0a0a]">
                      {/* Basic Plan */}
                      <div className="bg-[#141414] border border-white/5 rounded-xl p-6 hover:border-white/20 transition-colors flex flex-col">
                          <h3 className="text-xl font-medium text-white mb-2">Starter</h3>
                          <div className="text-3xl font-light text-white mb-4">$4.99<span className="text-sm text-gray-500 font-normal"> / one-time</span></div>
                          <ul className="space-y-3 mb-8 text-sm text-gray-300 flex-1">
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> 20 Credits</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Standard Styles</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> 720p Resolution</li>
                          </ul>
                          <button 
                              onClick={() => { addToast('Payment integration coming soon!', 'info'); setShowPricing(false); }}
                              className="w-full py-3 rounded-full bg-white hover:bg-gray-200 text-black font-medium transition-colors"
                          >
                              Buy Now
                          </button>
                      </div>

                      {/* Pro Plan */}
                      <div className="bg-gradient-to-b from-indigo-900/20 to-[#141414] border border-indigo-500/30 rounded-xl p-6 relative transform md:-translate-y-4 shadow-2xl flex flex-col">
                          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                              Most Popular
                          </div>
                          <h3 className="text-xl font-medium text-white mb-2">Pro</h3>
                          <div className="text-3xl font-light text-white mb-4">$9.99<span className="text-sm text-gray-500 font-normal"> / one-time</span></div>
                          <ul className="space-y-3 mb-8 text-sm text-gray-300 flex-1">
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-400" /> 50 Credits</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-400" /> Premium Styles</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-400" /> 1080p Resolution</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-400" /> Priority Generation</li>
                          </ul>
                          <button 
                              onClick={() => { addToast('Payment integration coming soon!', 'info'); setShowPricing(false); }}
                              className="w-full py-3 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors"
                          >
                              Buy Now
                          </button>
                      </div>

                      {/* Premium Plan */}
                      <div className="bg-[#141414] border border-white/5 rounded-xl p-6 hover:border-white/20 transition-colors flex flex-col">
                          <h3 className="text-xl font-medium text-white mb-2">Unlimited</h3>
                          <div className="text-3xl font-light text-white mb-4">$24.99<span className="text-sm text-gray-500 font-normal"> / month</span></div>
                          <ul className="space-y-3 mb-8 text-sm text-gray-300 flex-1">
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Unlimited Credits</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> All Styles</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> 4K Resolution</li>
                              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Commercial Rights</li>
                          </ul>
                          <button 
                              onClick={() => { addToast('Payment integration coming soon!', 'info'); setShowPricing(false); }}
                              className="w-full py-3 rounded-full bg-white hover:bg-gray-200 text-black font-medium transition-colors"
                          >
                              Subscribe
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </nav>
  );
};