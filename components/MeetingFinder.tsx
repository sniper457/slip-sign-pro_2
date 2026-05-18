
import React, { useState, useEffect, useMemo } from 'react';
import { Meeting, UserRole, UserProfile } from '../types';
import { ICONS } from '../constants';
import { fetchBmltMeetings } from '../services/bmltService';

interface MeetingFinderProps {
  user: UserProfile;
  onImportMeeting?: (meeting: Meeting) => void;
}

type FilterTab = 'All' | 'NA' | 'AA' | 'Open now';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const isOpenNow = (meeting: Meeting): boolean => {
  const now = new Date();
  const currentDay = DAYS[now.getDay()];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const parts = meeting.dateTime.split(' ');
  if (parts.length < 2) return false;
  const [dayAbbr, timePart] = parts;
  if (dayAbbr !== currentDay) return false;
  const [hStr, mStr] = timePart.split(':');
  const startMinutes = parseInt(hStr) * 60 + parseInt(mStr);
  return currentMinutes >= startMinutes && currentMinutes <= startMinutes + 60;
};

const formatTime = (dateTime: string): string => {
  const parts = dateTime.split(' ');
  if (parts.length < 2) return dateTime;
  const [day, time] = parts;
  const [hStr, mStr] = time.split(':');
  const h = parseInt(hStr);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${ampm} · ${day}`;
};

const MeetingFinder: React.FC<MeetingFinderProps> = ({ user, onImportMeeting }) => {
  const [allMeetings, setAllMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());

  const isSecretary = user.role === UserRole.SECRETARY;

  const loadMeetings = async () => {
    setLoading(true);
    setError(null);
    try {
      const meetings = await fetchBmltMeetings();
      setAllMeetings(meetings);
    } catch (err: any) {
      setError(err.message || 'Could not connect to the meeting directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMeetings(); }, []);

  const displayed = useMemo(() => {
    let list = allMeetings;
    if (activeFilter === 'NA') list = list.filter(m => m.type !== 'AA');
    if (activeFilter === 'AA') list = list.filter(m => m.type === 'AA');
    if (activeFilter === 'Open now') list = list.filter(isOpenNow);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allMeetings, activeFilter, query]);

  const handleImport = (meeting: Meeting) => {
    if (onImportMeeting) {
      onImportMeeting(meeting);
      setImportedIds(prev => new Set(prev).add(meeting.id));
    }
  };

  const filters: FilterTab[] = ['All', 'NA', 'AA', 'Open now'];

  return (
    <div className="max-w-2xl mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16">
      <div className="mb-2">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Find a Meeting</p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <ICONS.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by name or city..."
          className="w-full pl-11 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition font-medium text-sm text-gray-800 shadow-sm"
        />
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 flex-wrap">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${
              activeFilter === f
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Meeting List */}
      <div className="space-y-2">
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 animate-pulse flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-sm text-amber-800">
            <p className="font-black text-[10px] uppercase tracking-widest text-amber-700 mb-1">Connection Error</p>
            <p className="font-medium">{error}</p>
            <button
              onClick={loadMeetings}
              className="mt-3 text-[10px] font-black uppercase tracking-widest text-white bg-amber-600 px-4 py-2 rounded-xl hover:bg-amber-700 transition"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && displayed.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <ICONS.Search className="w-8 h-8 text-gray-200 mx-auto mb-3" />
            <p className="font-bold text-gray-500 text-sm">No meetings found</p>
            <p className="text-xs text-gray-400 mt-1">Try a different filter or search term</p>
          </div>
        )}

        {!loading && !error && displayed.map(meeting => {
          const isNA = meeting.type !== 'AA';
          const open = isOpenNow(meeting);
          const alreadyImported = importedIds.has(meeting.id);

          return (
            <div
              key={meeting.id}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:border-blue-200 hover:shadow-sm transition-all group"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-sm ${
                isNA ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'
              }`}>
                {isNA ? 'NA' : 'AA'}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-black text-gray-900 text-sm leading-tight truncate">{meeting.name}</p>
                <p className="text-xs text-gray-400 font-medium mt-0.5">{formatTime(meeting.dateTime)}</p>
                <p className="text-xs text-gray-400 font-medium truncate">{meeting.location}</p>
                <span className={`inline-block mt-1.5 text-[10px] font-black px-2 py-0.5 rounded-full ${
                  open ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {open ? 'Open' : 'Upcoming'}
                </span>
              </div>

              {isSecretary && onImportMeeting && (
                <button
                  onClick={() => handleImport(meeting)}
                  disabled={alreadyImported}
                  className={`shrink-0 text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl transition active:scale-95 ${
                    alreadyImported
                      ? 'bg-green-100 text-green-600 cursor-default'
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {alreadyImported ? '✓ Added' : '+ Add'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {!loading && !error && displayed.length > 0 && (
        <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest pt-2">
          {displayed.length} meeting{displayed.length !== 1 ? 's' : ''} · Central Washington Area (BMLT Live)
        </p>
      )}
    </div>
  );
};

export default MeetingFinder;
