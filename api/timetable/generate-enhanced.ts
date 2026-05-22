import { generateTimetable } from '../../src/lib/server/ai-service';
import { generateBasicTimetable } from '../../src/lib/server/algorithm';
import { getUserIdFromRequest } from '../../src/lib/server/auth-utils';
import { db } from '../../src/lib/server/database';

export default async function handler(req: Request) {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    try {
        const body = await req.json();
        
        let timetable;
        let message = `Timetable generated successfully!`;

        try {
            const aiResult = await generateTimetable(userId, body.settings, body.constraints);
            if (aiResult && aiResult.timetable && aiResult.timetable.length > 0) {
                if (Array.isArray(aiResult.timetable)) {
                    timetable = {};
                    aiResult.timetable.forEach((d: any) => {
                        timetable[d.day] = d.classes;
                    });
                } else {
                    timetable = aiResult.timetable;
                }
            }
        } catch (e) {
            console.warn("AI generation failed, falling back to algorithm:", e);
        }

        if (!timetable) {
            timetable = await generateBasicTimetable(userId);
            message = "Timetable generated using fallback algorithm.";
        }
        
        await db.logActivity(userId, 'New timetable generated via AI / Enhanced', 'timetable');

        return new Response(JSON.stringify({
            success: true,
            message,
            timetable
        }), { 
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Generation error:', error);
        return new Response(JSON.stringify({ error: 'Failed to generate timetable' }), { status: 500 });
    }
}
