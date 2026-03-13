import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { Button } from '../components/UI/Button';
import { User, CreditCard, Settings, Shield, Bell } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="pt-24 px-4 md:px-12 min-h-screen max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Account Settings</h1>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${activeTab === 'profile' ? 'bg-gray-800 text-white font-bold' : 'text-gray-400 hover:bg-gray-900 hover:text-white'}`}
          >
            <User className="w-5 h-5" /> Profile
          </button>
          <button 
            onClick={() => setActiveTab('billing')}
            className={`flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${activeTab === 'billing' ? 'bg-gray-800 text-white font-bold' : 'text-gray-400 hover:bg-gray-900 hover:text-white'}`}
          >
            <CreditCard className="w-5 h-5" /> Billing & Credits
          </button>
          <button 
            onClick={() => setActiveTab('preferences')}
            className={`flex items-center gap-3 px-4 py-3 rounded text-left transition-colors ${activeTab === 'preferences' ? 'bg-gray-800 text-white font-bold' : 'text-gray-400 hover:bg-gray-900 hover:text-white'}`}
          >
            <Settings className="w-5 h-5" /> Preferences
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 bg-netflix-dark border border-gray-800 rounded-xl p-6 md:p-8">
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold mb-6">Profile Information</h2>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-700">
                  <img src={user?.avatar_url || "https://picsum.photos/200"} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                <div>
                  <Button variant="outline" onClick={() => addToast('Avatar update coming soon', 'info')}>Change Avatar</Button>
                </div>
              </div>

              <div className="grid gap-4 max-w-md">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Email Address</label>
                  <input type="email" disabled value={user?.email || ''} className="w-full bg-black border border-gray-700 rounded p-3 text-gray-500 cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                  <input type="text" defaultValue={user?.full_name || ''} className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-gray-500 outline-none" />
                </div>
                <Button className="w-fit mt-4" onClick={() => addToast('Profile updated', 'success')}>Save Changes</Button>
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold mb-6">Billing & Credits</h2>
              
              <div className="bg-gradient-to-r from-gray-900 to-black border border-gray-800 rounded-xl p-6 mb-8">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-300">Current Balance</h3>
                    <div className="text-4xl font-bold text-white mt-1">{user?.credits || 0} <span className="text-lg text-gray-500 font-normal">Credits</span></div>
                  </div>
                  <Button onClick={() => addToast('Open pricing modal from navbar', 'info')}>Buy More</Button>
                </div>
                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-netflix-red h-full" style={{ width: '20%' }}></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">You have used 80% of your starter credits.</p>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-4">Current Plan</h3>
                <div className="border border-gray-800 rounded p-4 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-white capitalize">{user?.subscription_tier || 'Free'} Tier</p>
                    <p className="text-sm text-gray-400">Basic access to standard styles.</p>
                  </div>
                  <Button variant="outline">Upgrade</Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6 animate-in fade-in">
              <h2 className="text-2xl font-bold mb-6">Preferences</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-800 rounded">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-bold text-white">Email Notifications</p>
                      <p className="text-sm text-gray-400">Receive updates about new styles and features.</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-netflix-red"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-800 rounded">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-bold text-white">Data Privacy</p>
                      <p className="text-sm text-gray-400">Allow VibeCast to use your generated images to improve the AI.</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-netflix-red"></div>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
