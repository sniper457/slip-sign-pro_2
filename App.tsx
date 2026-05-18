import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile, AttendanceRecord, Meeting } from './types';
import { MOCK_MEETINGS, LOGO_SVG } from './constants';
import Dashboard from './components/Dashboard';
import MeetingScanner from './components/MeetingScanner';
import AttendanceLogs from './components/AttendanceLogs';
import ReportView from './components/ReportView';
import MeetingFinder from './components/MeetingFinder';

// ── Design-system CSS injected once ──────────────────────────────────────────
const SSP_CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
:root {
  --blue:#3a47d5;--blue2:#4f5ee8;--blue-light:#e8f0fe;--blue-mid:#c7d8fc;
  --purple:#5c3ed4;--purple2:#7b52e8;
  --green:#0d7a4e;--green2:#23c77d;--green-light:#d1fae5;
  --amber:#92400e;--amber-light:#fef3c7;
  --red:#991b1b;--red-light:#fee2e2;
  --ink:#1a1a2e;--ink2:#3a3d5c;--ink3:#7b82a8;--ink4:#b0b8d4;
  --surface:#fff;--surface2:#f4f5f7;--surface3:#eaecf0;
  --border:#e0e4f0;
  --font:'DM Sans',sans-serif;--mono:'DM Mono',monospace;
}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:var(--font);background:#f0f2f8;min-height:100vh}
#root{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:20px 16px}

/* Shared utility classes */
.space-y-4>*+*{margin-top:16px}
.ssp-label{font-size:10px;font-weight:700;letter-spacing:.7px;color:var(--ink3);text-transform:uppercase}
.ssp-card{background:var(--surface);border:0.5px solid var(--border);border-radius:14px;padding:14px 16px}
.ssp-card-alt{background:var(--surface2);border:0.5px solid var(--border);border-radius:14px;padding:14px 16px}
.ssp-stat{background:var(--surface2);border-radius:10px;padding:12px 14px}
.ssp-stat-val{font-size:26px;font-weight:700;letter-spacing:-1px;color:var(--ink)}
.ssp-stat-lbl{font-size:11px;color:var(--ink3);margin-top:2px}
.ssp-row{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:0.5px solid var(--border)}
.ssp-row:last-child{border-bottom:none;padding-bottom:0}
.ssp-row:first-child{padding-top:0}
.ssp-date{font-family:monospace;font-size:11px;color:var(--ink3);min-width:46px}
.ssp-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.ssp-dot.verified{background:var(--green2)}
.ssp-dot.pending{background:#f59e0b}
.ssp-row-text{font-size:13px;flex:1;color:var(--ink)}
.ssp-row-info{flex:1}
.ssp-row-name{font-size:14px;font-weight:600;color:var(--ink)}
.ssp-row-meta{font-size:12px;color:var(--ink3);margin-top:2px}
.ssp-mdot{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:12px;font-weight:700}
.ssp-mdot.na{background:var(--blue-light);color:var(--blue)}
.ssp-mdot.aa{background:var(--green-light);color:var(--green)}
.ssp-badge{display:inline-block;font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;margin-top:4px}
.ssp-badge.open{background:var(--green-light);color:var(--green)}
.ssp-badge.soon{background:var(--amber-light);color:var(--amber)}
.ssp-tag-verified{font-size:10px;padding:2px 8px;border-radius:20px;background:var(--green-light);color:var(--green);font-weight:700;white-space:nowrap}
.ssp-tag-pending{font-size:10px;padding:2px 8px;border-radius:20px;background:var(--amber-light);color:var(--amber);font-weight:700;white-space:nowrap}
.ssp-input{width:100%;padding:10px 13px;border-radius:10px;border:0.5px solid var(--border);background:var(--surface2);font-family:var(--font);font-size:13px;color:var(--ink);outline:none;transition:border .15s,background .15s}
.ssp-input:focus{border-color:var(--blue);background:white}
.ssp-filter-btn{padding:8px 14px;border-radius:10px;border:0.5px solid var(--border);background:var(--surface2);font-family:var(--font);font-size:12px;color:var(--ink2);cursor:pointer;white-space:nowrap;transition:all .15s}
.ssp-filter-btn.active{background:var(--blue-light);border-color:var(--blue-mid);color:var(--blue)}
.ssp-filter-btn:hover{background:var(--blue-light)}
.ssp-empty{text-align:center;padding:32px 20px;color:var(--ink3);font-size:13px}
`;

type TabId = 'home' | 'scan' | 'log' | 'find' | 'report';

interface TabDef { id: TabId; label: string; roles: UserRole[] }

const TABS: TabDef[] = [
  { id: 'home',   label: 'Home',   roles: [UserRole.ATTENDEE, UserRole.SECRETARY, UserRole.AGENCY] },
  { id: 'scan',   label: 'Scan',   roles: [UserRole.ATTENDEE, UserRole.SECRETARY] },
  { id: 'log',    label: 'Log',    roles: [UserRole.ATTENDEE, UserRole.SECRETARY, UserRole.AGENCY] },
  { id: 'find',   label: 'Find',   roles: [UserRole.ATTENDEE, UserRole.SECRETARY, UserRole.AGENCY] },
  { id: 'report', label: 'Report', roles: [UserRole.ATTENDEE, UserRole.SECRETARY, UserRole.AGENCY] },
];

type LoginRole = 'attendee' | 'secretary' | 'agency';

const ROLE_MAP: Record<LoginRole, UserRole> = {
  attendee: UserRole.ATTENDEE,
  secretary: UserRole.SECRETARY,
  agency: UserRole.AGENCY,
};

const ROLE_NAMES: Record<LoginRole, { name: string; email: string }> = {
  attendee: { name: 'Alex Rivera', email: 'alex@example.com' },
  secretary: { name: 'Secretary Sarah', email: 'sarah@recovery.org' },
  agency: { name: 'Officer Miller', email: 'miller@probation.gov' },
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const s = localStorage.getItem('ssp_user');
    return s ? JSON.parse(s) : null;
  });
  const [records, setRecords] = useState<AttendanceRecord[]>(() => {
    const s = localStorage.getItem('ssp_records');
    return s ? JSON.parse(s) : [];
  });
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const s = localStorage.getItem('ssp_meetings');
    if (s) return JSON.parse(s);
    return MOCK_MEETINGS.map(m => ({ ...m, source: 'manual' as const, isActive: true, lastSeen: new Date().toISOString() }));
  });
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [loginRole, setLoginRole] = useState<LoginRole | null>(null);
  const [nameInput, setNameInput] = useState('');

  useEffect(() => { localStorage.setItem('ssp_records', JSON.stringify(records)); }, [records]);
  useEffect(() => { localStorage.setItem('ssp_meetings', JSON.stringify(meetings)); }, [meetings]);
  useEffect(() => { user ? localStorage.setItem('ssp_user', JSON.stringify(user)) : localStorage.removeItem('ssp_user'); }, [user]);

  const login = (role: LoginRole) => {
    const defaults = ROLE_NAMES[role];
    const name = nameInput.trim() || defaults.name;
    setUser({ name, email: defaults.email, role: ROLE_MAP[role], caseNumber: role === 'attendee' ? 'CR-2026-4451' : undefined });
    setLoginRole(null);
    setNameInput('');
    setActiveTab('home');
  };

  const logout = () => { setUser(null); setActiveTab('home'); };

  const addMeeting = (m: Meeting) => setMeetings(prev => prev.find(x => x.externalId === m.externalId && x.source === m.source) ? prev : [m, ...prev]);
  const deleteRecord = (id: string) => { if (window.confirm('Remove this record?')) setRecords(prev => prev.filter(r => r.id !== id)); };

  const tabs = user ? TABS.filter(t => t.roles.includes(user.role)) : [];

  const roleBadgeStyle: React.CSSProperties = {
    marginLeft: 'auto', fontSize: 11, fontWeight: 600,
    padding: '4px 10px', borderRadius: 20, cursor: 'default',
    ...(user?.role === UserRole.ATTENDEE
      ? { background: 'var(--blue-light)', color: 'var(--blue)', border: '0.5px solid var(--blue-mid)' }
      : user?.role === UserRole.SECRETARY
      ? { background: '#ede9fe', color: 'var(--purple)', border: '0.5px solid #c4b5fd' }
      : { background: '#f0f2f8', color: 'var(--ink2)', border: '0.5px solid var(--border)' })
  };

  return (
    <>
      <style>{SSP_CSS}</style>

      <div style={{ width: '100%', maxWidth: 440 }}>
        {!user ? (
          /* ── LOGIN ── */
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '90vh' }}>
            <div style={{
              background: 'var(--surface)', borderRadius: 28, padding: '44px 36px 40px',
              width: '100%', boxShadow: '0 8px 48px rgba(60,70,130,0.10)',
              display: 'flex', flexDirection: 'column', alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
                <LOGO_SVG style={{ height: 52, width: 'auto' }} />
              </div>

              {loginRole ? (
                /* Name input modal inline */
                <div style={{ width: '100%' }}>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, color: 'var(--ink)' }}>
                    {loginRole.charAt(0).toUpperCase() + loginRole.slice(1)} Login
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink3)', marginBottom: 20 }}>Enter your name to continue</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink2)' }}>Name</label>
                    <input
                      className="ssp-input"
                      placeholder={ROLE_NAMES[loginRole].name}
                      value={nameInput}
                      onChange={e => setNameInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && login(loginRole)}
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={() => login(loginRole)}
                    style={{
                      width: '100%', padding: 14, borderRadius: 12, border: 'none',
                      fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, color: '#fff', cursor: 'pointer',
                      background: loginRole === 'secretary' ? 'linear-gradient(90deg,var(--purple),var(--purple2))' : loginRole === 'agency' ? 'linear-gradient(90deg,#1a1a2e,#3a3d5c)' : 'linear-gradient(90deg,var(--blue),var(--blue2))',
                      marginBottom: 10
                    }}
                  >
                    Sign In
                  </button>
                  <button onClick={() => { setLoginRole(null); setNameInput(''); }} style={{ width: '100%', padding: '10px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--ink3)', fontFamily: 'var(--font)' }}>
                    Back
                  </button>
                </div>
              ) : (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {([['attendee','Attendee Login','linear-gradient(90deg,var(--blue),var(--blue2))'], ['secretary','Secretary Login','linear-gradient(90deg,var(--purple),var(--purple2))'], ['agency','Agency / Officer Login','linear-gradient(90deg,#1a1a2e,#3a3d5c)']] as [LoginRole, string, string][]).map(([role, label, bg]) => (
                    <button key={role} onClick={() => setLoginRole(role)} style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '18px 22px', borderRadius: 14, border: 'none', cursor: 'pointer',
                      fontFamily: 'var(--font)', fontSize: 16, fontWeight: 600,
                      background: role === 'agency' ? '#fff' : bg,
                      color: role === 'agency' ? 'var(--ink)' : '#fff',
                      border: role === 'agency' ? '1.5px solid var(--border)' : 'none',
                      boxShadow: role === 'agency' ? '0 2px 8px rgba(60,70,130,0.06)' : '0 4px 18px rgba(58,71,213,0.22)',
                    } as React.CSSProperties}>
                      <span>{label}</span>
                      <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: role === 'agency' ? '#f0f2f8' : 'rgba(255,255,255,0.18)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={role === 'agency' ? '#9aa3c0' : 'rgba(255,255,255,0.9)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                        </svg>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ── APP SHELL ── */
          <div style={{
            background: 'var(--surface)', borderRadius: 28,
            boxShadow: '0 8px 48px rgba(60,70,130,0.10)',
            display: 'flex', flexDirection: 'column', minHeight: 700, overflow: 'hidden'
          }}>
            {/* Header */}
            <div style={{ padding: '16px 20px 14px', borderBottom: '0.5px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <LOGO_SVG style={{ height: 34, width: 'auto' }} />
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>SlipSignPro</div>
                <div style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 1 }}>Welcome back, {user.name.split(' ')[0]}</div>
              </div>
              <span style={roleBadgeStyle}>{user.role.charAt(0) + user.role.slice(1).toLowerCase()}</span>
              <button onClick={logout} style={{ width: 28, height: 28, border: '0.5px solid var(--border)', borderRadius: 8, background: 'var(--surface2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ink3)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </button>
            </div>

            {/* Tab Bar */}
            <div style={{ display: 'flex', borderBottom: '0.5px solid var(--border)', background: 'var(--surface)' }}>
              {tabs.map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
                  flex: 1, textAlign: 'center', padding: '11px 0 9px',
                  fontSize: 11, fontWeight: 500, cursor: 'pointer',
                  borderBottom: activeTab === t.id ? '2px solid var(--blue)' : '2px solid transparent',
                  color: activeTab === t.id ? 'var(--blue)' : 'var(--ink3)',
                  background: 'none', border: 'none',
                  borderBottom: activeTab === t.id ? '2px solid var(--blue)' : '2px solid transparent',
                  transition: 'all .15s', userSelect: 'none', fontFamily: 'var(--font)'
                } as React.CSSProperties}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Screen Content */}
            <div style={{ padding: '16px 20px 80px', flex: 1, overflowY: 'auto' }}>
              {activeTab === 'home' && (
                <Dashboard user={user} records={records} meetings={meetings}
                  onAddMeeting={addMeeting} onUpdateMeetings={setMeetings}
                  onDeleteMeeting={id => setMeetings(p => p.filter(m => m.id !== id))}
                  onResetMeetings={() => setMeetings(MOCK_MEETINGS.map(m => ({ ...m, source: 'manual' as const, isActive: true })))}
                />
              )}
              {activeTab === 'scan' && (
                <MeetingScanner user={user} meetings={meetings.filter(m => m.isActive)} setRecords={setRecords} />
              )}
              {activeTab === 'log' && (
                <AttendanceLogs user={user} records={records} onDeleteRecord={deleteRecord} />
              )}
              {activeTab === 'find' && (
                <MeetingFinder user={user} onImportMeeting={(m) => { addMeeting(m); setActiveTab('home'); }} />
              )}
              {activeTab === 'report' && (
                <ReportView user={user} records={records} />
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
