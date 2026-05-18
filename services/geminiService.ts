
import { GoogleGenAI, Type } from "@google/genai";
import { AttendanceRecord, UserProfile } from "../types";

export const getAttendanceSummary = async (records: AttendanceRecord[], profile: UserProfile): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const recordList = records
    .map(r => `- ${r.meetingName} on ${r.date} (${r.status})`)
    .join('\n');

  const prompt = `
    Analyze the following recovery meeting attendance history for a user.
    User Name: ${profile.name}
    Case Number/Info: ${profile.caseNumber || 'N/A'}
    
    Attendance Logs:
    ${recordList}

    Provide a professional, concise summary that could be used for a court or treatment program report. 
    Highlight the consistency of attendance, the variety of meetings (if any), and overall compliance.
    Maintain a supportive yet objective tone.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "No summary available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate AI summary. Please check connection.";
  }
};

export const getRecoveryInsights = async (records: AttendanceRecord[]): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    Based on this list of recovery meetings attended, identify the top themes or "meeting style" profile for this user.
    Meetings: ${records.map(r => r.meetingName).join(', ')}

    Return the response in JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            profileType: { type: Type.STRING },
            suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            encouragement: { type: Type.STRING }
          },
          required: ["profileType", "suggestedNextSteps", "encouragement"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    return { profileType: 'Standard', suggestedNextSteps: ['Continue attending meetings'], encouragement: 'Keep going!' };
  }
};
