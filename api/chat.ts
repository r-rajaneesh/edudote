import { db } from '../src/lib/server/database';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateTimetable } from '../src/lib/server/ai-service';
import { supabase } from '../src/lib/server/supabase';
import { getUserIdFromRequest } from '../src/lib/server/auth-utils';
import ollama from 'ollama';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'gemma2';

export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    try {
        const body = await req.json();
        const userPrompt = body.prompt || "";
        
        const userId = getUserIdFromRequest(req);
        if (!userId) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
        }

        // Fetch some institutional context to answer general questions
        const [faculty, courses, rooms] = await Promise.all([
            db.getAllFaculty(userId),
            db.getAllCourses(userId),
            db.getAllRooms(userId)
        ]);

        const systemPrompt = `
<system_instructions>
You are Sangam AI, the intelligent assistant for the EDUDOTE Classroom Management System.
You help administrators manage their institution.
Answer the user's question concisely. Be helpful and polite.

If the user wants to add data, or generate a timetable, use the provided tools.
</system_instructions>

<institutional_data>
<summary>
Faculty count: ${faculty.length}
Courses count: ${courses.length}
Rooms count: ${rooms.length}
</summary>
<faculty_list>
${faculty.map((f: any) => f.name).join(', ')}
</faculty_list>
<course_list>
${courses.map((c: any) => c.course_code).join(', ')}
</course_list>
</institutional_data>

<user_query>
${userPrompt}
</user_query>

${body.files && body.files.length > 0 ? `
<attached_files>
${body.files.map((file: any) => `
<file name="${file.name}">
${file.content}
</file>
`).join('\n')}
</attached_files>
` : ''}
`;

        const toolDeclarations = [
            {
                name: "add_faculty",
                description: "Add new faculty members to the database",
                parameters: {
                    type: "object",
                    properties: {
                        facultyList: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    name: { type: "string" },
                                    email: { type: "string" },
                                    designation: { type: "string" },
                                    rank: { type: "number" },
                                    department: { type: "string" }
                                },
                                required: ["name", "email", "designation", "rank", "department"]
                            }
                        }
                    },
                    required: ["facultyList"]
                }
            },
            {
                name: "add_courses",
                description: "Add new courses to the database",
                parameters: {
                    type: "object",
                    properties: {
                        courseList: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    course_code: { type: "string" },
                                    course_name: { type: "string" },
                                    credits: { type: "number" },
                                    type: { type: "string", description: "Theory or Lab" },
                                    faculty_id: { type: "string", description: "Optional UUID" }
                                },
                                required: ["course_code", "course_name", "credits", "type"]
                            }
                        }
                    },
                    required: ["courseList"]
                }
            },
            {
                name: "add_rooms",
                description: "Add new rooms to the database",
                parameters: {
                    type: "object",
                    properties: {
                        roomList: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    room_number: { type: "string" },
                                    capacity: { type: "number" },
                                    type: { type: "string", description: "Theory or Lab" },
                                    building: { type: "string" },
                                    department: { type: "string" },
                                    equipment: { type: "array", items: { type: "string" } }
                                },
                                required: ["room_number"]
                            }
                        }
                    },
                    required: ["roomList"]
                }
            },
            {
                name: "generate_timetable",
                description: "Trigger the generation of a new timetable",
                parameters: { type: "object", properties: {} }
            }
        ];

        let text = "";
        let functionCalls: any[] = [];

        if (AI_PROVIDER === 'ollama') {
            const ollamaTools = toolDeclarations.map(t => ({ type: "function", function: t }));
            const response = await ollama.generate({
                model: OLLAMA_MODEL,
                prompt: systemPrompt,
                tools: ollamaTools as any,
                stream: false
            });
            text = response.response.trim();
            // In ollama.generate tool_calls might be attached? Not always standard. ollama.chat is better for tools.
            // If we're using generate, it might not return tool_calls. Let's just fallback to the response text parsing for Ollama.
            // Actually, we should use ollama.chat for tools. Let's adjust to ollama.chat.
        } else {
            if (!GEMINI_API_KEY) {
                return new Response(JSON.stringify({ success: false, message: "GEMINI_API_KEY is not configured." }));
            }

            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
            const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
            // NOTE: GoogleGenerativeAI Function calling requires specific types, we typecast
            const model = genAI.getGenerativeModel({ model: modelName, tools: [{ functionDeclarations: toolDeclarations as any }] });
            const result = await model.generateContent(systemPrompt);
            text = result.response.text().trim();
            
            const calls = result.response.functionCalls();
            if (calls) {
                functionCalls = calls;
            }
        }

        // Handle Ollama chat fallback for tools
        if (AI_PROVIDER === 'ollama') {
            const ollamaTools = toolDeclarations.map(t => ({ type: "function", function: t }));
            const response = await ollama.chat({
                model: OLLAMA_MODEL,
                messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
                tools: ollamaTools as any
            });
            text = response.message.content;
            if (response.message.tool_calls) {
                functionCalls = response.message.tool_calls.map(tc => ({
                    name: tc.function.name,
                    args: tc.function.arguments
                }));
            }
        }

        // Execute function calls
        if (functionCalls && functionCalls.length > 0) {
            for (const call of functionCalls) {
                if (call.name === "generate_timetable") {
                    const aiResult = await generateTimetable(body.settings, body.constraints);
                    
                    let timetable;
                    if (aiResult && aiResult.timetable && aiResult.timetable.length > 0) {
                        if (Array.isArray(aiResult.timetable)) {
                            timetable = {};
                            aiResult.timetable.forEach((d: any) => { timetable[d.day] = d.classes; });
                        } else {
                            timetable = aiResult.timetable;
                        }
                    } else if (aiResult && !aiResult.timetable) {
                        timetable = aiResult;
                    }
                    
                    if (timetable) {
                        await supabase.from('system_settings').upsert({ user_id: userId, key: 'current_timetable', value: timetable }, { onConflict: 'user_id, key' });
                        return new Response(JSON.stringify({ success: true, action: 'generated', message: "I have successfully generated and saved a new timetable!" }), { status: 200, headers: { 'Content-Type': 'application/json' } });
                    } else {
                        return new Response(JSON.stringify({ success: false, message: "I tried to generate the timetable but encountered an error." }), { status: 200, headers: { 'Content-Type': 'application/json' } });
                    }
                }

                try {
                    let addedCount = 0;
                    if (call.name === "add_faculty" && call.args.facultyList) {
                        for (const item of call.args.facultyList) {
                            await db.createFaculty(userId, item.name, item.email, item.designation, item.rank || 1, item.department);
                            addedCount++;
                        }
                        return new Response(JSON.stringify({ success: true, action: 'added_data', message: `Successfully added ${addedCount} faculty member(s) to the database.` }), { status: 200, headers: { 'Content-Type': 'application/json' } });
                    } else if (call.name === "add_courses" && call.args.courseList) {
                        for (const item of call.args.courseList) {
                            await db.createCourse(userId, item.course_code, item.course_name, item.credits, item.type || "Theory", item.faculty_id);
                            addedCount++;
                        }
                        return new Response(JSON.stringify({ success: true, action: 'added_data', message: `Successfully added ${addedCount} course(s) to the database.` }), { status: 200, headers: { 'Content-Type': 'application/json' } });
                    } else if (call.name === "add_rooms" && call.args.roomList) {
                        for (const item of call.args.roomList) {
                            await db.createRoom(userId, { ...item });
                            addedCount++;
                        }
                        return new Response(JSON.stringify({ success: true, action: 'added_data', message: `Successfully added ${addedCount} room(s) to the database.` }), { status: 200, headers: { 'Content-Type': 'application/json' } });
                    }
                } catch (err: any) {
                    return new Response(JSON.stringify({ success: false, message: `Failed to execute function: ${err.message}` }), { status: 200, headers: { 'Content-Type': 'application/json' } });
                }
            }
        }

        return new Response(JSON.stringify({
            success: true,
            action: 'chat',
            message: text || "I completed the action but don't have anything else to say."
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });

    } catch (error) {
        console.error('Chat error:', error);
        return new Response(JSON.stringify({ error: 'Failed to process chat' }), { status: 500 });
    }
}
