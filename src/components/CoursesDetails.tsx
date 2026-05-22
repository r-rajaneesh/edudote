import React, { useState } from "react";
import { BookOpen, Search, Filter, Hash, User, Plus, X } from 'lucide-react';

interface Course {
    id?: string;
    course_code: string;
    course_name: string;
    credits: number;
    type: 'Theory' | 'Lab' | 'Project' | 'Misc';
    faculty_id?: string;
    faculty_name?: string;
}

interface CoursesDetailsProps {
    courses: Course[];
    onRefresh?: () => void;
}

const CoursesDetails: React.FC<CoursesDetailsProps> = ({ courses, onRefresh }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState<string>("All");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [formData, setFormData] = useState<Partial<Course>>({
        course_code: "", course_name: "", credits: 3, type: "Theory"
    });

    const filteredCourses = (courses || []).filter(course => {
        const matchesSearch = course.course_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             course.course_code.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === "All" || course.type === filterType;
        return matchesSearch && matchesType;
    });

    const types = ["All", "Theory", "Lab", "Project", "Misc"];

    const handleAdd = () => {
        setEditingCourse(null);
        setFormData({ course_code: "", course_name: "", credits: 3, type: "Theory" });
        setIsModalOpen(true);
    };

    const handleEdit = (course: Course) => {
        setEditingCourse(course);
        setFormData(course);
        setIsModalOpen(true);
    };

    const handleDelete = async (id?: string) => {
        if (!id) return;
        if (confirm("Are you sure you want to delete this course?")) {
            try {
                const token = localStorage.getItem("token");
                await fetch(`/api/courses?id=${id}`, { 
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (onRefresh) onRefresh();
            } catch (err) {
                console.error("Failed to delete", err);
            }
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            if (editingCourse?.id) {
                await fetch('/api/courses', {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ ...formData, id: editingCourse.id })
                });
            } else {
                await fetch('/api/courses', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                });
            }
            setIsModalOpen(false);
            if (onRefresh) onRefresh();
        } catch (err) {
            console.error("Failed to save", err);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <BookOpen className="text-indigo-600" size={24} />
                        Course Catalog
                    </h3>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                                type="text" 
                                placeholder="Search courses..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all w-64"
                            />
                        </div>
                        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
                            {types.map(type => (
                                <button
                                    key={type}
                                    onClick={() => setFilterType(type)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                        filterType === type ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                        <button onClick={handleAdd} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200">
                            <Plus size={16} /> Add Course
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCourses.map((course) => (
                        <div key={course.id} className="p-4 bg-white border border-slate-100 rounded-2xl hover:border-indigo-100 hover:shadow-md transition-all group">
                            <div className="flex items-start justify-between mb-3">
                                <div className={`p-2 rounded-lg ${
                                    course.type === 'Theory' ? 'bg-blue-50 text-blue-600' :
                                    course.type === 'Lab' ? 'bg-emerald-50 text-emerald-600' :
                                    'bg-purple-50 text-purple-600'
                                }`}>
                                    <BookOpen size={20} />
                                </div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded">
                                    {course.course_code}
                                </span>
                            </div>
                            <h4 className="font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                                {course.course_name}
                            </h4>
                            <div className="space-y-2 mt-4">
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <Hash size={14} className="text-slate-400" />
                                    <span>{course.credits} Credits • {course.type}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <User size={14} className="text-slate-400" />
                                    <span>{course.faculty_name || "Unassigned"}</span>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-50 flex justify-end gap-2">
                                <button onClick={() => handleEdit(course)} className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">Edit</button>
                                <button onClick={() => handleDelete(course.id)} className="text-[10px] font-bold text-slate-400 hover:text-red-600 uppercase tracking-widest transition-colors">Delete</button>
                            </div>
                        </div>
                    ))}

                    {filteredCourses.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500">
                            No courses found matching your criteria.
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-lg font-bold text-gray-900">{editingCourse ? 'Edit Course' : 'Add New Course'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Course Code</label>
                                    <input required type="text" value={formData.course_code || ''} onChange={e => setFormData({...formData, course_code: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Credits</label>
                                    <input required type="number" min="1" max="10" value={formData.credits || 3} onChange={e => setFormData({...formData, credits: parseInt(e.target.value)})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Course Name</label>
                                <input required type="text" value={formData.course_name || ''} onChange={e => setFormData({...formData, course_name: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
                                <select value={formData.type || 'Theory'} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                    <option value="Theory">Theory</option>
                                    <option value="Lab">Lab</option>
                                    <option value="Project">Project</option>
                                    <option value="Misc">Misc</option>
                                </select>
                            </div>
                            <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all">Save Course</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CoursesDetails;
