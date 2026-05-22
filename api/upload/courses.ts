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
        
        // Resolve Faculty Emails to UUIDs
        const allFaculty = await db.getAllFaculty(userId);
        const facultyMap = new Map(allFaculty.filter(f => f.email).map(f => [f.email.toLowerCase(), f.id]));

        const processedData = data.map((item: any) => {
            const facultyEmail = item.faculty_id || item.faculty_email || item.faculty;
            const resolvedId = typeof facultyEmail === 'string' ? facultyMap.get(facultyEmail.toLowerCase()) : null;
            
            return {
                course_code: item.course_code || item.code,
                course_name: item.course_name || item.name,
                credits: Number(item.credits),
                type: item.type || 'Theory',
                faculty_id: resolvedId || null
            };
        });

        await db.bulkInsertCourses(userId, processedData);

        return new Response(JSON.stringify({
            message: 'Course data uploaded successfully',
            count: processedData.length
        }), { status: 200 });
    } catch (error: any) {
        console.error('Course upload error:', error);
        return new Response(JSON.stringify({ error: error.message || 'Failed to upload course data' }), { status: 500 });
    }
}
