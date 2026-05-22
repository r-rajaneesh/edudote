import { db } from '../src/lib/server/database';
import { getUserIdFromRequest } from '../src/lib/server/auth-utils';

export default async function handler(req: Request) {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    if (req.method === 'GET') {
        try {
            const rooms = await db.getAllRooms(userId);
            return new Response(JSON.stringify(rooms), { 
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    if (req.method === 'POST') {
        try {
            const body = await req.json();
            await db.createRoom(userId, body);
            return new Response(JSON.stringify({ success: true }), { status: 201 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    if (req.method === 'PUT') {
        try {
            const body = await req.json();
            const { room_number, ...data } = body;
            if (!room_number) return new Response(JSON.stringify({ error: 'Missing room_number' }), { status: 400 });
            await db.updateRoom(userId, room_number, data);
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    if (req.method === 'DELETE') {
        try {
            const url = new URL(req.url);
            const room_number = url.searchParams.get('id');
            if (!room_number) return new Response(JSON.stringify({ error: 'Missing ID' }), { status: 400 });
            await db.deleteRoom(userId, room_number);
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
}
