import { db } from '../../../src/lib/server/database';
import { getUserIdFromRequest } from '../../../src/lib/server/auth-utils';

export default async function handler(req: Request, params: any) {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    if (req.method !== 'PUT') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    const { id } = params;
    if (!id) {
        return new Response(JSON.stringify({ error: 'Missing request ID' }), { status: 400 });
    }

    try {
        const { status } = await req.json();
        await db.updateFacultyRequestStatus(userId, id, status);
        await db.logActivity(userId, `Faculty request ${status}`, 'request');
        
        return new Response(JSON.stringify({ message: `Request ${status} successfully` }), { status: 200 });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
