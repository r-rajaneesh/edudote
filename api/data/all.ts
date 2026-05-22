import { db } from '../../src/lib/server/database';
import { getUserIdFromRequest } from '../../src/lib/server/auth-utils';

export default async function handler(req: Request) {
    if (req.method !== 'GET') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    try {
        const userId = getUserIdFromRequest(req);
        if (!userId) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
        }

        const [faculty, courses, rooms, timetable, recentActivity, requests] = await Promise.all([
            db.getAllFaculty(userId),
            db.getAllCourses(userId),
            db.getAllRooms(userId),
            db.getTimetable(userId),
            db.getRecentActivity(userId, 5),
            db.getFacultyRequests(userId)
        ]);

        const pendingRequestsCount = requests.filter((r: any) => r.status === 'pending').length;

        const groupedFaculty = faculty.reduce((acc: any, f: any) => {
            const dept = f.department || 'Other';
            if (!acc[dept]) acc[dept] = [];
            acc[dept].push(f);
            return acc;
        }, {});

        return new Response(JSON.stringify({
            faculty: groupedFaculty,
            courses,
            rooms,
            timetable,
            recentActivity,
            pendingRequestsCount
        }), { 
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Data fetch error:', error);
        return new Response(JSON.stringify({ error: 'Failed to fetch data' }), { status: 500 });
    }
}
