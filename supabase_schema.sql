    -- EDUDOTE Schema
    -- Run this in your Supabase SQL Editor

    DROP TABLE IF EXISTS chat_messages CASCADE;
    DROP TABLE IF EXISTS faculty_requests CASCADE;
    DROP TABLE IF EXISTS timetable_slots CASCADE;
    DROP TABLE IF EXISTS system_settings CASCADE;
    DROP TABLE IF EXISTS activity_logs CASCADE;
    DROP TABLE IF EXISTS courses CASCADE;
    DROP TABLE IF EXISTS rooms CASCADE;
    DROP TABLE IF EXISTS faculty CASCADE;
    DROP TABLE IF EXISTS users CASCADE;

    -- 1. Users Table
    CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'faculty', 'tutor', 'ac', 'hod')),
        name TEXT NOT NULL,
        department TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- 2. Faculty Table
    CREATE TABLE IF NOT EXISTS faculty (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        designation TEXT NOT NULL,
        rank INTEGER NOT NULL,
        department TEXT NOT NULL,
        is_available BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, email)
    );

    -- 3. Courses Table
    CREATE TABLE IF NOT EXISTS courses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        course_code TEXT NOT NULL,
        course_name TEXT NOT NULL,
        credits INTEGER NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('Theory', 'Lab', 'Project', 'Misc')),
        faculty_id UUID REFERENCES faculty(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, course_code)
    );

    -- 4. Rooms Table
    CREATE TABLE IF NOT EXISTS rooms (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        room_number TEXT NOT NULL,
        capacity INTEGER,
        type TEXT, -- 'Lab' or 'Theory'
        building TEXT,
        department TEXT,
        equipment TEXT[],
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, room_number)
    );

    -- 5. Timetable Slots Table
    CREATE TABLE IF NOT EXISTS timetable_slots (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        day TEXT NOT NULL,
        period INTEGER NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        faculty_id UUID REFERENCES faculty(id) ON DELETE CASCADE,
        room TEXT NOT NULL,
        is_lab BOOLEAN DEFAULT FALSE,
        lab_assistant_id UUID REFERENCES faculty(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- 6. Faculty Requests Table
    CREATE TABLE IF NOT EXISTS faculty_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        original_faculty_id UUID REFERENCES faculty(id) ON DELETE CASCADE,
        requested_faculty_id UUID REFERENCES faculty(id) ON DELETE CASCADE,
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        day TEXT NOT NULL,
        period INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'approved')),
        approved_by UUID REFERENCES users(id),
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- 7. Chat Messages Table
    CREATE TABLE IF NOT EXISTS chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        username TEXT NOT NULL,
        message TEXT NOT NULL,
        room TEXT DEFAULT 'general',
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Enable Realtime for Chat
    ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
    -- 8. System Settings Table
    CREATE TABLE IF NOT EXISTS system_settings (
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        key TEXT NOT NULL,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY(user_id, key)
    );

    -- 9. Activity Logs Table
    CREATE TABLE IF NOT EXISTS activity_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
    );
