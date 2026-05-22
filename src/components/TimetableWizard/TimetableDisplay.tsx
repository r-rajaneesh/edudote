import { Calendar, Clock, MapPin, User } from 'lucide-react';
import React from 'react';

interface ClassSession {
  period: number;
  startTime: string;
  endTime: string;
  courseCode?: string;
  courseName?: string;
  course_name?: string; // Fallback
  faculty?: string;
  faculty_name?: string; // Fallback
  room: string;
  type: string;
  assistant?: string | null;
  break?: boolean;
  breakType?: string;
}

interface TimetableDay {
  day: string;
  classes: ClassSession[];
}

interface TimetableData {
  timetable: TimetableDay[] | { [key: string]: ClassSession[] };
}

interface TimetableDisplayProps {
  data: TimetableData;
}

const TimetableDisplay: React.FC<TimetableDisplayProps> = ({ data }) => {
  console.log('TimetableDisplay received data:', data);

  if (!data || !data.timetable) {
    console.error('No timetable data available');
    return <div className="text-center p-8 text-gray-500">No timetable data available.</div>;
  }

  // Normalize data structure: Ensure it's an array of days
  let days: TimetableDay[] = [];
  if (Array.isArray(data.timetable)) {
    days = data.timetable;
  } else {
    // Convert object { Monday: [...], ... } to array
    days = Object.entries(data.timetable).map(([day, classes]) => ({
      day,
      classes: classes as ClassSession[]
    }));
  }

  // Sort days order
  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  days.sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));

  console.log('Normalized days data:', days);
  console.log('Sample class from first day:', days[0]?.classes[0]);

  const getCourseColor = (type?: string) => {
    if (!type) return 'bg-gray-100 border-gray-200 text-gray-800';
    if (type.toLowerCase().includes('lab')) return 'bg-amber-50 border-amber-200 text-amber-900';
    if (type.toLowerCase().includes('theory')) return 'bg-blue-50 border-blue-200 text-blue-900';
    if (type.toLowerCase().includes('project')) return 'bg-purple-50 border-purple-200 text-purple-900';
    return 'bg-gray-50 border-gray-200 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="text-blue-600" /> Generated Timetable
          </h2>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {days.map((dayData, index) => (
          <div key={dayData.day} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden break-inside-avoid">
             <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-lg text-gray-800">{dayData.day}</h3>
                <span className="text-sm text-gray-500 font-medium bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                   {dayData.classes.filter(c => !c.break && c.type !== 'Free').length} Classes
                </span>
             </div>

             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead className="bg-gray-50/50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                      <tr>
                         <th className="px-6 py-3 w-32">Time</th>
                         <th className="px-6 py-3">Course Detail</th>
                         <th className="px-6 py-3 w-48">Faculty</th>
                         <th className="px-6 py-3 w-32">Room</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                      {dayData.classes.map((cls, cIndex) => {
                         if (cls.break) {
                            return (
                               <tr key={cIndex} className="bg-orange-50/30">
                                  <td className="px-6 py-2 text-sm font-medium text-orange-600 whitespace-nowrap">
                                     {cls.startTime} - {cls.endTime}
                                  </td>
                                  <td colSpan={3} className="px-6 py-2 text-center text-orange-600 font-bold text-xs uppercase tracking-widest">
                                     {cls.breakType || 'Break'}
                                  </td>
                               </tr>
                            );
                         }

                         const isFree = cls.type === 'Free' || (!cls.courseName && !cls.course_name);
                         const courseName = cls.courseName || cls.course_name;
                         const facultyName = cls.faculty || cls.faculty_name;
                         const courseCode = cls.courseCode;

                         return (
                            <tr key={cIndex} className={`hover:bg-gray-50/50 transition-colors ${isFree ? 'opacity-50 bg-gray-50/30' : ''}`}>
                               <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                                     <Clock size={14} className="text-gray-400" />
                                     {cls.startTime} - {cls.endTime}
                                  </div>
                               </td>
                               <td className="px-6 py-4">
                                  {isFree ? (
                                      <span className="text-gray-400 italic">Free Class</span>
                                  ) : (
                                     <div>
                                        <div className="font-bold text-gray-900">{courseName}</div>
                                        <div className="flex items-center gap-2 mt-1">
                                           {courseCode && <span className="text-xs font-mono bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{courseCode}</span>}
                                           <span className={`text-xs px-2 py-0.5 rounded-full border ${getCourseColor(cls.type)}`}>
                                              {cls.type}
                                           </span>
                                        </div>
                                     </div>
                                  )}
                               </td>
                               <td className="px-6 py-4">
                                  {!isFree && (
                                     <div className="space-y-1">
                                         <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                            <User size={14} className="text-blue-500" />
                                            {facultyName}
                                         </div>
                                         {cls.assistant && (
                                             <div className="flex items-center gap-2 text-xs text-gray-500 ml-1">
                                                 <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                                                 Asst: {cls.assistant}
                                             </div>
                                         )}
                                     </div>
                                  )}
                               </td>
                               <td className="px-6 py-4">
                                  {!isFree && (
                                     <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <MapPin size={14} className="text-red-400" />
                                        {cls.room}
                                     </div>
                                  )}
                               </td>
                            </tr>
                         );
                      })}
                   </tbody>
                </table>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimetableDisplay;
