import React, { useState, useMemo } from 'react';
import { UserProfile, AttendanceRecord, UserRole } from '../types';

interface Props {
  user: UserProfile;
  records: AttendanceRecord[];
  onDeleteRecord: (id: string) => void;
}

const AttendanceLogs: React.FC<Props> = ({ user, records, onDeleteRecord }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'verified' | 'pending'>('all');

  const filtered = useMemo(() => {
    return records.filter(r => {
      if (filter === 'verified' && r.status !== 'verified') return false;
      if (filter === 'pending' && r.status !== 'pending') return false;
      if (search && !r.meetingName.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [records, filter, search]);

  const filters: {key: typeof filter, label: string}[] = [
    { key: 'all', label: 'All' },
    { key: 'verified', label: 'Verified' },
    { key: 'pending', label: 'Pending' },
  ];

  return (
    <div className="space-y-4">
      <div className="ssp-label">Attendance log</div>

      <input
        className="ssp-input"
        placeholder="Search meetings..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div style={{display:'flex',gap:6}}>
        {filters.map(f => (
          <button key={f.key} className={`ssp-filter-btn${filter === f.key ? ' active' : ''}`}
            onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="ssp-card">
        {filtered.length === 0 ? (
          <div className="ssp-empty">No attendance records yet</div>
        ) : filtered.map(r => (
          <div key={r.id} className="ssp-row" style={{alignItems:'flex-start'}}>
            <div style={{fontFamily:'monospace',fontSize:11,color:'var(--ink3)',minWidth:46,paddingTop:2}}>{r.date}</div>
            <div className={`ssp-dot ${r.status === 'verified' ? 'verified' : 'pending'}`} style={{marginTop:6}} />
            <div className="ssp-row-info" style={{flex:1}}>
              <div className="ssp-row-name">{r.meetingName}</div>
              {user.role === UserRole.SECRETARY && (
                <div style={{fontSize:11,color:'var(--ink3)'}}>{r.userName}</div>
              )}
              {r.signature && (
                <div style={{fontFamily:'monospace',fontSize:10,color:'var(--ink4)',marginTop:2}}>SIG: {r.signature}</div>
              )}
            </div>
            <span className={r.status === 'verified' ? 'ssp-tag-verified' : 'ssp-tag-pending'}>
              {r.status === 'verified' ? 'Verified' : 'Pending'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceLogs;
