import { supabase } from './supabase';
import bcrypt from 'bcryptjs';

export interface User {
    id: string;
    email: string;
    password?: string;
    role: 'admin' | 'faculty' | 'tutor' | 'ac' | 'hod';
    name: string;
    department?: string;
    created_at: string;
}

export interface Faculty {
    id: string;
    name: string;
    email: string;
    designation: string;
    rank: number;
    department: string;
    is_available: boolean;
}

export interface Course {
    id: string;
    course_code: string;
    course_name: string;
    credits: number;
    type: 'Theory' | 'Lab' | 'Project' | 'Misc';
    faculty_id: string;
    created_at: string;
}

export interface TimetableSlot {
    id: string;
    day: string;
    period: number;
    start_time: string;
    end_time: string;
    course_id: string;
    faculty_id: string;
    room: string;
    is_lab: boolean;
    lab_assistant_id?: string;
}

export interface FacultyRequest {
    id: string;
    original_faculty_id: string;
    requested_faculty_id: string;
    course_id: string;
    day: string;
    period: number;
    status: 'pending' | 'accepted' | 'rejected' | 'approved';
    created_at: string;
    approved_by?: string;
}

export interface ChatMessage {
    id: string;
    user_id: string;
    username: string;
    message: string;
    created_at: string;
    room?: string;
}

class DatabaseManager {
    // User management methods
    async createUser(email: string, password: string, role: string, name: string, department?: string): Promise<string> {
        const hashedPassword = await bcrypt.hash(password, 10);
        const { data, error } = await supabase
            .from('users')
            .insert([{ email, password: hashedPassword, role, name, department }])
            .select()
            .single();

        if (error) throw error;
        return data.id;
    }

    async getUserByEmail(email: string): Promise<User | null> {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (error) return null;
        return data as User;
    }

    async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
        return await bcrypt.compare(password, hashedPassword);
    }

    // Faculty management methods
    async createFaculty(userId: string, name: string, email: string, designation: string, rank: number, department: string): Promise<string> {
        const { data, error } = await supabase
            .from('faculty')
            .insert([{ user_id: userId, name, email, designation, rank, department }])
            .select()
            .single();

        if (error) throw error;
        return data.id;
    }

    async getAllFaculty(userId: string): Promise<Faculty[]> {
        const { data, error } = await supabase
            .from('faculty')
            .select('*')
            .eq('user_id', userId)
            .order('rank')
            .order('name');

        if (error) throw error;
        return data as Faculty[];
    }

    async updateFaculty(userId: string, id: string, facultyData: Partial<Faculty>): Promise<void> {
        const { error } = await supabase
            .from('faculty')
            .update(facultyData)
            .eq('id', id)
            .eq('user_id', userId);

        if (error) throw error;
    }

    async deleteFaculty(userId: string, id: string): Promise<void> {
        const { error } = await supabase
            .from('faculty')
            .delete()
            .eq('id', id)
            .eq('user_id', userId);

        if (error) throw error;
    }

    async getAvailableFaculty(userId: string): Promise<Faculty[]> {
        const { data, error } = await supabase
            .from('faculty')
            .select('*')
            .eq('user_id', userId)
            .eq('is_available', true)
            .order('rank')
            .order('name');

        if (error) throw error;
        return data as Faculty[];
    }

    // Course management methods
    async createCourse(userId: string, courseCode: string, courseName: string, credits: number, type: string, facultyId?: string): Promise<string> {
        const { data, error } = await supabase
            .from('courses')
            .insert([{ user_id: userId, course_code: courseCode, course_name: courseName, credits, type, faculty_id: facultyId }])
            .select()
            .single();

        if (error) throw error;
        return data.id;
    }

    async getAllCourses(userId: string): Promise<Course[]> {
        const { data, error } = await supabase
            .from('courses')
            .select('*')
            .eq('user_id', userId)
            .order('course_code');

        if (error) throw error;
        return data as Course[];
    }

    async updateCourse(userId: string, id: string, courseData: Partial<Course>): Promise<void> {
        const { error } = await supabase
            .from('courses')
            .update(courseData)
            .eq('id', id)
            .eq('user_id', userId);

        if (error) throw error;
    }

    async deleteCourse(userId: string, id: string): Promise<void> {
        const { error } = await supabase
            .from('courses')
            .delete()
            .eq('id', id)
            .eq('user_id', userId);

        if (error) throw error;
    }

    // Timetable management methods
    async createTimetableSlot(userId: string, slot: Omit<TimetableSlot, 'id'>): Promise<string> {
        const { data, error } = await supabase
            .from('timetable_slots')
            .insert([{ ...slot, user_id: userId }])
            .select()
            .single();

        if (error) throw error;
        return data.id;
    }

    async getTimetable(userId: string): Promise<any> {
        // First try to get the full persisted state from settings
        const { data: settingsData } = await supabase
            .from('system_settings')
            .select('value')
            .eq('key', 'current_timetable')
            .eq('user_id', userId)
            .single();

        if (settingsData?.value) {
            return settingsData.value;
        }

        // Fallback to slots if no persisted state exists
        const { data, error } = await supabase
            .from('timetable_slots')
            .select(`
                *,
                courses (course_code, course_name),
                faculty!faculty_id (name),
                lab_assistant:faculty!lab_assistant_id (name)
            `)
            .eq('user_id', userId)
            .order('day')
            .order('period');

        if (error) throw error;
        return data;
    }

    async clearTimetable(userId: string): Promise<void> {
        const { error } = await supabase
            .from('timetable_slots')
            .delete()
            .eq('user_id', userId);

        if (error) throw error;
    }

    // Faculty request methods
    async createFacultyRequest(userId: string, request: Omit<FacultyRequest, 'id' | 'created_at' | 'status'>): Promise<string> {
        const { data, error } = await supabase
            .from('faculty_requests')
            .insert([{ ...request, user_id: userId }])
            .select()
            .single();

        if (error) throw error;
        return data.id;
    }

    async getFacultyRequests(userId: string): Promise<any[]> {
        const { data, error } = await supabase
            .from('faculty_requests')
            .select(`
                *,
                original_faculty:faculty!original_faculty_id (name),
                requested_faculty:faculty!requested_faculty_id (name),
                courses (course_code, course_name)
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    async updateFacultyRequestStatus(userId: string, id: string, status: string): Promise<void> {
        const { error } = await supabase
            .from('faculty_requests')
            .update({ status })
            .eq('id', id)
            .eq('user_id', userId);

        if (error) throw error;
    }

    // Bulk insertion
    async bulkInsertFaculty(userId: string, facultyData: any[]): Promise<void> {
        const { error: deleteError } = await supabase.from('faculty').delete().eq('user_id', userId);
        if (deleteError) throw deleteError;
        const dataWithUser = facultyData.map(d => ({ ...d, user_id: userId }));
        const { error } = await supabase.from('faculty').insert(dataWithUser);
        if (error) throw error;
    }

    async bulkInsertCourses(userId: string, coursesData: any[]): Promise<void> {
        const { error: deleteError } = await supabase.from('courses').delete().eq('user_id', userId);
        if (deleteError) throw deleteError;
        const dataWithUser = coursesData.map(d => ({ ...d, user_id: userId }));
        const { error } = await supabase.from('courses').insert(dataWithUser);
        if (error) throw error;
    }

    async bulkInsertRooms(userId: string, roomsData: any[]): Promise<void> {
        const { error: deleteError } = await supabase.from('rooms').delete().eq('user_id', userId);
        if (deleteError) throw deleteError;
        const dataWithUser = roomsData.map(d => ({ ...d, user_id: userId }));
        const { error } = await supabase.from('rooms').insert(dataWithUser);
        if (error) throw error;
    }

    async getAllRooms(userId: string): Promise<any[]> {
        const { data, error } = await supabase
            .from('rooms')
            .select('*')
            .eq('user_id', userId)
            .order('room_number');

        if (error) throw error;
        return data;
    }

    async createRoom(userId: string, room: any): Promise<void> {
        const { error } = await supabase.from('rooms').insert([{ ...room, user_id: userId }]);
        if (error) throw error;
    }

    async updateRoom(userId: string, roomNumber: string, roomData: any): Promise<void> {
        const { error } = await supabase.from('rooms').update(roomData).eq('room_number', roomNumber).eq('user_id', userId);
        if (error) throw error;
    }

    async deleteRoom(userId: string, roomNumber: string): Promise<void> {
        const { error } = await supabase.from('rooms').delete().eq('room_number', roomNumber).eq('user_id', userId);
        if (error) throw error;
    }

    // Chat methods
    async createChatMessage(userId: string, username: string, message: string, room: string = 'general'): Promise<string> {
        const { data, error } = await supabase
            .from('chat_messages')
            .insert([{ user_id: userId, username, message, room }])
            .select()
            .single();

        if (error) throw error;
        return data.id;
    }

    async getRecentChatMessages(room: string = 'general', limit: number = 20): Promise<ChatMessage[]> {
        const { data, error } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('room', room)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return data as ChatMessage[];
    }

    async getSettings(userId: string, key: string): Promise<any> {
        const { data, error } = await supabase
            .from('system_settings')
            .select('value')
            .eq('user_id', userId)
            .eq('key', key)
            .single();

        if (error) return null;
        return data.value;
    }

    async updateSettings(userId: string, key: string, value: any): Promise<void> {
        const { error } = await supabase
            .from('system_settings')
            .upsert({ user_id: userId, key, value, updated_at: new Date().toISOString() });

        if (error) throw error;
    }

    // --- ACTIVITY LOGS ---
    async logActivity(userId: string, title: string, type: string) {
        const { error } = await supabase
            .from('activity_logs')
            .insert([{ user_id: userId, title, type }]);
        if (error) console.error("Failed to log activity:", error.message);
    }

    async getRecentActivity(userId: string, limit: number = 5) {
        const { data, error } = await supabase
            .from('activity_logs')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(limit);
        
        if (error) return [];
        return data;
    }
}

export const db = new DatabaseManager();
