
export enum UserRole {
  ATTENDEE = 'ATTENDEE',
  SECRETARY = 'SECRETARY',
  AGENCY = 'AGENCY'
}

export interface Meeting {
  id: string;
  externalId?: string; // Original ID from source (CWAONA/BMLT)
  source: 'cwaona' | 'manual' | 'bmlt';
  name: string;
  location: string;
  dateTime: string;
  type: string; 
  verificationCode: string;
  secretaryName: string;
  isActive: boolean;
  lastSeen?: string;
}

export interface AttendanceRecord {
  id: string;
  meetingId: string;
  meetingName: string;
  date: string;
  timestamp: string;
  status: 'pending' | 'verified';
  userName: string;
  userEmail: string;
  signature?: string; 
}

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
  agencyId?: string;
  caseNumber?: string;
}
