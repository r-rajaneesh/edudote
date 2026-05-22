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
            name: item.name || item.Name,
            email: item.email || item.Email,
            designation: item.designation || item.Designation,
            rank: Number(item.rank || item.Rank),
            department: item.department || item.Department,
            is_available: item.is_available ?? true
        }));

        await db.bulkInsertFaculty(userId, processedData);

        return new Response(JSON.stringify({
            message: 'Faculty data uploaded successfully',
            count: processedData.length
        }), { status: 200 });
    } catch (error: any) {
        console.error('Faculty upload error:', error);
        return new Response(JSON.stringify({ error: error.message || 'Failed to upload faculty data' }), { status: 500 });
    }
}
