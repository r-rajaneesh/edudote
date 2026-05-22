import { supabase } from '../../src/lib/server/supabase';

export default async function handler(req: Request) {
    if (req.method !== 'GET') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    try {
        const { data, error } = await supabase
            .from('system_settings')
            .select('value')
            .eq('key', 'current_timetable')
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 is 'not found'
            throw error;
        }

        return new Response(JSON.stringify({ 
            timetable: data?.value || null 
        }), { 
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        console.error("Fetch current timetable error:", error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
