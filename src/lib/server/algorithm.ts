import { db } from './database';

export async function generateBasicTimetable(userId: string) {
    const faculty = await db.getAllFaculty(userId);
    const courses = await db.getAllCourses(userId);

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const classes = [1, 2, 3, 4, 5, 6, 7, 8];
    const timetable: { [key: string]: any[] } = {};

    days.forEach((day, dayIdx) => {
        timetable[day] = [];
        classes.forEach((period) => {
            if (period === 5) {
                timetable[day]!.push({
                    period,
                    break: true,
                    startTime: "12:25 PM",
                    endTime: "1:10 PM",
                    breakType: "Lunch"
                });
            } else {
                const courseIndex = (classes.indexOf(period) + dayIdx) % (courses.length || 1);
                const facultyIndex = (classes.indexOf(period) + dayIdx) % (faculty.length || 1);

                if (courses.length > 0 && faculty.length > 0) {
                    const course = courses[courseIndex];
                    const fac = faculty[facultyIndex];
                    timetable[day]!.push({
                        period,
                        courseName: course.course_name,
                        courseCode: course.course_code,
                        faculty: [fac.name],
                        startTime: getStartTime(period),
                        endTime: getEndTime(period),
                        room: `Room ${period}01`,
                        type: course.type
                    });
                } else {
                    timetable[day]!.push({
                        period,
                        courseName: "Free Class",
                        startTime: getStartTime(period),
                        endTime: getEndTime(period),
                        type: "Free"
                    });
                }
            }
        });
    });

    return timetable;
}

function getStartTime(period: number) {
    const timings: any = {
        1: "8:45 AM", 2: "9:35 AM", 3: "10:45 AM", 4: "11:35 AM",
        6: "2:00 PM", 7: "3:00 PM", 8: "3:50 PM"
    };
    return timings[period] || "";
}

function getEndTime(period: number) {
    const timings: any = {
        1: "9:35 AM", 2: "10:25 AM", 3: "11:35 AM", 4: "12:25 PM",
        6: "2:50 PM", 7: "3:50 PM", 8: "4:40 PM"
    };
    return timings[period] || "";
}
