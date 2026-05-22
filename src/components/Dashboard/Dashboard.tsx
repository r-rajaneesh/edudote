import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../Auth";
import DataInputWizard from "../DataInput/DataInputWizard";
import FacultyDetails from "../FacultyDetails";
import FacultyRequestSystem from "../FacultyRequests/FacultyRequestSystem";
import CoursesDetails from "../CoursesDetails";
import RoomsDetails from "../RoomsDetails";
import TimetableSettings from "../Settings/TimetableSettings";
import {
  Calendar,
  Users,
  BookOpen,
  MapPin,
  Sparkles,
  Activity,
  Clock,
  Plus,
  Download,
  Filter,
  Settings as SettingsIcon,
  Save,
  User,
  ChevronDown,
  Search,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface TimetableData {
  [key: string]: any[];
}

const Dashboard: React.FC = () => {
  const { tab } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [timetable, setTimetable] = useState<TimetableData | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState(tab || "dashboard");
  const [facultyData, setFacultyData] = useState<any>(null);
  const [coursesData, setCoursesData] = useState<any>(null);
  const [roomsData, setRoomsData] = useState<any>(null);
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(0);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [selectedFaculty, setSelectedFaculty] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/data/all?t=${new Date().getTime()}`, {
        cache: "no-store",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setFacultyData(data.faculty);
        setCoursesData(data.courses);
        setRoomsData(data.rooms);
        setPendingRequestsCount(data.pendingRequestsCount || 0);
        setRecentActivity(data.recentActivity || []);
        if (data.timetable) setTimetable(data.timetable);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setActiveTab(tab || "dashboard");
  }, [tab]);

  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    navigate(`/dashboard/${newTab}`);
  };

  // Auto-save helper
  const autoSave = async (data: any) => {
    try {
      const token = localStorage.getItem("token");
      await fetch("/api/timetable/save", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ timetable: data }),
      });
    } catch (e) {
      console.error("Auto-save failed:", e);
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF("l", "mm", "a4"); // landscape
    const days = Object.keys(timetable || {});
    const periodsCount = days.length > 0 ? timetable[days[0]].length : 0;
    const allFaculties = Object.values(facultyData || {}).flat() as any[];

    const renderTimetablePage = (
      title: string,
      filterFaculty: string | null = null,
    ) => {
      doc.setFontSize(20);
      doc.text("Institutional Timetable", 14, 20);
      doc.setFontSize(12);
      doc.text(title, 14, 30);

      const head = [
        [
          "Day",
          ...Array.from({ length: periodsCount }, (_, i) => `Class ${i + 1}`),
        ],
      ];
      const body = days.map((day) => {
        const row: any[] = [day];
        timetable[day].forEach((slot: any) => {
          if (slot.break) {
            row.push({
              content: `${slot.breakType || "Break"}`,
              styles: { fillColor: [254, 252, 232], textColor: [161, 98, 7] },
            });
          } else if (slot.courseName) {
            const slotFaculty = Array.isArray(slot.faculty)
              ? slot.faculty
              : [slot.faculty];
            const hasFaculty = filterFaculty
              ? slotFaculty.includes(filterFaculty)
              : false;
            const content = `${slot.courseName}\n${slotFaculty.join(", ")}\n${slot.room}`;

            if (filterFaculty) {
              if (hasFaculty) {
                row.push({
                  content,
                  styles: {
                    fillColor: [224, 231, 255],
                    textColor: [55, 48, 163],
                    fontStyle: "bold",
                  },
                });
              } else {
                row.push({ content, styles: { textColor: [203, 213, 225] } });
              }
            } else {
              row.push(content);
            }
          } else {
            row.push("FREE");
          }
        });
        return row;
      });

      autoTable(doc, {
        head,
        body,
        startY: 40,
        styles: {
          fontSize: 7,
          cellPadding: 1.5,
          halign: "center",
          valign: "middle",
        },
        headStyles: {
          fillStyle: "DF",
          fillColor: [79, 70, 229],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        columnStyles: {
          0: {
            fontStyle: "bold",
            fillColor: [248, 250, 252],
            cellWidth: 20,
            halign: "left",
          },
        },
        theme: "grid",
      });
    };

    // Page 1: Master Timetable
    renderTimetablePage("Master Institutional View");

    // Subsequent Pages: Each Faculty
    allFaculties.forEach((f: any) => {
      const hasClasses = days.some((day) =>
        timetable[day].some((slot: any) => {
          const slotFaculty = Array.isArray(slot.faculty)
            ? slot.faculty
            : [slot.faculty];
          return slotFaculty.includes(f.name);
        }),
      );

      if (hasClasses) {
        doc.addPage();
        renderTimetablePage(`Faculty Schedule: ${f.name}`, f.name);
      }
    });

    doc.save(`Complete_Institutional_Timetable.pdf`);
  };

  const generateTimetable = async (method: string = "algorithm") => {
    setLoading(true);
    setMessage("");

    try {
      await fetchData();
      const endpoint =
        method === "gemini"
          ? "/api/timetable/generate-enhanced"
          : "/api/timetable/generate";
      const token = localStorage.getItem("token");
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ settings: {}, constraints: {} }),
      });

      if (response.ok) {
        const data = await response.json();
        setTimetable(data.timetable);
        autoSave(data.timetable);
        setMessage(data.message || "Timetable generated successfully!");
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Failed to generate timetable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderTimetable = () => {
    if (!timetable)
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
            <Calendar size={32} />
          </div>
          <h4 className="text-lg font-semibold text-slate-900">
            No Timetable Generated
          </h4>
          <p className="text-slate-500 max-w-sm mx-auto">
            Generate a new timetable using the Sangam AI Assistant or manually
            upload your data.
          </p>
          <button
            onClick={() => generateTimetable("gemini")}
            className="mt-6 btn-primary flex items-center gap-2"
          >
            <Sparkles size={18} />
            Generate with AI
          </button>
        </div>
      );

    const days = timetable
      ? Object.keys(timetable)
      : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const periods = timetable && days.length > 0 ? timetable[days[0]] : [];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-slate-900">
              Weekly Timetable
            </h3>
            <p className="text-slate-500 text-sm">
              Generated for Semester I - Academic Year 2026
            </p>
          </div>
          <div className="flex gap-2">
            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all">
                <User size={16} />
                {selectedFaculty || "Master View"}
                <ChevronDown size={14} />
              </button>
              <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-100 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-2 max-h-[300px] overflow-y-auto">
                <button
                  onClick={() => setSelectedFaculty(null)}
                  className="w-full text-left px-4 py-2 hover:bg-indigo-50 rounded-lg text-sm font-medium transition-colors"
                >
                  Master View (All)
                </button>
                <div className="h-px bg-slate-50 my-2" />
                {Object.values(facultyData || {})
                  .flat()
                  .map((f: any) => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFaculty(f.name)}
                      className={`w-full text-left px-4 py-2 hover:bg-slate-50 rounded-lg text-sm transition-colors ${selectedFaculty === f.name ? "text-indigo-600 font-bold bg-indigo-50" : "text-slate-600"}`}
                    >
                      {f.name}
                    </button>
                  ))}
              </div>
            </div>
            <button
              onClick={exportToPDF}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
            >
              <Download size={16} />
              Export PDF
            </button>
            <button
              onClick={async () => {
                setLoading(true);
                try {
                  const token = localStorage.getItem("token");
                  const res = await fetch("/api/timetable/save", {
                    method: "POST",
                    headers: { 
                      "Content-Type": "application/json",
                      "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ timetable }),
                  });
                  if (res.ok) setMessage("Timetable saved successfully!");
                  else setMessage("Failed to save timetable.");
                } catch (e) {
                  setMessage("Error saving timetable.");
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-xl text-sm font-semibold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all disabled:opacity-50"
            >
              <Save size={16} />
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto card p-1 bg-slate-50">
          <table className="min-w-full border-separate border-spacing-1">
            <thead>
              <tr>
                <th className="p-2 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-white rounded-lg w-[80px]">
                  Day
                </th>
                {periods.map((period: any, pIdx: number) => (
                  <th
                    key={pIdx}
                    className="p-2 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-white rounded-lg"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span>Hour {pIdx + 1}</span>
                      <span className="text-slate-300 text-[9px] normal-case font-medium">
                        {period.startTime}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day: string, dIdx: number) => (
                <tr key={day}>
                  <td className="p-4 text-xs font-bold text-slate-900 bg-white rounded-lg whitespace-nowrap shadow-sm border-r border-slate-100">
                    <div className="flex items-center gap-2">
                      <Calendar size={12} className="text-indigo-400" />
                      {day}
                    </div>
                  </td>
                  {periods.map((_, pIdx: number) => {
                    const dayPeriod = timetable[day]?.[pIdx];
                    const slotFaculty = Array.isArray(dayPeriod?.faculty)
                      ? dayPeriod.faculty
                      : [dayPeriod?.faculty];
                    const isFiltered =
                      selectedFaculty &&
                      !slotFaculty.includes(selectedFaculty) &&
                      !dayPeriod?.break;
                    return (
                      <td
                        key={pIdx}
                        className={`p-0 transition-opacity duration-300 ${isFiltered ? "opacity-10 grayscale-[0.5]" : "opacity-100"}`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          try {
                            const dragData = JSON.parse(
                              e.dataTransfer.getData("application/json"),
                            );
                            const newTimetable = { ...timetable };

                            const sourceDay = dragData.day;
                            const sourceIdx = dragData.index;

                            // Safety checks
                            if (
                              !newTimetable[sourceDay] ||
                              !newTimetable[sourceDay][sourceIdx]
                            )
                              return;
                            if (!newTimetable[day] || !newTimetable[day][pIdx])
                              return;
                            if (newTimetable[day][pIdx].break) return;

                            const slotToMove = {
                              ...newTimetable[sourceDay][sourceIdx],
                            };
                            const targetSlot = { ...newTimetable[day][pIdx] };

                            const sourceTime = slotToMove.startTime;
                            const targetTime = targetSlot.startTime;

                            // Swap content but keep slot metadata (time/period)
                            newTimetable[sourceDay][sourceIdx] = {
                              ...targetSlot,
                              startTime: sourceTime,
                              period: sourceIdx + 1,
                            };
                            newTimetable[day][pIdx] = {
                              ...slotToMove,
                              startTime: targetTime,
                              period: pIdx + 1,
                            };

                            setTimetable(newTimetable);
                            autoSave(newTimetable); // AUTO-SAVE on drop
                          } catch (err) {
                            console.error("Drop error:", err);
                          }
                        }}
                      >
                        {dayPeriod?.break ? (
                          <div className="m-1 p-4 bg-amber-50/50 border border-amber-100/50 rounded-xl text-center shadow-sm">
                            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest flex items-center justify-center gap-1">
                              <Clock size={10} />{" "}
                              {dayPeriod.breakType || "Break"}
                            </span>
                          </div>
                        ) : (
                          <div
                            draggable={!!dayPeriod?.courseName}
                            onDragStart={(e) => {
                              e.dataTransfer.setData(
                                "application/json",
                                JSON.stringify({ day, index: pIdx }),
                              );
                              e.dataTransfer.effectAllowed = "move";
                            }}
                            className={`m-0.5 p-2 rounded-xl shadow-sm border transition-all cursor-move active:scale-95 active:opacity-50 ${
                              dayPeriod?.courseName
                                ? dayPeriod?.type === "Lab"
                                  ? "bg-emerald-50 border-emerald-100 hover:border-emerald-300"
                                  : "bg-white border-slate-100 hover:border-indigo-200 shadow-indigo-100/20"
                                : "bg-slate-50/50 border-dashed border-slate-200 opacity-40"
                            }`}
                          >
                            <div className="font-bold text-slate-900 text-[11px] mb-1 whitespace-normal leading-tight break-words">
                              {dayPeriod?.courseName || "FREE"}
                            </div>
                            <div className="flex flex-wrap gap-0.5">
                              {dayPeriod?.faculty && (
                                <span className="text-[9px] bg-slate-100 text-slate-600 px-1 py-0.5 rounded font-medium">
                                  {Array.isArray(dayPeriod.faculty)
                                    ? dayPeriod.faculty[0]
                                    : dayPeriod.faculty}
                                </span>
                              )}
                              {dayPeriod?.room && (
                                <span className="text-[9px] bg-indigo-50 text-indigo-600 px-1 py-0.5 rounded font-medium">
                                  {dayPeriod.room}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Individual Faculty Schedules Section */}
        <div className="mt-12 space-y-12">
          <div className="border-t border-slate-100 pt-8">
            <h4 className="text-xl font-bold text-slate-800 mb-2">
              Faculty Workload Distribution
            </h4>
            <p className="text-slate-500 text-sm mb-6">
              Individual weekly schedules for all active faculty members
            </p>
          </div>

          {Object.values(facultyData || {})
            .flat()
            .map((f: any) => {
              const hasClasses = days.some((day) =>
                timetable[day].some((slot: any) => {
                  const slotFaculty = Array.isArray(slot.faculty)
                    ? slot.faculty
                    : [slot.faculty];
                  return slotFaculty.includes(f.name);
                }),
              );
              if (!hasClasses) return null;

              return (
                <div key={f.id} className="space-y-4">
                  <div className="flex items-center gap-3 px-2">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                      <User size={18} />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900">{f.name}</h5>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
                        {f.designation} • {f.department}
                      </p>
                    </div>
                  </div>
                  <div className="overflow-x-auto card p-1 bg-slate-50/50">
                    <table className="min-w-full border-separate border-spacing-1">
                      <thead>
                        <tr>
                          <th className="p-2 text-left text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-white/80 rounded-lg w-[70px]">
                            Day
                          </th>
                          {periods.map((_, pIdx: number) => (
                            <th
                              key={pIdx}
                              className="p-2 text-left text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-white/80 rounded-lg"
                            >
                              Hr {pIdx + 1}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {days.map((day: string) => (
                          <tr key={day}>
                            <td className="p-2 text-[10px] font-bold text-slate-600 bg-white/80 rounded-lg">
                              {day}
                            </td>
                            {periods.map((_, pIdx: number) => {
                              const slot = timetable[day]?.[pIdx];
                              const slotFaculty = Array.isArray(slot?.faculty)
                                ? slot.faculty
                                : [slot?.faculty];
                              const isHis = slotFaculty.includes(f.name);
                              return (
                                <td key={pIdx} className="p-0">
                                  {isHis ? (
                                    <div
                                      className={`m-0.5 p-2 rounded-lg border text-[10px] ${slot.type === "Lab" ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-indigo-50 border-indigo-100 text-indigo-700"}`}
                                    >
                                      <div className="font-bold truncate">
                                        {slot.courseName}
                                      </div>
                                      <div className="opacity-70">
                                        {slot.room}
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="m-0.5 p-2 rounded-lg border border-transparent bg-slate-100/30 h-10" />
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 font-display">
            Dashboard Overview
          </h1>
          <p className="text-slate-500 mt-1">
            Manage your institution's schedule and resources with Sangam AI
            Assistance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end px-4 border-r border-slate-200">
            <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">
              System Status
            </span>
            <span className="text-emerald-500 font-bold text-sm flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              All Systems Operational
            </span>
          </div>
          <button className="bg-white p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm transition-all">
            <Filter size={20} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="min-h-[600px] animate-fade-in">
        {(activeTab === "dashboard" || !activeTab) && (
          <div className="space-y-8">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  label: "Total Faculty",
                  value: facultyData
                    ? Array.isArray(facultyData)
                      ? facultyData.length
                      : Object.values(facultyData).reduce(
                          (t: any, d: any) =>
                            t + (Array.isArray(d) ? d.length : 0),
                          0,
                        )
                    : "...",
                  icon: Users,
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                },
                {
                  label: "Active Courses",
                  value: Array.isArray(coursesData) ? coursesData.length : "0",
                  icon: BookOpen,
                  color: "text-indigo-600",
                  bg: "bg-indigo-50",
                },
                {
                  label: "Available Rooms",
                  value: Array.isArray(roomsData) ? roomsData.length : "0",
                  icon: MapPin,
                  color: "text-emerald-600",
                  bg: "bg-emerald-50",
                },
                {
                  label: "Pending Requests",
                  value: pendingRequestsCount.toString(),
                  icon: Sparkles,
                  color: "text-amber-600",
                  bg: "bg-amber-50",
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="card p-6 flex items-start justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                    <stat.icon size={24} />
                  </div>
                </div>
              ))}
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 card overflow-hidden flex flex-col sm:flex-row">
                <div className="p-8 flex-1">
                  <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mb-6">
                    <Sparkles size={24} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2 font-display">
                    Generate Timetable
                  </h3>
                  <p className="text-slate-500 mb-8 max-w-sm">
                    Use our advanced AI engine to create an optimized schedule
                    based on faculty constraints and course requirements.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <button
                      onClick={() => generateTimetable("algorithm")}
                      disabled={loading}
                      className="btn-primary"
                    >
                      {loading ? "Generating..." : "Quick Algorithm"}
                    </button>
                    <button
                      onClick={() => generateTimetable("gemini")}
                      disabled={loading}
                      className="bg-slate-900 text-white py-2.5 px-6 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center gap-2"
                    >
                      <Sparkles size={18} />
                      AI Generation
                    </button>
                  </div>
                </div>
                <div className="w-full sm:w-1/3 bg-slate-50 border-l border-slate-100 p-8 flex flex-col justify-center items-center text-center">
                  <div className="p-4 bg-white rounded-2xl shadow-sm mb-4">
                    <Activity size={32} className="text-emerald-500" />
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                    AI Efficiency
                  </p>
                  <p className="text-2xl font-bold text-slate-900">98.4%</p>
                  <p className="text-[10px] text-slate-500 mt-2 italic">
                    Optimal resource allocation achieved in recent tests.
                  </p>
                </div>
              </div>

              <div className="card p-8">
                <h3 className="text-lg font-bold text-slate-900 mb-6">
                  Recent Activity
                </h3>
                <div className="space-y-6">
                  {recentActivity.length > 0 ? recentActivity.map((activity, i) => (
                    <div key={i} className="flex gap-4">
                      <div className={`mt-1 ${activity.type === 'timetable' ? 'text-indigo-500' : 'text-emerald-500'}`}>
                        {activity.type === 'timetable' ? <Calendar size={16} /> : <Sparkles size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {activity.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(activity.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )) : (
                      <p className="text-sm text-slate-500 text-center py-4">No recent activity</p>
                  )}
                </div>
                <button className="w-full mt-8 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                  View Full History
                </button>
              </div>
            </div>

            {message && (
              <div
                className={`p-4 rounded-xl flex items-center gap-3 border ${
                  message.includes("Error")
                    ? "bg-red-50 border-red-100 text-red-800"
                    : "bg-emerald-50 border-emerald-100 text-emerald-800"
                }`}
              >
                <div
                  className={
                    message.includes("Error")
                      ? "text-red-500"
                      : "text-emerald-500"
                  }
                >
                  <Activity size={20} />
                </div>
                <p className="text-sm font-semibold">{message}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "data-input" && <DataInputWizard />}
        {activeTab === "timetable" && renderTimetable()}
        {activeTab === "faculty" && (
          <FacultyDetails facultyData={facultyData} onRefresh={fetchData} />
        )}
        {activeTab === "courses" && (
          <CoursesDetails courses={coursesData || []} onRefresh={fetchData} />
        )}
        {activeTab === "rooms" && (
          <RoomsDetails rooms={roomsData || []} onRefresh={fetchData} />
        )}
        {activeTab === "requests" && <FacultyRequestSystem />}
        {activeTab === "settings" && <TimetableSettings />}
      </div>
    </div>
  );
};

export default Dashboard;
