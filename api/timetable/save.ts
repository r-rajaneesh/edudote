import { supabase } from '../../src/lib/server/supabase';
import { db } from '../../src/lib/server/database';
import { getUserIdFromRequest } from '../../src/lib/server/auth-utils';

export default async function handler(req: Request) {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    try {
        const { timetable } = await req.json();
        
        await db.updateSettings(userId, 'current_timetable', timetable);

        return new Response(JSON.stringify({ message: 'Timetable saved successfully' }), { status: 200 });

    } catch (error: any) {
        console.error("Save error:", error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
