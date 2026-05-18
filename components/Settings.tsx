
import React from 'react';
import { UserProfile, UserRole } from '../types';
import { ICONS } from '../constants';

interface SettingsProps {
  user: UserProfile;
  onClearAllData?: () => void;
  onLogout?: () => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onClearAllData, onLogout }) => {
  const isAdmin = user.role === UserRole.SECRETARY || user.role === UserRole.AGENCY;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-black text-gray-900">Profile Settings</h1>
      
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
        <div className="p-8">
          <h3 className="text-lg font-black mb-6 text-gray-900">Personal Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Full Name</label>
              <input type="text" value={user.name} readOnly className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-700 outline-none font-medium text-sm" />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Email Address</label>
              <input type="email" value={user.email} readOnly className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-700 outline-none font-medium text-sm" />
            </div>
            {user.caseNumber && (
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Court Case Number</label>
                <input type="text" value={user.caseNumber} readOnly className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-700 outline-none font-medium text-sm" />
              </div>
            )}
          </div>
        </div>

        <div className="p-8">
          <h3 className="text-lg font-black mb-6 text-gray-900">Account Access</h3>
          <div className="space-y-4">
            <button 
              onClick={onLogout}
              className="w-full flex items-center justify-between p-4 border border-red-100 bg-red-50/30 rounded-2xl group hover:bg-red-50 transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-white rounded-xl shadow-xs text-red-600">
                  <ICONS.Logout className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-red-900 text-sm">Sign Out</p>
                  <p className="text-[10px] text-red-700/60 font-black uppercase tracking-wider">End current session</p>
                </div>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-red-300 group-hover:text-red-500 transition-colors">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        </div>

        {isAdmin && (
          <div className="p-8 bg-amber-50/20">
            <h3 className="text-lg font-black mb-1 text-amber-900 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-amber-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              DANGER ZONE
            </h3>
            <p className="text-xs text-amber-700 mb-6 font-bold uppercase tracking-tight">Erase all local verification data permanently</p>
            <button 
              onClick={onClearAllData}
              className="w-full py-4 bg-white border border-amber-200 text-amber-700 font-black uppercase tracking-widest rounded-2xl shadow-sm hover:bg-amber-100 transition flex items-center justify-center gap-2 text-[10px] active:scale-95"
            >
              Wipe Device History
            </button>
          </div>
        )}
      </div>

      <div className="text-center">
        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Slip Sign Pro v1.2.0 • HIPAA Compliant Storage</p>
      </div>
    </div>
  );
};

export default Settings;
