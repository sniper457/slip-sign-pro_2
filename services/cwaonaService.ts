
import { Meeting } from "../types";

const proxyFetch = async (url: string): Promise<any> => {
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}&timestamp=${Date.now()}`;
  const response = await fetch(proxyUrl);
  if (!response.ok) throw new Error("Proxy connection failed");
  const data = await response.json();
  return JSON.parse(data.contents);
};

const normalizeCwaonaMeeting = (m: any): Meeting => {
  return {
    id: `cwa-${m.id || Math.random().toString(36).substr(2, 5)}`,
    externalId: String(m.id),
    source: 'cwaona',
    name: m.name || "NA Meeting",
    location: `${m.location || ''} ${m.address || ''}, ${m.city || ''}`.trim(),
    dateTime: m.time || "TBD",
    type: "NA",
    verificationCode: `CWA-${String(m.id).slice(-3)}`,
    secretaryName: "CWAONA Official",
    isActive: true,
    lastSeen: new Date().toISOString()
  };
};

export const fetchCwaonaMeetings = async (): Promise<Meeting[]> => {
  const URL = "https://cwaona.org/json"; // Standard JSON endpoint
  try {
    const data = await proxyFetch(URL);
    return Array.isArray(data) ? data.map(normalizeCwaonaMeeting) : [];
  } catch (error) {
    console.error("CWAONA Fetch Error:", error);
    return [];
  }
};

export const syncMeetings = (current: Meeting[], incoming: Meeting[], source: 'cwaona' | 'bmlt'): Meeting[] => {
  const now = new Date().toISOString();
  const incomingMap = new Map(incoming.map(m => [m.externalId, m]));

  const finalCollection = current.map(existing => {
    if (existing.source !== source) return existing;
    const fresh = incomingMap.get(existing.externalId!);
    if (fresh) {
      incomingMap.delete(existing.externalId!);
      return { ...existing, ...fresh, isActive: true, lastSeen: now };
    } else {
      return { ...existing, isActive: false };
    }
  });

  incomingMap.forEach(fresh => {
    finalCollection.push({ ...fresh, isActive: true, lastSeen: now });
  });

  return finalCollection;
};
