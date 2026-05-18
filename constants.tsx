
import React from 'react';
import { 
  Search, 
  Check, 
  Calendar, 
  User, 
  Shield, 
  FileText, 
  LogOut, 
  Home 
} from 'lucide-react';

// Official Slip Sign Pro Logo - Fixed viewBox and style properties
export const LOGO_SVG = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 450 100" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" {...props}>
    {/* Shield Background */}
    <path d="M52.5 15C35 15 20 25 15 45C15 75 52.5 90 52.5 90C52.5 90 90 75 90 45C85 25 70 15 52.5 15Z" fill="#1E40AF" />
    {/* Clipboard */}
    <rect x="35" y="35" width="35" height="40" rx="4" fill="white" />
    <path d="M40 45H65M40 55H65M40 65H55" stroke="#1E40AF" strokeWidth="3" strokeLinecap="round" />
    {/* Success Check */}
    <path d="M40 70L50 80L85 45" stroke="#22C55E" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Branding Text - Adjusted x-position and using explicit properties */}
    <text x="110" y="70" fill="#1E293B" style={{ fontWeight: 'bold', fontSize: '55px', fontFamily: 'Inter, sans-serif' }}>SlipSign</text>
    <text x="325" y="70" fill="#22C55E" style={{ fontWeight: 'bold', fontSize: '55px', fontFamily: 'Inter, sans-serif' }}>Pro</text>
  </svg>
);

export const MOCK_MEETINGS = [
  { id: '1', name: 'Wana', location: '24 S 3rd Ave, Yakima, WA, 98902', type: 'NA', dateTime: '16:30', verificationCode: 'SSP-992', secretaryName: 'System' },
  { id: '2', name: 'NA@NOON', location: 'Barth Clinic 201 E Lincoln Ave #100, Yakima, WA, 98901', type: 'NA', dateTime: '12:00', verificationCode: 'SSP-114', secretaryName: 'System' },
  { id: '3', name: 'Recovery on the REZ', location: 'Campbell Farm 2527 Campbell Rd, Wapato, WA, 98951', type: 'NA', dateTime: '16:30', verificationCode: 'SSP-505', secretaryName: 'System' },
];

export const ICONS = {
  Search: Search,
  Check: Check,
  Calendar: Calendar,
  User: User,
  Shield: Shield,
  FileText: FileText,
  Logout: LogOut,
  Home: Home,
};
