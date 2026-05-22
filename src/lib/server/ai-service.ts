import { GoogleGenerativeAI } from "@google/generative-ai";
import ollama from "ollama";
import { db } from "./database";

const AI_PROVIDER = process.env.AI_PROVIDER || "gemini"; // "gemini" or "ollama"
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "gemma2";
const OLLAMA_HOST = process.env.OLLAMA_HOST || "http://localhost:11434";

function buildPrompt(facultyData: any[], coursesData: any[], roomsData: any[], config: any, rules: any[]): string {
    const enabledRules = rules.filter(r => r.enabled).map(r => `- ${r.name}: ${r.value}`).join('\n');

    return `
You are an advanced timetable generator. Generate a comprehensive weekly timetable based on the following specific institutional settings and data.

📅 INSTITUTIONAL CONFIGURATION:
- Working Days: ${config.working_days.join(', ')}
- Classes per Day: ${config.periods_per_day}
- Class Duration: ${config.period_duration} minutes
- Start Time: ${config.start_time}
- End Time: ${config.end_time}
- Mandatory Lunch: After period ${config.lunch_break_after} (${config.lunch_duration} minutes)
- Custom Breaks: ${config.breaks?.map((b: any) => `${b.name} after period ${b.after_period} for ${b.duration} mins`).join(', ') || 'None'}

⚖️ ENFORCED RULES & CONSTRAINTS:
${enabledRules}
- FACULTY: No double-booking, respect max consecutive hours.
- COURSES: Distribute slots according to credit hours (${config.working_days.length} days available).
- ROOMS: No room overlaps.

DATA:
Faculty: ${JSON.stringify(facultyData)}
Courses: ${JSON.stringify(coursesData)}
Rooms: ${JSON.stringify(roomsData)}

RESPONSE FORMAT:
Return ONLY a valid JSON object with this exact structure:
{
  "timetable": [
    {
      "day": "Monday",
      "classes": [
        {
          "period": 1,
          "startTime": "8:45 AM",
          "endTime": "9:35 AM",
          "courseCode": "CS101",
          "courseName": "Intro to CS",
          "faculty": ["Prof. Smith"],
          "room": "201",
          "type": "Theory",
          "assistant": null
        }
      ]
    }
  ]
}
`.trim();
}

function extractJson(text: string): any {
    try {
        return JSON.parse(text.trim());
    } catch (e) {
        const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
        if (jsonMatch && jsonMatch[1]) {
            try { return JSON.parse(jsonMatch[1]); } catch (e) {}
        }
        const jsonObjectMatch = text.match(/\{[\s\S]*\}/);
        if (jsonObjectMatch) {
            try { return JSON.parse(jsonObjectMatch[0]); } catch (e) {}
        }
        return null;
    }
}

async function generateWithGemini(prompt: string) {
    if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not set");
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    return result.response.text();
}

async function generateWithOllama(prompt: string) {
    const response = await ollama.generate({
        model: OLLAMA_MODEL,
        prompt: prompt,
        format: 'json',
        stream: false,
    });
    return response.response;
}

export async function generateTimetable(userId: string, settings?: any, constraints?: string[]) {
    try {
        const [faculty, courses, rooms, config, rules] = await Promise.all([
            db.getAllFaculty(userId),
            db.getAllCourses(userId),
            db.getAllRooms(userId),
            db.getSettings(userId, 'timetable_config'),
            db.getSettings(userId, 'generation_rules')
        ]);

        const prompt = buildPrompt(
            faculty, 
            courses, 
            rooms, 
            config || { periods_per_day: 8, working_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], start_time: "08:30", period_duration: 50, lunch_break_after: 4, lunch_duration: 60 },
            rules || []
        );
        let responseText = "";

        if (AI_PROVIDER === "ollama") {
            console.log(`Using Ollama (${OLLAMA_MODEL}) to generate timetable...`);
            responseText = await generateWithOllama(prompt);
        } else {
            console.log("Using Gemini to generate timetable...");
            responseText = await generateWithGemini(prompt);
        }

        const timetableJson = extractJson(responseText);
        return timetableJson || await generateFallbackTimetable(userId);

    } catch (error) {
        console.error(`Error generating timetable with ${AI_PROVIDER}:`, error);
        return await generateFallbackTimetable(userId);
    }
}

async function generateFallbackTimetable(userId: string) {
    console.warn("Using fallback algorithmic generator.");
    const { generateBasicTimetable } = await import("./algorithm");
    const rawTimetable = await generateBasicTimetable(userId);
    
    const formattedTimetable = Object.entries(rawTimetable).map(([day, classes]) => ({
        day,
        classes: classes.map((c: any) => ({
            period: c.period,
            startTime: c.startTime,
            endTime: c.endTime,
            courseCode: c.courseCode || "FREE",
            courseName: c.courseName || "Free Class",
            faculty: c.faculty || [],
            room: c.room || "N/A",
            type: c.type || "Theory"
        }))
    }));

    return { timetable: formattedTimetable };
}
