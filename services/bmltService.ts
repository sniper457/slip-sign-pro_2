
import { Meeting } from "../types";

/**
 * Candidate URLs for the WSZF BMLT Root.
 * The user has confirmed that 'bmlt.wszf.org' is the active endpoint.
 */
const BMLT_CANDIDATES = [
  "https://bmlt.wszf.org/main_server/client_interface/json/",
  "https://meetings.wszf.org/main_server/client_interface/json/",
  "https://wszf.org/main_server/client_interface/json/",
];

/**
 * Robust fetcher with fallback proxies and multi-path retry logic.
 * Uses CORS proxies to bypass browser restrictions on external directory servers.
 */
const smartFetch = async (query: string): Promise<any> => {
  let lastError: Error | null = null;

  // Iterate through potential BMLT subdomains
  for (const root of BMLT_CANDIDATES) {
    const targetUrl = `${root}${query}`;
    
    // Fallback proxy list: AllOrigins is generally best, CodeTabs as backup
    const proxies = [
      (url: string) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}&ts=${Date.now()}`,
      (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
    ];

    for (const proxyFn of proxies) {
      try {
        const proxyUrl = proxyFn(targetUrl);
        const response = await fetch(proxyUrl);
        
        if (!response.ok) continue;

        const data = await response.json();
        
        // Handle different proxy response structures
        let contents = typeof data === 'string' ? data : (data.contents || JSON.stringify(data));

        if (!contents || contents.trim() === "") continue;

        // Detection for common server-side error pages (404, 500 HTML)
        const trimmed = contents.trim().toLowerCase();
        if (trimmed.startsWith("<!doctype html") || trimmed.startsWith("<html") || trimmed.includes("<title>page not found") || trimmed.includes("404 not found")) {
          console.warn(`Path returned HTML (Likely 404): ${targetUrl}`);
          break; // Try next root candidate
        }

        try {
          const parsed = JSON.parse(contents);
          // BMLT usually returns an array for search results
          if (parsed) return parsed;
        } catch (e) {
          // If content isn't JSON, it's likely a text error message from the server
          continue;
        }
      } catch (err: any) {
        lastError = err;
        continue;
      }
    }
  }

  throw lastError || new Error("Connection failed. The directory server at bmlt.wszf.org may be temporarily unavailable.");
};

const mapBmltToSSP = (data: any[]): Meeting[] => {
  if (!Array.isArray(data)) return [];
  
  return data.map((m: any) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const day = m.weekday_tinyint ? days[parseInt(m.weekday_tinyint) - 1] : '';
    const time = m.start_time ? m.start_time.substring(0, 5) : 'TBD';
    const uniqueId = m.id_bigint || m.id || Math.random().toString(36).substr(2, 7);
    
    return {
      id: `bmlt-${uniqueId}`,
      externalId: String(uniqueId),
      source: 'bmlt',
      name: m.meeting_name || "NA Meeting",
      location: `${m.location_text || ''} ${m.location_street || ''}, ${m.location_municipality || ''}`.trim(),
      dateTime: `${day} ${time}`,
      type: (m.formats || "NA").split(',')[0],
      verificationCode: `BMLT-${String(uniqueId).slice(-3)}`,
      secretaryName: "BMLT Directory",
      isActive: true,
      lastSeen: new Date().toISOString()
    };
  });
};

export const fetchBmltMeetings = async (): Promise<Meeting[]> => {
  // switcher=GetSearchResults: Standard BMLT query
  // services=8: Central Washington Service Body
  const query = "?switcher=GetSearchResults&services=8&lang_enum=en&sort_keys=weekday_tinyint,start_time";
  try {
    const data = await smartFetch(query);
    return mapBmltToSSP(data);
  } catch (error: any) {
    console.error("BMLT Fetch Error:", error.message);
    throw new Error("Unable to link with WSZF servers. Please verify your internet connection or try again later.");
  }
};

export const searchBmltMeetings = async (queryStr: string): Promise<Meeting[]> => {
  const query = `?switcher=GetSearchResults&services=8&lang_enum=en&meeting_key=search_string&meeting_key_value=${encodeURIComponent(queryStr)}&sort_keys=weekday_tinyint,start_time`;
  try {
    const data = await smartFetch(query);
    return mapBmltToSSP(data);
  } catch (error: any) {
    console.error("BMLT Search Error:", error.message);
    throw new Error("Search unavailable. The directory connection was interrupted.");
  }
};
