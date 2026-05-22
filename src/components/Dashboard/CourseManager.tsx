import { BookOpen, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface Course {
  id: number;
  course_code: string;
  course_name: string;
  credits: number;
  type: string;
  faculty_name?: string;
}

const CourseManager = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    course_code: '',
    course_name: '',
    credits: 3,
    type: 'Theory',
    faculty_name: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses');
      const data = await response.json();
      const list = Array.isArray(data) ? data : (data.courses || []);
      setCourses(list);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setShowModal(false);
        fetchCourses();
        setFormData({ course_code: '', course_name: '', credits: 3, type: 'Theory', faculty_name: '' });
      } else {
        alert('Failed to add course');
      }
    } catch (error) {
      console.error('Error adding course:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if(!confirm("Are you sure you want to delete this course?")) return;
    try {
        const response = await fetch(`/api/courses?id=${id}`, { method: 'DELETE' });
        if(response.ok) fetchCourses();
        else alert('Failed to delete course');
    } catch(e) {
        console.error(e);
    }
  };

  const filteredCourses = courses.filter(c =>
    c.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.course_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
            <h2 className="text-xl font-bold text-gray-900">Course Management</h2>
            <p className="text-sm text-gray-500 mt-1">Manage curriculum and subjects</p>
            </div>

             <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative group flex-1 md:flex-none">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search courses..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-full md:w-64 transition-all"
                    />
                </div>
                <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors font-medium"
                >
                <Plus size={18} />
                Add Course
                </button>
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
                <tr>
                <th className="p-4 pl-6">Code</th>
                <th className="p-4">Name</th>
                <th className="p-4">Type</th>
                <th className="p-4">Credits</th>
                <th className="p-4 text-right pr-6">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">Loading courses...</td></tr>
                ) : filteredCourses.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">No courses found.</td></tr>
                ) : (
                filteredCourses.map((c, i) => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="p-4 pl-6">
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                                <BookOpen size={16} />
                            </div>
                            <span className="font-mono text-sm text-gray-600 font-bold bg-gray-100 px-2 py-1 rounded">{c.course_code}</span>
                         </div>
                    </td>
                    <td className="p-4 font-medium text-gray-900">{c.course_name}</td>
                    <td className="p-4">
                         <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                             c.type === 'Lab'
                             ? 'bg-amber-100 text-amber-700 border-amber-200'
                             : 'bg-indigo-100 text-indigo-700 border-indigo-200'
                         }`}>
                            {c.type}
                         </span>
                    </td>
                    <td className="p-4 text-gray-600">{c.credits}</td>
                    <td className="p-4 text-right pr-6">
                        <div className="flex justify-end gap-2 text-gray-400">
                             <button className="hover:text-blue-500 transition-colors p-1">
                                <Edit2 size={18} />
                            </button>
                            <button
                                onClick={() => handleDelete(c.id)}
                                className="hover:text-red-500 transition-colors p-1"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </td>
                    </tr>
                ))
                )}
            </tbody>
            </table>
        </div>

        {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setShowModal(false)} />
            <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl relative z-10">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Add New Course</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
                    <input
                    type="text"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                    value={formData.course_code}
                    onChange={e => setFormData({...formData, course_code: e.target.value})}
                    placeholder="e.g. CS101"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                    <input
                    type="text"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                    value={formData.course_name}
                    onChange={e => setFormData({...formData, course_name: e.target.value})}
                    placeholder="e.g. Intro to CS"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                        value={formData.type}
                        onChange={e => setFormData({...formData, type: e.target.value})}
                        >
                        <option>Theory</option>
                        <option>Lab</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Credits</label>
                        <input
                        type="number"
                        required
                        min="0"
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                        value={formData.credits}
                        onChange={e => setFormData({...formData, credits: parseInt(e.target.value)})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Faculty (Name)</label>
                    <input
                    type="text"
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                    value={formData.faculty_name}
                    onChange={e => setFormData({...formData, faculty_name: e.target.value})}
                    placeholder="Optional match with Faculty list"
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all font-medium"
                    >
                    Cancel
                    </button>
                    <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium"
                    >
                    Add Course
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}
    </div>
  );
};

export default CourseManager;
