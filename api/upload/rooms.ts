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
        const data = await req.json();
        
        const processedData = data.map((item: any) => ({
            room_number: String(item.room_number || item.Room_Number || item['Room Number'] || item.room),
            capacity: Number(item.capacity || item.Capacity || 60),
            type: item.type || item.Type || 'Theory',
            building: item.building || item.Building,
            department: item.department || item.Department,
            equipment: Array.isArray(item.equipment) ? item.equipment : []
        }));

        await db.bulkInsertRooms(userId, processedData);

        return new Response(JSON.stringify({
            message: 'Room data uploaded successfully',
            count: processedData.length
        }), { status: 200 });
    } catch (error: any) {
        console.error('Room upload error:', error);
        return new Response(JSON.stringify({ error: error.message || 'Failed to upload room data' }), { status: 500 });
    }
}
