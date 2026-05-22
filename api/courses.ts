import { db } from '../src/lib/server/database';
import { getUserIdFromRequest } from '../src/lib/server/auth-utils';

export default async function handler(req: Request) {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }
    if (req.method === 'GET') {
        try {
            const courses = await db.getAllCourses(userId);
            return new Response(JSON.stringify(courses), { 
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
            const id = await db.createCourse(userId, body.course_code, body.course_name, body.credits, body.type, body.faculty_id);
            return new Response(JSON.stringify({ id }), { status: 201 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    if (req.method === 'PUT') {
        try {
            const body = await req.json();
            const { id, ...data } = body;
            if (!id) return new Response(JSON.stringify({ error: 'Missing ID' }), { status: 400 });
            await db.updateCourse(userId, id, data);
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    if (req.method === 'DELETE') {
        try {
            const url = new URL(req.url);
            const id = url.searchParams.get('id');
            if (!id) return new Response(JSON.stringify({ error: 'Missing ID' }), { status: 400 });
            await db.deleteCourse(userId, id);
            return new Response(JSON.stringify({ success: true }), { status: 200 });
        } catch (error: any) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
}
