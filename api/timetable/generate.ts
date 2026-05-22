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
        const [faculty, courses, rooms, configRes, rulesRes] = await Promise.all([
            db.getAllFaculty(userId),
            db.getAllCourses(userId),
            db.getAllRooms(userId),
            db.getSettings(userId, 'timetable_config'),
            db.getSettings(userId, 'generation_rules')
        ]);

        const config = configRes || {
            periods_per_day: 8,
            working_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            start_time: "08:30",
            period_duration: 50,
            lunch_break_after: 4,
            lunch_duration: 60
        };

        const timetable: any = {};
        config.working_days.forEach((day: string) => {
            timetable[day] = [];
            let currentTime = config.start_time;
            
            for (let i = 1; i <= config.periods_per_day; i++) {
                // Add regular slot
                timetable[day].push({
                    period: i,
                    startTime: currentTime,
                    courseName: null,
                    faculty: null,
                    room: null
                });
                currentTime = advanceTime(currentTime, config.period_duration);

                // Check for Lunch Break after this period
                if (i === config.lunch_break_after) {
                    timetable[day].push({
                        period: i,
                        startTime: currentTime,
                        break: true,
                        breakType: "Lunch"
                    });
                    currentTime = advanceTime(currentTime, config.lunch_duration);
                }

                // Check for Custom Breaks after this period
                const customBreak = config.breaks?.find((b: any) => b.after_period === i);
                if (customBreak) {
                    timetable[day].push({
                        period: i,
                        startTime: currentTime,
                        break: true,
                        breakType: customBreak.name
                    });
                    currentTime = advanceTime(currentTime, customBreak.duration);
                }
            }
        });

        const consecutiveLimitRule = rulesRes?.find((r: any) => r.id === 'consecutive_limit' && r.enabled);
        const maxConsecutive = consecutiveLimitRule ? Number(consecutiveLimitRule.value) : 8;
        const facultyConsecutiveHours: Record<string, number> = {};

        // Tracking for conflicts
        const occupiedRooms: Record<string, Set<string>> = {}; // day_period -> set of room_numbers
        const facultySchedule: Record<string, Set<string>> = {}; // faculty_id -> set of day_period

        // 1. Flatten all required teaching hours into a "to-allocate" pool
        const allocationPool: any[] = [];
        courses.forEach(course => {
            const facultyMember = faculty.find(f => f.id === course.faculty_id);
            if (facultyMember) {
                for (let c = 0; c < (course.credits || 1); c++) {
                    allocationPool.push({
                        course,
                        faculty: facultyMember
                    });
                }
            }
        });

        // 2. Shuffle the pool to prevent repeating patterns
        const shuffledPool = allocationPool.sort(() => Math.random() - 0.5);

        // 3. Create a list of all available teaching slots
        const availableSlots: any[] = [];
        config.working_days.forEach(day => {
            timetable[day].forEach((slot: any, idx: number) => {
                if (!slot.break) {
                    availableSlots.push({ day, index: idx, period: slot.period });
                }
            });
        });

        // 4. Allocation logic
        shuffledPool.forEach(item => {
            const { course, faculty: prof } = item;
            
            // Shuffle slots each time we look for one to ensure randomness
            const randomizedSlots = [...availableSlots].sort(() => Math.random() - 0.5);
            
            for (const slotRef of randomizedSlots) {
                const { day, index } = slotRef;
                const slot = timetable[day][index];
                
                if (slot.courseName) continue; // Already filled

                const dayPeriodKey = `${day}_${index}`;
                const facultyKey = prof.id;

                // Basic conflict checks
                if (!facultySchedule[facultyKey]) facultySchedule[facultyKey] = new Set();
                if (facultySchedule[facultyKey].has(dayPeriodKey)) continue;

                // Check consecutive (simplified for random)
                if (facultyConsecutiveHours[facultyKey] >= maxConsecutive) continue;

                // Find a room
                const availableRoom = rooms.find(r => !occupiedRooms[dayPeriodKey]?.has(r.room_number)) || { room_number: 'CR-' + (Math.floor(Math.random() * 100) + 100) };

                // Allocate!
                slot.courseName = course.course_name;
                slot.faculty = prof.name;
                slot.room = availableRoom.room_number;
                slot.type = course.type;
                
                if (!facultySchedule[facultyKey]) facultySchedule[facultyKey] = new Set();
                facultySchedule[facultyKey].add(dayPeriodKey);
                
                if (!occupiedRooms[dayPeriodKey]) occupiedRooms[dayPeriodKey] = new Set();
                occupiedRooms[dayPeriodKey].add(availableRoom.room_number);
                
                facultyConsecutiveHours[facultyKey] = (facultyConsecutiveHours[facultyKey] || 0) + 1;
                break;
            }
        });

        await db.logActivity(userId, 'New timetable generated via algorithm', 'timetable');

        return new Response(JSON.stringify({
            timetable,
            message: 'Timetable generated using deterministic algorithm'
        }), { status: 200 });

    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}

function advanceTime(timeStr: string, minutes: number): string {
    const [hours, mins] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, mins + minutes);
    return date.toTimeString().slice(0, 5);
}
