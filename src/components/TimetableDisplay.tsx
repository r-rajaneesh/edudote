import { useState } from "react";

interface Class {
	period: number;
	startTime: string;
	endTime: string;
	courseCode: string;
	courseName: string;
	faculty: string[];
	type: string;
	room: string;
}

interface DaySchedule {
	day: string;
	classes: Class[];
}

interface TimetableData {
	timetable: DaySchedule[];
	metadata?: {
		faculty: any;
		courses: any;
		rooms: any;
	};
}

const TimetableDisplay = () => {
	const [timetableData, setTimetableData] = useState<TimetableData | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [facultyData, setFacultyData] = useState<any>(null);
	const [coursesData, setCoursesData] = useState<any>(null);
	const [roomsData, setRoomsData] = useState<any>(null);

	const fetchData = async () => {
		try {
			const response = await fetch("/api/data/all");
			if (response.ok) {
				const data = await response.json();
				setFacultyData(data.faculty);
				setCoursesData(data.courses);
				setRoomsData(data.rooms);
			}
		} catch (err) {
			console.error("Error fetching data:", err);
		}
	};

	const generateTimetable = async () => {
		setLoading(true);
		setError(null);

		try {
			// First fetch the data
			await fetchData();

			const response = await fetch("/api/generate-timetable", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
			});

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data = await response.json();
			setTimetableData(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "An error occurred");
			console.error("Error generating timetable:", err);
		} finally {
			setLoading(false);
		}
	};

	const getTypeColor = (type: string) => {
		switch (type.toLowerCase()) {
			case "theory":
				return "bg-blue-50 text-blue-900 border-blue-300";
			case "practical":
			case "lab":
				return "bg-green-50 text-green-900 border-green-300";
			case "project":
				return "bg-purple-50 text-purple-900 border-purple-300";
			default:
				return "bg-gray-50 text-gray-900 border-gray-300";
		}
	};

	const getFacultyColor = (faculty: string[]) => {
		// Generate a consistent color based on faculty name
		const hash = faculty
			.join("")
			.split("")
			.reduce((a, b) => {
				a = (a << 5) - a + b.charCodeAt(0);
				return a & a;
			}, 0);
		const colors = [
			"bg-red-50 text-red-900 border-red-300",
			"bg-yellow-50 text-yellow-900 border-yellow-300",
			"bg-indigo-50 text-indigo-900 border-indigo-300",
			"bg-pink-50 text-pink-900 border-pink-300",
			"bg-teal-50 text-teal-900 border-teal-300",
		];
		return colors[Math.abs(hash) % colors.length];
	};

	const getFacultyDetails = (facultyName: string) => {
		if (!facultyData) return null;

		// Search through all departments
		for (const department in facultyData) {
			const faculty = facultyData[department].find(
				(f: any) =>
					f.name.toLowerCase().includes(facultyName.toLowerCase()) ||
					facultyName.toLowerCase().includes(f.name.toLowerCase()),
			);
			if (faculty) {
				return { ...faculty, department };
			}
		}
		return null;
	};

	const getCourseDetails = (courseCode: string) => {
		if (!coursesData) return null;
		return coursesData.find((course: any) => course.course_code === courseCode);
	};

	return (
		<div className="w-full">
			<div className="mb-6 flex justify-between items-center">
				<h2 className="text-2xl font-bold text-gray-900">Weekly Timetable</h2>
				<button
					onClick={generateTimetable}
					disabled={loading}
					className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
					{loading ? "Generating..." : "Generate Timetable"}
				</button>
			</div>

			{error && (
				<div className="mb-6 p-4 bg-red-100 border border-red-200 rounded-lg text-red-800">
					<strong>Error:</strong> {error}
				</div>
			)}

			{loading && (
				<div className="flex justify-center items-center py-12">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
					<span className="ml-3 text-lg text-gray-600">Generating timetable with AI...</span>
				</div>
			)}

			{timetableData && (
				<div className="w-full max-h-screen overflow-hidden">
					<table className="w-full h-full border-collapse border-2 border-gray-400">
						<thead className="sticky top-0 z-10">
							<tr className="bg-gray-100">
								<th className="border-2 border-gray-400 px-2 py-2 text-center text-xs font-bold text-gray-800 w-20">
									Class & Time
								</th>
								{timetableData.timetable.map((daySchedule) => (
									<th
										key={daySchedule.day}
										className="border-2 border-gray-400 px-2 py-2 text-center text-xs font-bold text-gray-800">
										{daySchedule.day}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{(() => {
								// Get all unique classes and sort them
								const allclasses = new Set<number>();
								timetableData.timetable.forEach((daySchedule) => {
									daySchedule.classes.forEach((period) => {
										allclasses.add(period.period);
									});
								});

								const sortedclasses = Array.from(allclasses).sort((a, b) => a - b);

								return sortedclasses.map((periodNum) => {
									// Get timing for this period
									const periodTimings = [
										{ period: 1, startTime: "8:45 AM", endTime: "9:35 AM" },
										{ period: 2, startTime: "9:35 AM", endTime: "10:25 AM" },
										{ period: 3, startTime: "10:45 AM", endTime: "11:35 AM" },
										{ period: 4, startTime: "11:35 AM", endTime: "12:25 PM" },
										{ period: 5, startTime: "1:10 PM", endTime: "2:00 PM" },
										{ period: 6, startTime: "2:00 PM", endTime: "2:50 PM" },
										{ period: 7, startTime: "3:00 PM", endTime: "3:50 PM" },
										{ period: 8, startTime: "3:50 PM", endTime: "4:40 PM" },
									];

									const timing = periodTimings.find((t) => t.period === periodNum);
									const timeStr = timing ? `${timing.startTime} - ${timing.endTime}` : "";

									return (
										<tr
											key={periodNum}
											className="border-b border-gray-300">
											<td className="border-2 border-gray-400 px-2 py-2 text-center text-xs font-bold text-gray-700 bg-gray-50">
												<div>Class {periodNum}</div>
												<div className="text-xs text-gray-600">{timeStr}</div>
											</td>
											{timetableData.timetable.map((daySchedule) => {
												const periodData = daySchedule.classes.find((p) => p.period === periodNum);

												if (periodData) {
													return (
														<td
															key={daySchedule.day}
															className="border-2 border-gray-400 px-1 py-1 text-center">
															<div className={`p-2 rounded text-xs ${getTypeColor(periodData.type)}`}>
																<div className="font-bold text-xs">{periodData.courseCode}</div>
																<div className="text-xs font-medium">{periodData.courseName}</div>
																<div className="text-xs">{periodData.faculty.join(", ")}</div>
																<div className="text-xs font-medium">{periodData.type}</div>
															</div>
														</td>
													);
												} else {
													return (
														<td
															key={daySchedule.day}
															className="border-2 border-gray-400 px-1 py-1 text-center bg-gray-50">
															<div className="text-xs text-gray-500">-</div>
														</td>
													);
												}
											})}
										</tr>
									);
								});
							})()}
						</tbody>
					</table>
				</div>
			)}

			{!timetableData && !loading && (
				<div className="text-center py-12">
					<div className="text-gray-500 text-lg">Click "Generate Timetable" to create an AI-powered schedule</div>
				</div>
			)}

			{/* Data Summary */}
			{(facultyData || coursesData || roomsData) && (
				<div className="mt-8 bg-gray-50 p-6 rounded-lg">
					<h3 className="text-lg font-semibold mb-4">Data Summary</h3>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						{facultyData && (
							<div className="bg-white p-4 rounded-lg shadow-sm">
								<h4 className="font-medium text-gray-900 mb-2">Faculty Data</h4>
								<div className="text-sm text-gray-600">
									{Object.keys(facultyData).map((dept, index) => (
										<div
											key={index}
											className="mb-1">
											<span className="font-medium">{dept}:</span> {facultyData[dept].length} faculty
										</div>
									))}
								</div>
							</div>
						)}
						{coursesData && (
							<div className="bg-white p-4 rounded-lg shadow-sm">
								<h4 className="font-medium text-gray-900 mb-2">Courses Data</h4>
								<div className="text-sm text-gray-600">
									<div>Total Courses: {coursesData.length}</div>
									<div>Theory: {coursesData.filter((c: any) => c.type === "Theory").length}</div>
									<div>Lab: {coursesData.filter((c: any) => c.type === "Lab").length}</div>
									<div>Project: {coursesData.filter((c: any) => c.type === "Project").length}</div>
								</div>
							</div>
						)}
						{roomsData && (
							<div className="bg-white p-4 rounded-lg shadow-sm">
								<h4 className="font-medium text-gray-900 mb-2">Rooms Data</h4>
								<div className="text-sm text-gray-600">
									<div>Total Rooms: {roomsData.length}</div>
									<div>Classrooms: {roomsData.filter((r: any) => r.room_type === "Classroom").length}</div>
									<div>Labs: {roomsData.filter((r: any) => r.room_type === "Lab").length}</div>
									<div>Other: {roomsData.filter((r: any) => !["Classroom", "Lab"].includes(r.room_type)).length}</div>
								</div>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
};

export default TimetableDisplay;
