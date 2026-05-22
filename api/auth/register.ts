import { db } from '../../src/lib/server/database';

export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
    }

    try {
        const { email, password, role, name, department } = await req.json();
        
        const existingUser = await db.getUserByEmail(email);
        if (existingUser) {
            return new Response(JSON.stringify({ error: 'User already exists' }), { status: 400 });
        }

        const userId = await db.createUser(email, password, role, name, department);

        return new Response(JSON.stringify({
            message: 'User registered successfully',
            id: userId
        }), { 
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Registration error:', error);
        return new Response(JSON.stringify({ error: 'Failed to register user' }), { status: 500 });
    }
}
