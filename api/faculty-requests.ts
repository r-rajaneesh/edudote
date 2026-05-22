import { db } from '../src/lib/server/database';
import { getUserIdFromRequest } from '../src/lib/server/auth-utils';

export default async function handler(req: Request) {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    if (req.method === 'GET') {
        try {
            const requests = await db.getFacultyRequests(userId);
            return new Response(JSON.stringify(requests), { status: 200 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    if (req.method === 'POST') {
        try {
            const body = await req.json();
            const id = await db.createFacultyRequest(userId, body);
            return new Response(JSON.stringify({ id, message: 'Request created' }), { status: 201 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
}
