import { db } from '../../../src/lib/server/database';
import { getUserIdFromRequest } from '../../../src/lib/server/auth-utils';

export default async function handler(req: Request, params: any) {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    const { key } = params;
    if (!key) return new Response(JSON.stringify({ error: 'Missing key' }), { status: 400 });

    try {
        if (req.method === 'GET') {
            const value = await db.getSettings(userId, key);
            return new Response(JSON.stringify(value), { status: 200 });
        }

        if (req.method === 'POST') {
            const value = await req.json();
            await db.updateSettings(userId, key, value);
            return new Response(JSON.stringify({ message: 'Settings updated' }), { status: 200 });
        }
    } catch (error: any) {
        console.error(`Error in /api/settings/${key}:`, error);
        // If table doesn't exist, return null gracefully instead of 500
        if (error.code === 'PGRST205' || error.message?.includes('system_settings')) {
            return new Response(JSON.stringify(null), { status: 200 });
        }
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
}
