import { db } from '../../src/lib/server/database';

export default async function handler(req: Request) {
    if (req.method !== 'GET') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    try {
        const timetable = await db.getTimetable();
        const allFaculty = await db.getAllFaculty();
        
        // Extract unique faculty IDs from timetable
        const scheduledFacultyIds = new Set(timetable.map(slot => slot.faculty_id).filter(id => id));
        
        const scheduledFacultyList = allFaculty.filter(f => scheduledFacultyIds.has(f.id));
        
        // Group by department
        const groupedScheduledFaculty = scheduledFacultyList.reduce((acc: any, f: any) => {
            const dept = f.department || 'Other';
            if (!acc[dept]) acc[dept] = [];
            acc[dept].push(f);
            return acc;
        }, {});

        return new Response(JSON.stringify({
            scheduledFaculty: groupedScheduledFaculty,
            totalScheduled: scheduledFacultyList.length
        }), { 
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
