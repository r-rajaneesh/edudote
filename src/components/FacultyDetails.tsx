import React, { useEffect, useState } from "react";

import { X } from 'lucide-react';

interface FacultyDetailsProps {
	facultyData: any;
    onRefresh?: () => void;
}

interface FacultyMember {
    id?: string;
	name: string;
	designation: string;
	department?: string;
	email?: string;
	phone?: string;
	qualification?: string;
	experience?: string;
	specialization?: string[];
	availability?: string[];
	current_courses?: string[];
	workload?: number;
	rating?: number;
}

interface Course {
	course_code: string;
	course_name: string;
	credits: number;
	type: string;
	faculty_id: number;
}

const FacultyDetails: React.FC<FacultyDetailsProps> = ({ facultyData }) => {
	const [selectedDepartment, setSelectedDepartment] = useState<string>("");
	const [searchTerm, setSearchTerm] = useState("");
	const [sortBy, setSortBy] = useState<"name" | "designation" | "workload">("name");
	const [courses, setCourses] = useState<Course[]>([]);
	const [loading, setLoading] = useState(false);
	const [showScheduledOnly, setShowScheduledOnly] = useState(false);
	const [scheduledFacultyData, setScheduledFacultyData] = useState<any>(null);
	const [scheduledLoading, setScheduledLoading] = useState(false);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFaculty, setEditingFaculty] = useState<FacultyMember | null>(null);
    const [formData, setFormData] = useState<Partial<FacultyMember>>({
        name: "", email: "", designation: "", department: "", rank: 1
    });

	useEffect(() => {
		loadCourses();
	}, []);

	const loadCourses = async () => {
		setLoading(true);
		try {
            const token = localStorage.getItem("token");
			const response = await fetch(`/api/courses?t=${Date.now()}`, { 
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${token}` }
            });
			if (response.ok) {
				const coursesData = await response.json();
				setCourses(coursesData);
			}
		} catch (error) {
			console.error("Error loading courses:", error);
		} finally {
			setLoading(false);
		}
	};

	const loadScheduledFaculty = async () => {
		setScheduledLoading(true);
		try {
            const token = localStorage.getItem("token");
			const response = await fetch(`/api/faculty/scheduled?t=${Date.now()}`, { 
                cache: 'no-store',
                headers: { 'Authorization': `Bearer ${token}` }
            });
			if (response.ok) {
				const data = await response.json();
				setScheduledFacultyData(data);
			} else {
				console.error("Failed to load scheduled faculty");
			}
		} catch (error) {
			console.error("Error loading scheduled faculty:", error);
		} finally {
			setScheduledLoading(false);
		}
	};

	useEffect(() => {
		if (showScheduledOnly) {
			loadScheduledFaculty();
		}
	}, [showScheduledOnly]);

	if (!facultyData) {
		return (
			<div className="space-y-6">
				<div className="bg-white p-6 rounded-lg shadow-sm border">
					<div className="text-center py-8">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
						<p className="text-gray-500">Loading faculty data...</p>
					</div>
				</div>
			</div>
		);
	}

	// Use scheduled faculty data if toggle is on, otherwise use all faculty data
	const currentFacultyData = showScheduledOnly ? scheduledFacultyData?.scheduledFaculty : facultyData;
	const departments = currentFacultyData ? Object.keys(currentFacultyData) : [];
	const selectedFaculty = selectedDepartment && currentFacultyData ? currentFacultyData[selectedDepartment] : [];

	const filteredFaculty = selectedFaculty.filter(
		(member: FacultyMember) =>
			member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			member.designation.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	const sortedFaculty = [...filteredFaculty].sort((a, b) => {
		switch (sortBy) {
			case "name":
				return a.name.localeCompare(b.name);
			case "designation":
				return a.designation.localeCompare(b.designation);
			case "workload":
				return (b.workload || 0) - (a.workload || 0);
			default:
				return 0;
		}
	});

	const getFacultyWorkload = (facultyName: string) => {
		const facultyCourses = courses.filter(
			(course) => course.faculty_id && facultyName.toLowerCase().includes(course.faculty_id.toString()),
		);
		return facultyCourses.length;
	};

	const getFacultyCourses = (facultyName: string) => {
		const facultyCourses = courses.filter(
			(course) => course.faculty_id && facultyName.toLowerCase().includes(course.faculty_id.toString()),
		);
		return facultyCourses;
	};

	const getDesignationColor = (designation: string) => {
		if (designation.includes("Professor")) return "bg-purple-100 text-purple-800";
		if (designation.includes("Associate")) return "bg-blue-100 text-blue-800";
		if (designation.includes("Assistant")) return "bg-green-100 text-green-800";
		return "bg-gray-100 text-gray-800";
	};

	const handleAdd = () => {
        setEditingFaculty(null);
        setFormData({ name: "", email: "", designation: "", department: "", rank: 1 });
        setIsModalOpen(true);
    };

    const handleEdit = (member: FacultyMember) => {
        setEditingFaculty(member);
        setFormData(member);
        setIsModalOpen(true);
    };

    const handleDelete = async (id?: string) => {
        if (!id) return;
        if (confirm("Are you sure you want to remove this faculty member?")) {
            try {
                const token = localStorage.getItem("token");
                await fetch(`/api/faculty?id=${id}`, { 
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
            if (editingFaculty?.id) {
                await fetch('/api/faculty', {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ ...formData, id: editingFaculty.id })
                });
            } else {
                await fetch('/api/faculty', {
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
			<div className="bg-white p-6 rounded-lg shadow-sm border">
				<div className="flex justify-between items-center mb-6">
					<h3 className="text-2xl font-semibold text-gray-900">Faculty Management</h3>
					<div className="flex items-center space-x-4">
						<button onClick={handleAdd} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
							Add Faculty
						</button>
						<button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors">
							Export Data
						</button>
					</div>
				</div>

				{/* Scheduled Faculty Toggle */}
				<div className="mb-6 p-4 bg-gray-50 rounded-lg">
					<div className="flex items-center justify-between">
						<div>
							<h4 className="text-lg font-medium text-gray-900">View Options</h4>
							<p className="text-sm text-gray-600">
								{showScheduledOnly ?
									"Showing only faculty currently scheduled in the timetable"
								:	"Showing all faculty members"}
							</p>
						</div>
						<label className="flex items-center space-x-3">
							<span className="text-sm font-medium text-gray-700">Scheduled Faculty Only</span>
							<button
								onClick={() => setShowScheduledOnly(!showScheduledOnly)}
								className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
									showScheduledOnly ? "bg-blue-600" : "bg-gray-200"
								}`}>
								<span
									className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
										showScheduledOnly ? "translate-x-6" : "translate-x-1"
									}`}
								/>
							</button>
						</label>
					</div>
					{showScheduledOnly && scheduledFacultyData && (
						<div className="mt-3 text-sm text-gray-600">
							<span className="font-medium">{scheduledFacultyData.totalScheduled}</span> faculty members are currently
							scheduled in the timetable
						</div>
					)}
				</div>

				{/* Filters and Search */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
						<select
							value={selectedDepartment}
							onChange={(e) => setSelectedDepartment(e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
							<option value="">All Departments</option>
							{departments.map((dept) => (
								<option
									key={dept}
									value={dept}>
									{dept}
								</option>
							))}
						</select>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
						<input
							type="text"
							placeholder="Search faculty..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
						<select
							value={sortBy}
							onChange={(e) => setSortBy(e.target.value as "name" | "designation" | "workload")}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
							<option value="name">Name</option>
							<option value="designation">Designation</option>
							<option value="workload">Workload</option>
						</select>
					</div>
				</div>

				{/* Statistics */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
					<div className="bg-blue-50 p-4 rounded-lg">
						<div className="text-2xl font-bold text-blue-600">
							{currentFacultyData ?
								Object.values(currentFacultyData).reduce((total: number, dept: any) => total + (Array.isArray(dept) ? dept.length : 0), 0)
							:	0}
						</div>
						<div className="text-sm text-blue-800">{showScheduledOnly ? "Scheduled Faculty" : "Total Faculty"}</div>
					</div>
					<div className="bg-green-50 p-4 rounded-lg">
						<div className="text-2xl font-bold text-green-600">{departments.length}</div>
						<div className="text-sm text-green-800">Departments</div>
					</div>

					<div className="bg-orange-50 p-4 rounded-lg">
						<div className="text-2xl font-bold text-orange-600">{courses.length}</div>
						<div className="text-sm text-orange-800">Active Courses</div>
					</div>
				</div>
			</div>

			{/* Faculty List */}
			{selectedDepartment && (
				<div className="bg-white rounded-lg shadow-sm border">
					<div className="p-6 border-b border-gray-200">
						<h4 className="text-lg font-medium text-gray-900">
							{selectedDepartment} ({sortedFaculty.length} faculty)
						</h4>
					</div>

					<div className="divide-y divide-gray-200">
						{sortedFaculty.map((member: FacultyMember, index: number) => {
							const workload = getFacultyWorkload(member.name);
							const facultyCourses = getFacultyCourses(member.name);

							return (
								<div
									key={index}
									className="p-6 hover:bg-gray-50 transition-colors">
									<div className="flex justify-between items-start">
										<div className="flex-1">
											<div className="flex items-center space-x-3 mb-2">
												<h5 className="text-lg font-medium text-gray-900">{member.name}</h5>
												<span
													className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDesignationColor(
														member.designation,
													)}`}>
													{member.designation}
												</span>
												{workload > 0 && (
													<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
														{workload} courses
													</span>
												)}
											</div>

											<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
												<div>
													<p className="text-sm text-gray-600">
														<strong>Department:</strong> {member.department || selectedDepartment}
													</p>
													{member.email && (
														<p className="text-sm text-gray-600">
															<strong>Email:</strong> {member.email}
														</p>
													)}
													{member.phone && (
														<p className="text-sm text-gray-600">
															<strong>Phone:</strong> {member.phone}
														</p>
													)}
												</div>

												<div>
													{member.qualification && (
														<p className="text-sm text-gray-600">
															<strong>Qualification:</strong> {member.qualification}
														</p>
													)}
													{member.experience && (
														<p className="text-sm text-gray-600">
															<strong>Experience:</strong> {member.experience}
														</p>
													)}
													{member.specialization && member.specialization.length > 0 && (
														<p className="text-sm text-gray-600">
															<strong>Specialization:</strong> {member.specialization.join(", ")}
														</p>
													)}
												</div>
											</div>

											{/* Current Courses */}
											{facultyCourses.length > 0 && (
												<div className="mt-4">
													<h6 className="text-sm font-medium text-gray-900 mb-2">Current Courses:</h6>
													<div className="flex flex-wrap gap-2">
														{facultyCourses.map((course, courseIndex) => (
															<span
																key={courseIndex}
																className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800">
																{course.course_code} - {course.course_name}
															</span>
														))}
													</div>
												</div>
											)}

											{/* Availability */}
											{member.availability && member.availability.length > 0 && (
												<div className="mt-4">
													<h6 className="text-sm font-medium text-gray-900 mb-2">Availability:</h6>
													<div className="flex flex-wrap gap-2">
														{member.availability.map((slot, slotIndex) => (
															<span
																key={slotIndex}
																className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
																{slot}
															</span>
														))}
													</div>
												</div>
											)}
										</div>

										<div className="flex items-center space-x-2">
											<button onClick={() => handleEdit(member)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
											<button className="text-green-600 hover:text-green-800 text-sm font-medium">View Details</button>
											<button onClick={() => handleDelete(member.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Remove</button>
										</div>
									</div>
								</div>
							);
						})}

						{sortedFaculty.length === 0 && (
							<div className="p-6 text-center text-gray-500">No faculty found matching your criteria.</div>
						)}
					</div>
				</div>
			)}

			{/* Department Overview */}
			{!selectedDepartment && (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{departments.length > 0 ?
						departments.map((department) => (
							<div
								key={department}
								className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
								onClick={() => setSelectedDepartment(department)}>
								<div className="flex justify-between items-start mb-4">
									<h4 className="text-lg font-medium text-gray-900">{department}</h4>
									<span className="text-sm text-gray-500">{currentFacultyData[department].length} faculty</span>
								</div>

								<div className="space-y-2">
									<div className="flex justify-between text-sm">
										<span className="text-gray-600">Professors:</span>
										<span className="font-medium">
											{Array.isArray(currentFacultyData[department]) ? currentFacultyData[department].filter((f: any) => f.designation?.includes("Professor")).length : 0}
										</span>
									</div>
									<div className="flex justify-between text-sm">
										<span className="text-gray-600">Associate Professors:</span>
										<span className="font-medium">
											{Array.isArray(currentFacultyData[department]) ? currentFacultyData[department].filter((f: any) => f.designation?.includes("Associate")).length : 0}
										</span>
									</div>
									<div className="flex justify-between text-sm">
										<span className="text-gray-600">Assistant Professors:</span>
										<span className="font-medium">
											{Array.isArray(currentFacultyData[department]) ? currentFacultyData[department].filter((f: any) => f.designation?.includes("Assistant")).length : 0}
										</span>
									</div>
								</div>

								<div className="mt-4 pt-4 border-t border-gray-200">
									<button className="w-full text-blue-600 hover:text-blue-800 text-sm font-medium">
										View Faculty Details →
									</button>
								</div>
							</div>
						))
					:	<div className="col-span-full text-center py-8">
							{showScheduledOnly ?
								<div>
									<p className="text-gray-500 mb-4">No faculty are currently scheduled in the timetable.</p>
									<p className="text-sm text-gray-400">Generate a timetable first to see scheduled faculty.</p>
								</div>
							:	<p className="text-gray-500">No faculty data available.</p>}
						</div>
					}
				</div>
			)}

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-lg font-bold text-gray-900">{editingFaculty ? 'Edit Faculty' : 'Add New Faculty'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Name</label>
                                <input required type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                <input type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Designation</label>
                                    <input required type="text" value={formData.designation || ''} onChange={e => setFormData({...formData, designation: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Rank (Priority)</label>
                                    <input type="number" min="1" value={formData.rank || 1} onChange={e => setFormData({...formData, rank: parseInt(e.target.value)})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Department</label>
                                <input required type="text" value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 shadow-md shadow-blue-200 transition-all">Save Faculty</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
		</div>
	);
};

export default FacultyDetails;
