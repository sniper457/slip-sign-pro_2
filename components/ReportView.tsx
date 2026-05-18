import React, { useMemo } from 'react';
import { UserProfile, AttendanceRecord, UserRole } from '../types';

interface Props {
  user: UserProfile;
  records: AttendanceRecord[];
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const ReportView: React.FC<Props> = ({ user, records }) => {
  const now = new Date();

  const chartVals = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const month = (now.getMonth() - 6 + i + 12) % 12;
    return { label: MONTHS[month], val: records.filter(r => new Date(r.date).getMonth() === month).length };
  }), [records]);

  const maxVal = Math.max(...chartVals.map(c => c.val), 1);
  const thisMonthLabel = MONTHS[now.getMonth()];
  const verified = records.filter(r => r.status === 'verified');
  const pending = records.filter(r => r.status === 'pending');

  const handleDownload = () => {
    const lines = [
      `SlipSign Pro — Compliance Report`,
      `Generated: ${now.toLocaleDateString()}`,
      `User: ${user.name} | Role: ${user.role}`,
      ``,
      `Total Meetings: ${records.length}`,
      `Verified: ${verified.length}`,
      `Pending: ${pending.length}`,
      ``,
      `--- Records ---`,
      ...records.map(r => `${r.date} | ${r.meetingName} | ${r.status.toUpperCase()} | SIG:${r.signature || 'N/A'}`)
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `ssp-report-${now.toISOString().split('T')[0]}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="ssp-label">Compliance report</div>

      <div className="ssp-card-alt">
        <div style={{fontSize:13,fontWeight:600,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <span>{thisMonthLabel} {now.getFullYear()} — {user.role === UserRole.AGENCY ? 'All Cases' : 'Probation'}</span>
          <button onClick={handleDownload} style={{fontSize:11,fontWeight:700,color:'var(--blue)',background:'none',border:'none',cursor:'pointer'}}>
            Download
          </button>
        </div>
        <div style={{display:'flex',alignItems:'flex-end',gap:6,height:64,marginTop:10}}>
          {chartVals.map((c, i) => {
            const h = c.val > 0 ? Math.max(8, Math.round((c.val / maxVal) * 100)) : 5;
            return <div key={i} style={{flex:1,borderRadius:'4px 4px 0 0',background:c.val>0?'var(--blue)':'var(--surface3)',height:`${h}%`,minHeight:4,cursor:'pointer',transition:'background .1s'}} title={`${c.label}: ${c.val}`} />;
          })}
        </div>
        <div style={{display:'flex',gap:6,justifyContent:'space-around',marginTop:3}}>
          {chartVals.map((c, i) => <div key={i} style={{flex:1,fontSize:9,color:'var(--ink3)',textAlign:'center',fontFamily:'monospace'}}>{c.label}</div>)}
        </div>
      </div>

      <div className="ssp-card">
        <div style={{fontSize:13,fontWeight:600,marginBottom:10}}>Verifications</div>
        {records.length === 0 ? (
          <div className="ssp-empty">No records to report</div>
        ) : records.slice(0, 10).map(r => (
          <div key={r.id} className="ssp-row">
            <div style={{fontFamily:'monospace',fontSize:11,color:'var(--ink3)',minWidth:46}}>{r.date}</div>
            <div className={`ssp-dot ${r.status === 'verified' ? 'verified' : 'pending'}`} />
            <div className="ssp-row-text" style={{fontSize:12}}>{r.meetingName}</div>
            <span className={r.status === 'verified' ? 'ssp-tag-verified' : 'ssp-tag-pending'}>
              {r.status === 'verified' ? 'Verified' : 'Pending'}
            </span>
          </div>
        ))}
      </div>

      {user.role !== UserRole.AGENCY && (
        <div className="ssp-card-alt">
          <div style={{fontSize:12,fontWeight:600,marginBottom:4}}>Send to agency</div>
          <div style={{fontSize:11,color:'var(--ink3)',marginBottom:10}}>Case officer receives a verified digital report</div>
          <div style={{display:'flex',gap:8}}>
            <input className="ssp-input" placeholder="Agency email or case #" style={{flex:1}} />
            <button className="ssp-filter-btn active">Send</button>
          </div>
        </div>
      )}

      <div style={{fontSize:10,color:'var(--ink4)',lineHeight:1.6}}>
        Reports omit personally identifying details per NA/AA anonymity principles.
      </div>
    </div>
  );
};

export default ReportView;
