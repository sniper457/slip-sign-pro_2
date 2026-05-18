import React, { useState } from 'react';
import { UserProfile, AttendanceRecord, Meeting, UserRole } from '../types';

interface Props {
  user: UserProfile;
  meetings: Meeting[];
  setRecords: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
}

const MeetingScanner: React.FC<Props> = ({ user, meetings, setRecords }) => {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [lastRecord, setLastRecord] = useState<AttendanceRecord | null>(null);
  const [manualResult, setManualResult] = useState<'success' | 'error' | null>(null);

  const createRecord = (meeting: Meeting): AttendanceRecord => ({
    id: Date.now().toString(),
    meetingId: meeting.id,
    meetingName: meeting.name,
    date: new Date().toISOString().split('T')[0],
    timestamp: new Date().toISOString(),
    status: user.role === UserRole.SECRETARY ? 'verified' : 'pending',
    userName: user.name,
    userEmail: user.email,
    signature: Math.random().toString(36).substring(2, 8),
  });

  const doScan = () => {
    if (scanned) {
      setScanned(false);
      setLastRecord(null);
      return;
    }
    setScanning(true);
    setTimeout(() => {
      const meeting = meetings[Math.floor(Math.random() * meetings.length)] || {
        id: 'demo', name: 'Serenity Group AA', location: 'Downtown', dateTime: 'Wed 18:30',
        type: 'AA', verificationCode: 'SER-042', secretaryName: 'System', isActive: true, source: 'manual' as const
      };
      const record = createRecord(meeting);
      setRecords(prev => [record, ...prev]);
      setLastRecord(record);
      setScanning(false);
      setScanned(true);
    }, 1400);
  };

  const doManual = () => {
    const match = meetings.find(m => m.verificationCode?.toLowerCase() === manualCode.toLowerCase());
    if (match) {
      const record = createRecord(match);
      setRecords(prev => [record, ...prev]);
      setLastRecord(record);
      setManualResult('success');
    } else {
      setManualResult('error');
    }
    setTimeout(() => setManualResult(null), 3000);
    setManualCode('');
  };

  return (
    <div className="space-y-4">
      <div className="ssp-label">Meeting scanner</div>

      {/* QR Box */}
      <div style={{
        background:'var(--surface2)',borderRadius:14,border:'1.5px dashed var(--blue-mid)',
        padding:'32px 24px',display:'flex',flexDirection:'column',alignItems:'center',gap:12
      }}>
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <path d="M14 14h2v2h-2zM18 14h3M14 18h3M20 18v3M20 14v1"/>
        </svg>
        <div style={{fontSize:14,fontWeight:500,color:'var(--ink2)',textAlign:'center',lineHeight:1.5}}>
          Point camera at meeting QR code<br/>or tap below to scan
        </div>
        <div style={{fontSize:11,color:'var(--ink3)'}}>GPS location verified at check-in</div>
      </div>

      {/* Scan Button */}
      <button
        onClick={doScan}
        disabled={scanning}
        style={{
          width:'100%',padding:15,borderRadius:14,
          background:'linear-gradient(90deg,var(--blue),var(--blue2))',
          color:'white',fontFamily:'var(--font)',fontSize:15,fontWeight:700,
          border:'none',cursor:scanning?'wait':'pointer',
          display:'flex',alignItems:'center',justifyContent:'center',gap:8,
          opacity: scanning ? 0.7 : 1,
          boxShadow:'0 4px 16px rgba(58,71,213,0.25)',
          transition:'filter .15s,transform .13s'
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        {scanning ? 'Scanning...' : scanned ? 'Scan Another' : 'Scan QR Code'}
      </button>

      {/* Success Result */}
      {scanned && lastRecord && (
        <div style={{borderRadius:14,border:'0.5px solid var(--green-light)',background:'#f0fdf8',padding:'14px 16px'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--green2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <div>
              <div style={{fontSize:14,fontWeight:700,color:'var(--green)'}}>Attendance recorded</div>
              <div style={{fontSize:12,color:'var(--ink3)',marginTop:1}}>{lastRecord.meetingName} · {lastRecord.date}</div>
            </div>
          </div>
          <div style={{marginTop:10,paddingTop:10,borderTop:'0.5px solid var(--green-light)',fontFamily:'monospace',fontSize:10,color:'var(--ink3)'}}>
            SIG: {lastRecord.signature} · {lastRecord.status === 'verified' ? 'Auto-verified (Secretary)' : 'Pending secretary approval'}
          </div>
        </div>
      )}

      {/* Manual Entry */}
      <div className="ssp-label">Manual entry</div>
      <div className="ssp-card-alt">
        <div style={{fontSize:12,color:'var(--ink3)',marginBottom:8}}>Enter code if QR is unavailable</div>
        <div style={{display:'flex',gap:8}}>
          <input
            className="ssp-input"
            placeholder="Meeting code e.g. SER-042"
            style={{flex:1,fontFamily:'monospace'}}
            value={manualCode}
            onChange={e => setManualCode(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && manualCode && doManual()}
          />
          <button className="ssp-filter-btn active" onClick={doManual} disabled={!manualCode}>Submit</button>
        </div>
        {manualResult === 'success' && (
          <div style={{marginTop:8,fontSize:12,color:'var(--green)',fontWeight:600}}>✓ Attendance recorded</div>
        )}
        {manualResult === 'error' && (
          <div style={{marginTop:8,fontSize:12,color:'var(--red)',fontWeight:600}}>✕ Code not found. Check and try again.</div>
        )}
      </div>
    </div>
  );
};

export default MeetingScanner;
