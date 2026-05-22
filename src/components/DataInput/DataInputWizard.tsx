import React, { useState } from "react";
import { 
    Users, 
    BookOpen, 
    Shield, 
    MapPin, 
    CheckCircle, 
    Upload, 
    ArrowRight, 
    ArrowLeft,
    Sparkles,
    FileJson,
    X,
    Activity,
    FlaskConical,
    Calendar,
    Info
} from 'lucide-react';

interface FacultyData {
	name: string;
	email: string;
	designation: string;
	rank: number;
	department: string;
	is_available: boolean;
}

interface CourseData {
	course_code: string;
	course_name: string;
	credits: number;
	type: "Theory" | "Lab" | "Project" | "Misc";
	faculty_id: number;
}

interface ConstraintData {
	faculty_morning_hours: boolean;
	faculty_free_after_class: boolean;
	faculty_start_of_day: boolean;
	rank_based_hours: boolean;
	no_free_slots: boolean;
	one_lab_per_day: boolean;
	lab_block_classes: boolean;
	no_lab_repeat: boolean;
}

interface RoomData {
	room_number: string;
	room_type: "Classroom" | "Lab" | "Auditorium" | "Conference";
	capacity: number;
	equipment: string[];
	is_available: boolean;
}

const DataInputWizard: React.FC = () => {
	const [currentStep, setCurrentStep] = useState(1);
	const [facultyData, setFacultyData] = useState<FacultyData[]>([]);
	const [courseData, setCourseData] = useState<CourseData[]>([]);
	const [constraintData, setConstraintData] = useState<ConstraintData>({
		faculty_morning_hours: true,
		faculty_free_after_class: true,
		faculty_start_of_day: true,
		rank_based_hours: true,
		no_free_slots: true,
		one_lab_per_day: true,
		lab_block_classes: true,
		no_lab_repeat: true,
	});
	const [roomData, setRoomData] = useState<RoomData[]>([]);
	const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

	const steps = [
		{ id: 1, title: "Faculty", description: "Members & ranks", icon: Users },
		{ id: 2, title: "Courses", description: "Academic catalog", icon: BookOpen },
		{ id: 3, title: "Constraints", description: "Scheduling rules", icon: Shield },
		{ id: 4, title: "Rooms", description: "Facilities & labs", icon: MapPin },
		{ id: 5, title: "Review", description: "Final validation", icon: CheckCircle },
	];

	const handleUpload = async (type: 'faculty' | 'courses' | 'rooms', event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;

        setLoading(true);
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const text = e.target?.result as string;
                let data;

                if (file.name.endsWith('.csv')) {
                    // Basic CSV to JSON parser
                    const lines = text.split(/\r?\n/).filter(line => line.trim());
                    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
                    data = lines.slice(1).map(line => {
                        const values = line.split(',').map(v => v.trim());
                        const obj: any = {};
                        headers.forEach((header, i) => {
                            // Map CSV headers to internal property names if needed
                            let key = header.replace(/\s+/g, '_');
                            if (key === 'faculty_email') key = 'faculty_id';
                            if (key === 'room_type') key = 'type';
                            
                            let val: any = values[i];
                            if (!isNaN(val) && val !== '' && key !== 'room_number' && key !== 'course_code') val = Number(val);
                            if (val === 'true') val = true;
                            if (val === 'false') val = false;
                            
                            // Handle equipment array if it's a string from CSV
                            if (key === 'equipment' && typeof val === 'string') {
                                val = val.split(';').map(s => s.trim());
                            }
                            
                            obj[key] = val;
                        });
                        
                        // Ensure required fields exist
                        if (type === 'rooms' && obj.room_number && !obj.type) obj.type = 'Theory';
                        
                        return obj;
                    });
                } else {
                    data = JSON.parse(text);
                }

                if (type === 'faculty') setFacultyData(data);
                if (type === 'courses') setCourseData(data);
                if (type === 'rooms') setRoomData(data);

                const token = localStorage.getItem("token");
                const response = await fetch(`/api/upload/${type}`, {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(data),
                });

                if (response.ok) {
                    setMessage(`${type.charAt(0).toUpperCase() + type.slice(1)} data synchronized successfully.`);
                } else {
                    const err = await response.json();
                    setMessage(`Sync error: ${err.error}`);
                }
            } catch (err) {
                setMessage("Invalid format. Please check your file.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        reader.readAsText(file);
	};

	const handleConstraintChange = (key: keyof ConstraintData, value: boolean) => {
		setConstraintData((prev) => ({ ...prev, [key]: value }));
	};

	const nextStep = () => currentStep < steps.length && setCurrentStep(currentStep + 1);
	const prevStep = () => currentStep > 1 && setCurrentStep(currentStep - 1);

	const renderStepContent = () => {
		switch (currentStep) {
			case 1:
			case 2:
			case 4:
                const type = currentStep === 1 ? 'faculty' : currentStep === 2 ? 'courses' : 'rooms';
                const data = currentStep === 1 ? facultyData : currentStep === 2 ? courseData : roomData;
                const color = currentStep === 1 ? 'indigo' : currentStep === 2 ? 'emerald' : 'amber';
                
				return (
					<div className="animate-fade-in space-y-8">
						<div className="card p-8 bg-white">
                            <div className="flex items-center gap-4 mb-8">
                                <div className={`w-12 h-12 bg-${color}-50 text-${color}-600 rounded-2xl flex items-center justify-center`}>
                                    {currentStep === 1 ? <Users size={24} /> : currentStep === 2 ? <BookOpen size={24} /> : <MapPin size={24} />}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">{steps[currentStep-1].title} Upload</h3>
                                    <p className="text-slate-500 text-sm">Upload your institutional {type} data in CSV or JSON format.</p>
                                </div>
                            </div>

							<div className="space-y-6">
								<div className="relative group">
									<input
										type="file"
										accept=".json,.csv"
										onChange={(e) => handleUpload(type, e)}
										className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
									/>
                                    <div className="border-2 border-dashed border-slate-200 group-hover:border-indigo-400 group-hover:bg-indigo-50/30 rounded-2xl p-12 transition-all flex flex-col items-center justify-center text-center">
                                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4 group-hover:scale-110 transition-transform">
                                            <Upload size={32} />
                                        </div>
                                        <p className="text-sm font-bold text-slate-900 mb-1">Click to upload or drag and drop</p>
                                        <p className="text-xs text-slate-500">JSON or CSV files only (max. 10MB)</p>
                                    </div>
								</div>

								<div className="bg-slate-50 rounded-2xl p-6">
									<div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        <FileJson size={14} />
                                        Expected Format
                                    </div>
									<pre className="text-[10px] font-mono text-slate-600 overflow-x-auto whitespace-pre-wrap">
										{currentStep === 1 ? 
                                            `[{"name": "Dr. Smith", "email": "smith@edu.com", "role": "Professor", "rank": 1}]` : 
                                         currentStep === 2 ? 
                                            `[{"code": "CS101", "name": "Algorithms", "credits": 3, "type": "Theory"}]` :
                                            `[{"room": "A101", "type": "Lab", "capacity": 30}]`
                                        }
									</pre>
								</div>

								{data.length > 0 && (
									<div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-3">
										<CheckCircle size={18} className="text-emerald-500" />
										<p className="text-emerald-800 text-sm font-bold">Successfully loaded {data.length} records</p>
									</div>
								)}
							</div>
						</div>
					</div>
				);

			case 3:
                const constraintGroups = [
                    {
                        title: "Faculty Workload",
                        icon: Users,
                        color: "indigo",
                        items: [
                            { id: "faculty_morning_hours", label: "Faculty First Class Rule", desc: "Prioritizes assigning early morning classes to faculty members to optimize their availability." },
                            { id: "faculty_free_after_class", label: "No Consecutive Classes", desc: "Ensures faculty members have a free slot after teaching a class to rest and prepare." },
                            { id: "rank_based_hours", label: "Rank-based Workload", desc: "Distributes weekly class hours according to the faculty's academic rank and designation." },
                        ]
                    },
                    {
                        title: "Laboratory Constraints",
                        icon: FlaskConical,
                        color: "emerald",
                        items: [
                            { id: "one_lab_per_day", label: "Single Lab Daily", desc: "Prevents assigning more than one laboratory session to a specific student group in a single day." },
                            { id: "lab_block_classes", label: "Lab Block Allocation", desc: "Ensures lab sessions are scheduled as contiguous blocks rather than split across the day." },
                            { id: "no_lab_repeat", label: "No Weekly Lab Repeat", desc: "Ensures a specific lab course is not repeated multiple times in the same week for the same group." },
                        ]
                    },
                    {
                        title: "General Scheduling",
                        icon: Calendar,
                        color: "amber",
                        items: [
                            { id: "faculty_start_of_day", label: "Fixed Start Times", desc: "Forces classes to align strictly with the institutional start-of-day times." },
                            { id: "no_free_slots", label: "Zero Empty Slots", desc: "Attempts to minimize free classes in the middle of the day for students." },
                        ]
                    }
                ];

				return (
					<div className="animate-fade-in space-y-6">
						<div className="card p-8 bg-white">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                                    <Shield size={24} />
                                </div>
                                <div>
							        <h3 className="text-xl font-bold text-slate-900">Generation Constraints</h3>
                                    <p className="text-slate-500 text-sm">Configure the rules that guide the AI scheduling engine.</p>
                                </div>
                            </div>

                            <div className="mb-8 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-start gap-3">
                                <Info size={20} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-indigo-800 font-bold text-sm">How constraints affect generation</h4>
                                    <p className="text-indigo-700/80 text-xs mt-1 leading-relaxed">
                                        These rules serve as strict guidelines for the AI engine. Enabling more constraints ensures a higher-quality schedule, but it may take longer to compute or fail to find a perfect schedule if the constraints conflict too heavily.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                {constraintGroups.map((group, gIdx) => {
                                    const Icon = group.icon;
                                    return (
                                        <div key={gIdx} className="space-y-4">
                                            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                                                <Icon size={18} className={`text-${group.color}-500`} />
                                                <h4 className="font-bold text-slate-800">{group.title}</h4>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {group.items.map((item) => (
                                                    <label key={item.id} className="flex items-start justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer border border-slate-100 hover:border-slate-300 shadow-sm">
                                                        <div className="pr-4">
                                                            <span className="text-sm font-bold text-slate-800 block mb-1">{item.label}</span>
                                                            <span className="text-xs text-slate-500 leading-tight block">{item.desc}</span>
                                                        </div>
                                                        <div className="relative inline-flex items-center cursor-pointer mt-1">
                                                            <input
                                                                type="checkbox"
                                                                checked={constraintData[item.id as keyof ConstraintData]}
                                                                onChange={(e) => handleConstraintChange(item.id as keyof ConstraintData, e.target.checked)}
                                                                className="sr-only peer"
                                                            />
                                                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
						</div>
					</div>
				);

			case 5:
				return (
					<div className="animate-fade-in space-y-8">
						<div className="card p-8 bg-white">
							<h3 className="text-xl font-bold text-slate-900 mb-8 text-center">Final Configuration Review</h3>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
								<div className="p-6 bg-indigo-50 border border-indigo-100 rounded-2xl">
                                    <div className="flex items-center gap-3 mb-4 text-indigo-600">
                                        <Users size={20} />
									    <h4 className="font-bold">Faculty</h4>
                                    </div>
									<p className="text-3xl font-bold text-slate-900">{facultyData.length}</p>
                                    <p className="text-xs text-slate-500 font-medium">Members ready</p>
								</div>
								<div className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl">
                                    <div className="flex items-center gap-3 mb-4 text-emerald-600">
                                        <BookOpen size={20} />
									    <h4 className="font-bold">Courses</h4>
                                    </div>
									<p className="text-3xl font-bold text-slate-900">{courseData.length}</p>
                                    <p className="text-xs text-slate-500 font-medium">Courses loaded</p>
								</div>
								<div className="p-6 bg-purple-50 border border-purple-100 rounded-2xl">
                                    <div className="flex items-center gap-3 mb-4 text-purple-600">
                                        <Shield size={20} />
									    <h4 className="font-bold">Constraints</h4>
                                    </div>
									<p className="text-3xl font-bold text-slate-900">
										{Object.values(constraintData).filter(Boolean).length}
									</p>
                                    <p className="text-xs text-slate-500 font-medium">Rules active</p>
								</div>
								<div className="p-6 bg-amber-50 border border-amber-100 rounded-2xl">
                                    <div className="flex items-center gap-3 mb-4 text-amber-600">
                                        <MapPin size={20} />
									    <h4 className="font-bold">Rooms</h4>
                                    </div>
									<p className="text-3xl font-bold text-slate-900">{roomData.length}</p>
                                    <p className="text-xs text-slate-500 font-medium">Facilities available</p>
								</div>
							</div>
						</div>
					</div>
				);

			default:
				return null;
		}
	};

	return (
		<div className="max-w-4xl mx-auto py-8">
			{/* Progress Navbar */}
			<div className="mb-12">
				<div className="flex items-center justify-between">
					{steps.map((step, index) => (
						<React.Fragment key={step.id}>
							<div className="flex flex-col items-center gap-3 flex-1 relative">
								<div
									className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
										currentStep >= step.id ?
											"bg-indigo-600 text-white shadow-xl shadow-indigo-100"
										:	"bg-white border border-slate-200 text-slate-400"
									}`}
								>
									{currentStep > step.id ? <CheckCircle size={22} /> : <step.icon size={22} />}
								</div>
                                <div className="text-center hidden sm:block">
                                    <p className={`text-xs font-bold uppercase tracking-widest ${currentStep >= step.id ? 'text-indigo-600' : 'text-slate-400'}`}>
                                        {step.title}
                                    </p>
                                </div>
							</div>
							{index < steps.length - 1 && (
								<div className={`h-0.5 flex-1 mx-2 rounded-full transition-colors duration-500 ${currentStep > step.id ? "bg-indigo-600" : "bg-slate-200"}`} />
							)}
						</React.Fragment>
					))}
				</div>
			</div>

			{/* Main Content Card */}
			<div className="min-h-[400px]">
				{renderStepContent()}
			</div>

			{/* Navigation Footer */}
			<div className="flex justify-between items-center mt-12 pt-8 border-t border-slate-200">
				<button
					onClick={prevStep}
					disabled={currentStep === 1 || loading}
					className="flex items-center gap-2 px-6 py-3 border border-slate-200 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-30 transition-all"
				>
					<ArrowLeft size={18} />
					Back
				</button>

                <div className="flex items-center gap-4">
                    {message && (
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 animate-fade-in bg-slate-50 px-4 py-2 rounded-full">
                            <Activity size={14} className="text-indigo-500" />
                            {message}
                            <button onClick={() => setMessage("")} className="ml-2 hover:text-slate-800"><X size={12} /></button>
                        </div>
                    )}
                    
                    {currentStep < steps.length ?
                        <button
                            onClick={nextStep}
                            disabled={loading}
                            className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all"
                        >
                            Continue
                            <ArrowRight size={18} />
                        </button>
                    :	<button
                            disabled={loading}
                            className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
                        >
                            <Sparkles size={18} />
                            Finish & Generate
                        </button>
                    }
                </div>
			</div>
		</div>
	);
};

export default DataInputWizard;
