import React, { useMemo } from 'react';
import { UserProfile, AttendanceRecord, Meeting, UserRole } from '../types';

interface DashboardProps {
  user: UserProfile;
  records: AttendanceRecord[];
  meetings: Meeting[];
  onAddMeeting: (meeting: Meeting) => void;
  onUpdateMeetings: (meetings: Meeting[]) => void;
  onDeleteMeeting: (id: string) => void;
  onResetMeetings: () => void;
}

const DAYS = ['M','T','W','T','F','S','S'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const Dashboard: React.FC<DashboardProps> = ({ user, records, meetings }) => {
  const now = new Date();
  const thisMonth = now.getMonth();

  const stats = useMemo(() => {
    const total = records.length;
    const pending = records.filter(r => r.status === 'pending').length;
    const monthRecords = records.filter(r => new Date(r.date).getMonth() === thisMonth).length;
    const verified = records.filter(r => r.status === 'verified').length;
    const verifyRate = total > 0 ? Math.round((verified / total) * 100) : 0;
    return { total, pending, monthRecords, verifyRate };
  }, [records, thisMonth]);

  const streakDays = useMemo(() => {
    return DAYS.map((_, i) => {
      const d = new Date();
      const dayOfWeek = d.getDay();
      const diff = i - (dayOfWeek === 0 ? 6 : dayOfWeek - 1);
      const target = new Date(d);
      target.setDate(d.getDate() + diff);
      const dateStr = target.toISOString().split('T')[0];
      const active = records.some(r => r.date === dateStr);
      const isToday = diff === 0;
      return { active, isToday };
    });
  }, [records]);

  const ringPct = Math.min(100, Math.round((stats.total / 40) * 100));
  const circumference = 2 * Math.PI * 23;
  const offset = circumference - (ringPct / 100) * circumference;

  const recentRecords = records.slice(0, 5);
  const pendingRecords = records.filter(r => r.status === 'pending').slice(0, 3);

  const chartVals = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const month = (thisMonth - 6 + i + 12) % 12;
      return {
        label: MONTHS[month],
        val: records.filter(r => new Date(r.date).getMonth() === month).length
      };
    });
  }, [records, thisMonth]);
  const maxVal = Math.max(...chartVals.map(c => c.val), 1);

  if (user.role === UserRole.AGENCY) {
    return (
      <div className="space-y-4">
        <div style={{background:'linear-gradient(90deg,#3a47d5,#4f5ee8)',borderRadius:14,padding:'20px',color:'white',marginBottom:4}}>
          <div style={{fontSize:36,fontWeight:700,letterSpacing:-2}}>12</div>
          <div style={{fontSize:12,opacity:0.8,marginTop:4}}>Active cases under monitoring</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
          <div className="ssp-stat"><div className="ssp-stat-val">89%</div><div className="ssp-stat-lbl">Avg compliance</div></div>
          <div className="ssp-stat"><div className="ssp-stat-val">2</div><div className="ssp-stat-lbl">At-risk cases</div></div>
        </div>
        <div className="ssp-label">Recent activity</div>
        <div className="ssp-card">
          {recentRecords.length === 0 ? (
            <div className="ssp-empty">No records yet</div>
          ) : recentRecords.map(r => (
            <div key={r.id} className="ssp-row">
              <div className="ssp-date">{r.date}</div>
              <div className={`ssp-dot ${r.status === 'verified' ? 'verified' : 'pending'}`} />
              <div className="ssp-row-text">{r.meetingName}<br /><span style={{fontSize:11,color:'var(--ink3)'}}>{r.userName}</span></div>
              <span className={r.status === 'verified' ? 'ssp-tag-verified' : 'ssp-tag-pending'}>{r.status === 'verified' ? 'Verified' : 'Pending'}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (user.role === UserRole.SECRETARY) {
    return (
      <div className="space-y-4">
        <div className="ssp-label">Today's overview</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
          <div className="ssp-stat"><div className="ssp-stat-val">{stats.pending}</div><div className="ssp-stat-lbl">Pending approvals</div></div>
          <div className="ssp-stat"><div className="ssp-stat-val">{stats.monthRecords}</div><div className="ssp-stat-lbl">This month</div></div>
          <div className="ssp-stat"><div className="ssp-stat-val">{meetings.filter(m => m.isActive).length}</div><div className="ssp-stat-lbl">Active meetings</div></div>
          <div className="ssp-stat"><div className="ssp-stat-val">{stats.verifyRate}%</div><div className="ssp-stat-lbl">Verify rate</div></div>
        </div>
        <div className="ssp-label">Active meetings</div>
        <div className="ssp-card">
          {meetings.filter(m => m.isActive).slice(0, 4).map(m => (
            <div key={m.id} className="ssp-row">
              <div className={`ssp-mdot ${m.type === 'AA' ? 'aa' : 'na'}`}>{m.type === 'AA' ? 'AA' : 'NA'}</div>
              <div className="ssp-row-info">
                <div className="ssp-row-name">{m.name}</div>
                <div className="ssp-row-meta">{m.dateTime} · {m.location.split(',')[0]}</div>
                <span className="ssp-badge open">Active</span>
              </div>
            </div>
          ))}
          {meetings.filter(m => m.isActive).length === 0 && <div className="ssp-empty">No active meetings</div>}
        </div>
      </div>
    );
  }

  // Attendee
  return (
    <div className="space-y-4">
      <div className="ssp-label">Overview</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <div className="ssp-stat"><div className="ssp-stat-val">{stats.total}</div><div className="ssp-stat-lbl">Total attended</div></div>
        <div className="ssp-stat"><div className="ssp-stat-val">{stats.monthRecords}</div><div className="ssp-stat-lbl">This month</div></div>
      </div>

      <div className="ssp-card">
        <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>Weekly streak</div>
        <div style={{display:'flex',gap:5,marginTop:8}}>
          {streakDays.map((d, i) => (
            <div key={i} style={{
              width:28,height:28,borderRadius:'50%',display:'flex',alignItems:'center',
              justifyContent:'center',fontSize:9,fontWeight:600,
              background: d.active ? 'var(--green2)' : 'var(--surface3)',
              color: d.active ? 'white' : 'var(--ink3)',
              boxShadow: d.isToday ? '0 0 0 2px var(--blue)' : 'none'
            }}>{DAYS[i]}</div>
          ))}
        </div>
        <div style={{fontSize:11,color:'var(--ink3)',marginTop:8}}>
          {streakDays.filter(d => d.active).length} of 7 days active
        </div>
      </div>

      <div className="ssp-card" style={{display:'flex',alignItems:'center',gap:14,padding:'12px 16px'}}>
        <div style={{position:'relative',width:58,height:58,flexShrink:0}}>
          <svg width="58" height="58" style={{transform:'rotate(-90deg)'}}>
            <circle cx="29" cy="29" r="23" fill="none" stroke="var(--surface3)" strokeWidth="5" />
            <circle cx="29" cy="29" r="23" fill="none" stroke="var(--blue)" strokeWidth="5"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
          </svg>
          <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:700}}>{ringPct}%</div>
        </div>
        <div>
          <div style={{fontSize:13,fontWeight:600}}>Court requirement</div>
          <div style={{fontSize:11,color:'var(--ink3)',marginTop:2}}>{stats.total} of 40 meetings completed</div>
          <div style={{fontSize:11,color:'var(--green2)',marginTop:2,fontWeight:700}}>
            {stats.total >= 40 ? '✓ Requirement met' : `On track — ${40 - stats.total} remaining`}
          </div>
        </div>
      </div>

      {pendingRecords.length > 0 && (
        <>
          <div className="ssp-label">Pending approval</div>
          <div className="ssp-card">
            {pendingRecords.map(r => (
              <div key={r.id} className="ssp-row">
                <div className="ssp-mdot na">NA</div>
                <div className="ssp-row-info">
                  <div className="ssp-row-name">{r.meetingName}</div>
                  <div className="ssp-row-meta">{r.date} · Signed via QR</div>
                  <span className="ssp-tag-pending" style={{display:'inline-block',marginTop:4}}>Awaiting secretary</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="ssp-label">Activity</div>
      <div className="ssp-card">
        <div style={{display:'flex',alignItems:'flex-end',gap:6,height:64}}>
          {chartVals.map((c, i) => {
            const h = c.val > 0 ? Math.max(8, Math.round((c.val / maxVal) * 100)) : 5;
            return <div key={i} style={{flex:1,borderRadius:'4px 4px 0 0',background:c.val>0?'var(--blue)':'var(--surface3)',height:`${h}%`,minHeight:4}} title={`${c.label}: ${c.val}`} />;
          })}
        </div>
        <div style={{display:'flex',gap:6,justifyContent:'space-around',marginTop:4}}>
          {chartVals.map((c, i) => <div key={i} style={{flex:1,fontSize:9,color:'var(--ink3)',textAlign:'center',fontFamily:'monospace'}}>{c.label}</div>)}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
