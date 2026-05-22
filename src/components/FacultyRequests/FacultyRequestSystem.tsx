import React, { useEffect, useState } from "react";
import { useAuth } from "../Auth";

interface FacultyRequest {
	id: string;
	original_faculty_id: string;
	requested_faculty_id: string;
	course_id: string;
	day: string;
	period: number;
	status: "pending" | "accepted" | "rejected" | "approved";
	created_at: string;
	original_faculty_name?: string;
	requested_faculty_name?: string;
	course_code?: string;
	course_name?: string;
}

interface Faculty {
	id: string;
	name: string;
	email: string;
	designation: string;
	rank: number;
	department: string;
	is_available: boolean;
}

interface Course {
	id: string;
	course_code: string;
	course_name: string;
	credits: number;
	type: string;
	faculty_id: string;
}

const FacultyRequestSystem: React.FC = () => {
	const { user } = useAuth();
	const [requests, setRequests] = useState<FacultyRequest[]>([]);
	const [faculty, setFaculty] = useState<Faculty[]>([]);
	const [courses, setCourses] = useState<Course[]>([]);
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState("");
	const [showNewRequestForm, setShowNewRequestForm] = useState(false);
	const [newRequest, setNewRequest] = useState({
		original_faculty_id: "",
		requested_faculty_id: "",
		course_id: "",
		day: "",
		period: 0,
	});

	useEffect(() => {
		loadData();
	}, []);

	const loadData = async () => {
		setLoading(true);
		try {
			// Load faculty requests
			const requestsResponse = await fetch("/api/faculty-requests");
			if (requestsResponse.ok) {
				const requestsData = await requestsResponse.json();
				setRequests(requestsData);
			}

			// Load faculty
			const facultyResponse = await fetch("/api/faculty");
			if (facultyResponse.ok) {
				const facultyData = await facultyResponse.json();
				setFaculty(facultyData);
			}

			// Load courses
			const coursesResponse = await fetch("/api/courses");
			if (coursesResponse.ok) {
				const coursesData = await coursesResponse.json();
				setCourses(coursesData);
			}
		} catch (error) {
			setMessage("Error loading data. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	const handleRequestStatus = async (requestId: string, status: "accepted" | "rejected" | "approved") => {
		setLoading(true);
		try {
			const response = await fetch(`/api/faculty-requests/${requestId}/status`, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${localStorage.getItem("token")}`,
				},
				body: JSON.stringify({ status }),
			});

			if (response.ok) {
				setMessage(`Request ${status} successfully!`);
				loadData();
			} else {
				setMessage("Failed to update request status.");
			}
		} catch (error) {
			setMessage("Error updating request status.");
		} finally {
			setLoading(false);
		}
	};

	const handleCreateRequest = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			const response = await fetch("/api/faculty-requests", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${localStorage.getItem("token")}`,
				},
				body: JSON.stringify(newRequest),
			});

			if (response.ok) {
				setMessage("Request created successfully!");
				setShowNewRequestForm(false);
				setNewRequest({
					original_faculty_id: "",
					requested_faculty_id: "",
					course_id: "",
					day: "",
					period: 0,
				});
				loadData();
			} else {
				setMessage("Failed to create request.");
			}
		} catch (error) {
			setMessage("Error creating request.");
		} finally {
			setLoading(false);
		}
	};

	const getStatusBadge = (status: string) => {
		const statusClasses = {
			pending: "bg-yellow-100 text-yellow-800",
			accepted: "bg-blue-100 text-blue-800",
			rejected: "bg-red-100 text-red-800",
			approved: "bg-green-100 text-green-800",
		};

		return (
			<span
				className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses]}`}>
				{status.charAt(0).toUpperCase() + status.slice(1)}
			</span>
		);
	};

	const canApprove = (userRole: string) => {
		return ["admin", "hod", "ac"].includes(userRole);
	};

	const canAccept = (userRole: string) => {
		return ["faculty", "tutor"].includes(userRole);
	};

	return (
		<div className="space-y-6">
			<div className="flex justify-between items-center">
				<h3 className="text-xl font-semibold">Faculty Availability Requests</h3>
				<button
					onClick={() => setShowNewRequestForm(!showNewRequestForm)}
					className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">
					{showNewRequestForm ? "Cancel" : "Send New Request"}
				</button>
			</div>

			{/* New Request Form */}
			{showNewRequestForm && (
				<div className="bg-white p-6 rounded-lg shadow">
					<h4 className="text-lg font-medium mb-4">Create New Faculty Request</h4>
					<form
						onSubmit={handleCreateRequest}
						className="space-y-4">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">Original Faculty</label>
								<select
									value={newRequest.original_faculty_id}
									onChange={(e) =>
										setNewRequest((prev) => ({ ...prev, original_faculty_id: e.target.value }))
									}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
									required>
									<option value="">Select Faculty</option>
									{faculty.map((f) => (
										<option
											key={f.id}
											value={f.id}>
											{f.name} ({f.designation})
										</option>
									))}
								</select>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">Requested Faculty</label>
								<select
									value={newRequest.requested_faculty_id}
									onChange={(e) =>
										setNewRequest((prev) => ({ ...prev, requested_faculty_id: e.target.value }))
									}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
									required>
									<option value="">Select Faculty</option>
									{faculty
										.filter((f) => f.id !== newRequest.original_faculty_id)
										.map((f) => (
											<option
												key={f.id}
												value={f.id}>
												{f.name} ({f.designation})
											</option>
										))}
								</select>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
								<select
									value={newRequest.course_id}
									onChange={(e) => setNewRequest((prev) => ({ ...prev, course_id: e.target.value }))}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
									required>
									<option value="">Select Course</option>
									{courses.map((c) => (
										<option
											key={c.id}
											value={c.id}>
											{c.course_code} - {c.course_name}
										</option>
									))}
								</select>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">Day</label>
								<select
									value={newRequest.day}
									onChange={(e) => setNewRequest((prev) => ({ ...prev, day: e.target.value }))}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
									required>
									<option value="">Select Day</option>
									<option value="Monday">Monday</option>
									<option value="Tuesday">Tuesday</option>
									<option value="Wednesday">Wednesday</option>
									<option value="Thursday">Thursday</option>
									<option value="Friday">Friday</option>
								</select>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
								<select
									value={newRequest.period}
									onChange={(e) => setNewRequest((prev) => ({ ...prev, period: parseInt(e.target.value) }))}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
									required>
									<option value={0}>Select Class</option>
									{[1, 2, 3, 4, 5, 6, 7, 8].map((period) => (
										<option
											key={period}
											value={period}>
											Class {period}
										</option>
									))}
								</select>
							</div>
						</div>

						<div className="flex space-x-4">
							<button
								type="submit"
								disabled={loading}
								className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50">
								{loading ? "Creating..." : "Create Request"}
							</button>
							<button
								type="button"
								onClick={() => setShowNewRequestForm(false)}
								className="bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700">
								Cancel
							</button>
						</div>
					</form>
				</div>
			)}

			{/* Requests List */}
			<div className="bg-white rounded-lg shadow">
				<div className="px-6 py-4 border-b border-gray-200">
					<h4 className="text-lg font-medium">Pending Requests</h4>
				</div>

				<div className="divide-y divide-gray-200">
					{requests.map((request) => (
						<div
							key={request.id}
							className="p-6">
							<div className="flex justify-between items-start">
								<div className="flex-1">
									<div className="flex items-center space-x-4 mb-2">
										<h5 className="font-medium text-gray-900">
											{request.course_code} - {request.course_name}
										</h5>
										{getStatusBadge(request.status)}
									</div>

									<div className="text-sm text-gray-600 space-y-1">
										<p>
											<strong>Original Faculty:</strong> {request.original_faculty_name}
										</p>
										<p>
											<strong>Requested Faculty:</strong> {request.requested_faculty_name}
										</p>
										<p>
											<strong>Time:</strong> {request.day}, Class {request.period}
										</p>
										<p>
											<strong>Created:</strong> {new Date(request.created_at).toLocaleString()}
										</p>
									</div>
								</div>

								<div className="flex space-x-2">
									{request.status === "pending" && canAccept(user?.role || "") && (
										<>
											<button
												onClick={() => handleRequestStatus(request.id, "accepted")}
												className="bg-green-600 text-white py-1 px-3 rounded text-sm hover:bg-green-700">
												Accept
											</button>
											<button
												onClick={() => handleRequestStatus(request.id, "rejected")}
												className="bg-red-600 text-white py-1 px-3 rounded text-sm hover:bg-red-700">
												Reject
											</button>
										</>
									)}

									{request.status === "accepted" && canApprove(user?.role || "") && (
										<button
											onClick={() => handleRequestStatus(request.id, "approved")}
											className="bg-blue-600 text-white py-1 px-3 rounded text-sm hover:bg-blue-700">
											Approve
										</button>
									)}
								</div>
							</div>
						</div>
					))}

					{requests.length === 0 && <div className="p-6 text-center text-gray-500">No faculty requests found.</div>}
				</div>
			</div>

			{/* Message Display */}
			{message && (
				<div
					className={`p-4 rounded-lg ${
						message.includes("successful") || message.includes("created") ?
							"bg-green-50 text-green-800 border border-green-200"
						:	"bg-red-50 text-red-800 border border-red-200"
					}`}>
					{message}
				</div>
			)}
		</div>
	);
};

export default FacultyRequestSystem;
