import { ArrowLeft, ArrowRight, Calendar, Check, Clock, Database, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import TimetableDisplay from './TimetableDisplay';

const TimetableWizard = () => {
    const [step, setStep] = useState(1);
    const [generating, setGenerating] = useState(false);
    const [timetableResult, setTimetableResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const [dataStatus, setDataStatus] = useState({
        faculty: { loaded: false, count: 0 },
        courses: { loaded: false, count: 0 },
        rooms: { loaded: false, count: 0 }
    });

    const [settings, setSettings] = useState({
        startTime: '08:45',
        endTime: '16:40',
        periodDuration: 50,
        workingDays: 5,
        breakDuration: 15,
        lunchDuration: 45,
        lunchStartPeriod: 4
    });

    const [constraints, setConstraints] = useState<string[]>([
        "Each faculty must have EXACTLY 1 class per week at the start of the day (first class only)",
        "No faculty should have consecutive classes - next class MUST be free",
        "Faculty with higher ranks should have fewer teaching hours (Professor: 12h, Associate: 16h, Assistant: 20h)",
        "3-credit courses: EXACTLY 3 classes per week (1 block of 2 consecutive + 1 separate)",
        "2-credit courses: EXACTLY 2 classes per week (preferably in blocks)",
        "Only 1 lab subject per day, always in blocks (2 consecutive classes)",
        "Lab subjects CANNOT repeat in the same week",
        "NO TWO DIFFERENT LABS ON THE SAME DAY",
        "Every slot must be filled with a class (NO FREE PERIODS)",
        "TcL courses (Theory cum Lab): 1 block lab class and 2 theory classes (total 4 classes per week)",
        "Multi-faculty courses: BOTH faculty must be present in ALL time slots",
        "Lab classes must have a lab assistant assigned",
        "Assign appropriate rooms based on course type"
    ]);
    const [customConstraint, setCustomConstraint] = useState("");

    useEffect(() => {
        checkDataStatus();
    }, []);

    const checkDataStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}` };
            
            const [facultyRes, coursesRes, roomsRes] = await Promise.all([
                fetch('/api/faculty', { headers }),
                fetch('/api/courses', { headers }),
                fetch('/api/rooms', { headers })
            ]);

            const faculty = facultyRes.ok ? await facultyRes.json() : [];
            const courses = coursesRes.ok ? await coursesRes.json() : [];
            const rooms = roomsRes.ok ? await roomsRes.json() : [];

            setDataStatus({
                faculty: { loaded: Array.isArray(faculty) && faculty.length > 0, count: faculty.length || 0 },
                courses: { loaded: Array.isArray(courses) && courses.length > 0, count: courses.length || 0 },
                rooms: { loaded: Array.isArray(rooms) && rooms.length > 0, count: rooms.length || 0 }
            });
        } catch (e) {
            console.error("Failed to check data status", e);
        }
    };

    const handleFileUpload = async (type: 'faculty' | 'courses' | 'rooms', file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/upload/${type}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                await checkDataStatus();
                alert(`${type} data uploaded successfully!`);
            } else {
                alert(`Failed to upload ${type} data`);
            }
        } catch (error) {
            console.error(`Error uploading ${type}:`, error);
            alert(`Error uploading ${type} data`);
        }
    };

    const handleGenerate = async () => {
        setGenerating(true);
        setError(null);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/timetable/generate-enhanced', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    settings,
                    constraints,
                    prompt: "Generate the timetable based on these settings."
                })
            });

            const data = await response.json();
            console.log('Received timetable data:', data);

            if (response.ok && (data.timetable || data.success)) {
                setTimetableResult(data);
                setStep(4);
            } else {
                setError(data.error || "Failed to generate timetable. Please try again.");
            }
        } catch (err) {
            console.error(err);
            setError("Connection error. Please ensure the server is running.");
        } finally {
            setGenerating(false);
        }
    };

    const handleNext = () => {
        if (step < 3) setStep(step + 1);
        else handleGenerate();
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
            setTimetableResult(null);
            setError(null);
        }
    };

    const handleAddConstraint = (e: React.FormEvent) => {
        e.preventDefault();
        if (customConstraint.trim()) {
            setConstraints([...constraints, customConstraint]);
            setCustomConstraint("");
        }
    };

    // Results view
    if (step === 4 && timetableResult) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="mb-6 flex items-center justify-between">
                    <button
                        onClick={() => { setStep(3); setTimetableResult(null); }}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm"
                    >
                        <ArrowLeft size={16} /> Back to Configuration
                    </button>
                    <button
                        onClick={() => window.print()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
                    >
                        Print / Save PDF
                    </button>
                </div>
                <TimetableDisplay data={timetableResult} />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            {/* Main Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-gray-900">
                            {step === 1 && 'Configure Settings'}
                            {step === 2 && 'Verify Data'}
                            {step === 3 && 'Set Constraints'}
                        </h2>
                        <span className="text-sm text-gray-500">Step {step} of 3</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(step / 3) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 min-h-[400px]">
                    {/* Step 1: Settings */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Clock size={16} className="inline mr-1" />
                                        Class Start Time
                                    </label>
                                    <input
                                        type="time"
                                        value={settings.startTime}
                                        onChange={(e) => setSettings({ ...settings, startTime: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Clock size={16} className="inline mr-1" />
                                        Class End Time
                                    </label>
                                    <input
                                        type="time"
                                        value={settings.endTime}
                                        onChange={(e) => setSettings({ ...settings, endTime: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Class Duration (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={settings.periodDuration}
                                        onChange={(e) => setSettings({ ...settings, periodDuration: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        min="30"
                                        max="90"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Working Days per Week
                                    </label>
                                    <select
                                        value={settings.workingDays}
                                        onChange={(e) => setSettings({ ...settings, workingDays: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="5">5 Days (Mon-Fri)</option>
                                        <option value="6">6 Days (Mon-Sat)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Short Break Duration (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={settings.breakDuration}
                                        onChange={(e) => setSettings({ ...settings, breakDuration: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        min="10"
                                        max="30"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Lunch Break Duration (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={settings.lunchDuration}
                                        onChange={(e) => setSettings({ ...settings, lunchDuration: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        min="30"
                                        max="60"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Lunch Break After Class
                                    </label>
                                    <select
                                        value={settings.lunchStartPeriod}
                                        onChange={(e) => setSettings({ ...settings, lunchStartPeriod: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="3">After 3rd Class</option>
                                        <option value="4">After 4th Class</option>
                                        <option value="5">After 5th Class</option>
                                    </select>
                                </div>
                            </div>

                            {/* Settings Summary */}
                            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <h4 className="font-medium text-blue-900 mb-2">Schedule Summary</h4>
                                <div className="text-sm text-blue-800 space-y-1">
                                    <p>• Classes: {settings.startTime} - {settings.endTime}</p>
                                    <p>• Class Duration: {settings.periodDuration} minutes</p>
                                    <p>• Short Break: {settings.breakDuration} minutes</p>
                                    <p>• Lunch Break: {settings.lunchDuration} minutes (after period {settings.lunchStartPeriod})</p>
                                    <p>• Working Days: {settings.workingDays} days/week</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Data Verification */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
                                <p className="text-sm text-blue-800">
                                    📁 <strong>Demo Files Available:</strong> Find sample CSV files in <code className="bg-blue-100 px-1 rounded">/demo_data/</code> folder
                                    <br />
                                    (faculty_demo.csv, courses_demo.csv, rooms_demo.csv)
                                </p>
                            </div>

                            {[
                                { key: 'faculty', label: 'Faculty', icon: Database },
                                { key: 'courses', label: 'Courses', icon: Database },
                                { key: 'rooms', label: 'Rooms', icon: Database }
                            ].map((item) => {
                                const status = dataStatus[item.key as keyof typeof dataStatus];
                                return (
                                    <div key={item.key} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <item.icon className={status.loaded ? 'text-green-500' : 'text-gray-400'} size={20} />
                                            <div>
                                                <p className="font-medium text-gray-900">{item.label}</p>
                                                <p className="text-sm text-gray-500">
                                                    {status.loaded ? `${status.count} records loaded` : 'No data available'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <label className="cursor-pointer">
                                                <input
                                                    type="file"
                                                    accept=".csv,.json"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) handleFileUpload(item.key as any, file);
                                                    }}
                                                />
                                                <span className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                                                    <Upload size={14} /> {status.loaded ? 'Re-upload' : 'Upload CSV'}
                                                </span>
                                            </label>
                                            {status.loaded && (
                                                <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                                                    <Check size={16} /> Ready
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {!dataStatus.faculty.loaded || !dataStatus.courses.loaded || !dataStatus.rooms.loaded ? (
                                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <p className="text-sm text-yellow-800">
                                        ⚠️ Please upload all required data before proceeding to generate the timetable.
                                    </p>
                                </div>
                            ) : null}
                        </div>
                    )}

                    {/* Step 3: Constraints */}
                    {step === 3 && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-medium text-gray-900 mb-3">Active Constraints</h3>
                                <div className="space-y-2">
                                    {constraints.map((constraint, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <span className="text-sm text-gray-700">{constraint}</span>
                                            <button
                                                onClick={() => setConstraints(constraints.filter((_, i) => i !== index))}
                                                className="text-red-500 hover:text-red-700 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <form onSubmit={handleAddConstraint} className="flex gap-2">
                                <input
                                    type="text"
                                    value={customConstraint}
                                    onChange={(e) => setCustomConstraint(e.target.value)}
                                    placeholder="Add a custom constraint..."
                                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                >
                                    <Plus size={16} /> Add
                                </button>
                            </form>
                        </div>
                    )}

                    {error && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">{error}</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 flex justify-between">
                    <button
                        onClick={handleBack}
                        disabled={step === 1}
                        className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <ArrowLeft size={16} /> Back
                    </button>

                    <button
                        onClick={handleNext}
                        disabled={generating || (step === 2 && (!dataStatus.faculty.loaded || !dataStatus.courses.loaded || !dataStatus.rooms.loaded))}
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                    >
                        {generating ? (
                            <>
                                <Loader2 size={16} className="animate-spin" /> Generating...
                            </>
                        ) : step === 3 ? (
                            <>
                                <Calendar size={16} /> Generate Timetable
                            </>
                        ) : (
                            <>
                                Next <ArrowRight size={16} />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TimetableWizard;
