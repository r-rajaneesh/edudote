import React, { useState, useEffect } from "react";
import { Settings, Clock, Calendar, Shield, Save, AlertCircle, Plus, Trash2 } from 'lucide-react';

interface TimetableConfig {
    periods_per_day: number;
    working_days: string[];
    start_time: string;
    period_duration: number;
    lunch_break_after: number;
    lunch_duration: number;
    end_time: string;
    breaks: Array<{ after_hour: number; duration: number; name: string }>;
}

interface Rule {
    id: string;
    name: string;
    value: string | number | boolean;
    enabled: boolean;
    type?: 'number' | 'text' | 'toggle';
}

const TimetableSettings: React.FC = () => {
    const [config, setConfig] = useState<TimetableConfig>({
        periods_per_day: 8,
        working_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        start_time: "08:30",
        end_time: "16:30",
        period_duration: 50,
        lunch_break_after: 4,
        lunch_duration: 60,
        breaks: []
    });
    const [rules, setRules] = useState<Rule[]>([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const token = localStorage.getItem("token");
                const headers = { 'Authorization': `Bearer ${token}` };
                const [configRes, rulesRes] = await Promise.all([
                    fetch('/api/settings/timetable_config', { headers }),
                    fetch('/api/settings/generation_rules', { headers })
                ]);
                if (configRes.ok) {
                    const data = await configRes.json();
                    if (data) setConfig(data);
                }
                if (rulesRes.ok) {
                    const data = await rulesRes.json();
                    if (data) setRules(data);
                }
            } catch (err) {
                console.error("Error fetching settings:", err);
            }
        };
        fetchSettings();
    }, []);

    const addBreak = () => {
        setConfig(prev => ({
            ...prev,
            breaks: [...(prev.breaks || []), { after_hour: 2, duration: 15, name: "Short Break" }]
        }));
    };

    const removeBreak = (idx: number) => {
        setConfig(prev => ({
            ...prev,
            breaks: (prev.breaks || []).filter((_, i) => i !== idx)
        }));
    };

    const updateBreak = (idx: number, field: string, value: any) => {
        const newBreaks = [...(config.breaks || [])];
        newBreaks[idx] = { ...newBreaks[idx], [field]: value };
        setConfig(prev => ({ ...prev, breaks: newBreaks }));
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            await Promise.all([
                fetch('/api/settings/timetable_config', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(config)
                }),
                fetch('/api/settings/generation_rules', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(rules)
                })
            ]);
            setMessage("Settings saved successfully!");
            setTimeout(() => setMessage(""), 3000);
        } catch (err) {
            setMessage("Failed to save settings.");
        } finally {
            setLoading(false);
        }
    };

    const addRule = (type: 'number' | 'text' | 'toggle' = 'number') => {
        const newRule: Rule = {
            id: `rule_${Date.now()}`,
            name: type === 'number' ? "New Constraint" : type === 'text' ? "Custom Requirement" : "New Rule",
            value: type === 'number' ? 1 : type === 'text' ? "" : true,
            type: type,
            enabled: true
        };
        setRules([...rules, newRule]);
    };

    const deleteRule = (id: string) => {
        setRules(rules.filter(r => r.id !== id));
    };

    const toggleDay = (day: string) => {
        setConfig(prev => ({
            ...prev,
            working_days: prev.working_days.includes(day)
                ? prev.working_days.filter(d => d !== day)
                : [...prev.working_days, day]
        }));
    };

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Settings className="text-indigo-600" size={28} />
                        Timetable Configuration
                    </h3>
                    <p className="text-slate-500">Define working hours, days, and generation constraints.</p>
                </div>
                <button 
                    onClick={handleSave}
                    disabled={loading}
                    className="btn-primary flex items-center gap-2"
                >
                    <Save size={18} />
                    {loading ? "Saving..." : "Save Configuration"}
                </button>
            </div>

            {message && (
                <div className={`p-4 rounded-xl flex items-center gap-3 border ${
                    message.includes("Error") || message.includes("Failed")
                    ? "bg-red-50 border-red-100 text-red-800"
                    : "bg-emerald-50 border-emerald-100 text-emerald-800"
                }`}>
                    <AlertCircle size={20} />
                    <p className="text-sm font-semibold">{message}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Working Hours & Days */}
                <div className="space-y-6">
                    <div className="card p-6">
                        <h4 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Calendar className="text-blue-500" size={20} />
                            Working Days
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {days.map(day => (
                                <button
                                    key={day}
                                    onClick={() => toggleDay(day)}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                                        config.working_days.includes(day)
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                    }`}
                                >
                                    {day}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="card p-6">
                        <h4 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Clock className="text-amber-500" size={20} />
                            Daily Schedule
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Classes Per Day</label>
                                <input 
                                    type="number" 
                                    value={config.periods_per_day}
                                    onChange={(e) => setConfig(prev => ({ ...prev, periods_per_day: parseInt(e.target.value) }))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Class Duration (Mins)</label>
                                <input 
                                    type="number" 
                                    value={config.period_duration}
                                    onChange={(e) => setConfig(prev => ({ ...prev, period_duration: parseInt(e.target.value) }))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Start Time</label>
                                <input 
                                    type="time" 
                                    value={config.start_time}
                                    onChange={(e) => setConfig(prev => ({ ...prev, start_time: e.target.value }))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">End Time</label>
                                <input 
                                    type="time" 
                                    value={config.end_time || "16:30"}
                                    onChange={(e) => setConfig(prev => ({ ...prev, end_time: e.target.value }))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        {/* Custom Breaks */}
                        <div className="mt-8 pt-8 border-t border-slate-100">
                            <div className="flex items-center justify-between mb-4">
                                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Scheduled Breaks</h5>
                                <button 
                                    onClick={addBreak}
                                    className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded-lg transition-all"
                                >
                                    <Plus size={14} /> Add Break
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {/* Mandatory Lunch Break */}
                                <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                                            <Clock size={16} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">Lunch Break</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">After</span>
                                            <input 
                                                type="number" 
                                                value={config.lunch_break_after}
                                                onChange={(e) => setConfig(prev => ({ ...prev, lunch_break_after: parseInt(e.target.value) }))}
                                                className="w-12 p-1.5 bg-white border border-slate-200 rounded-lg text-center font-bold text-slate-700 text-xs"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Mins</span>
                                            <input 
                                                type="number" 
                                                value={config.lunch_duration}
                                                onChange={(e) => setConfig(prev => ({ ...prev, lunch_duration: parseInt(e.target.value) }))}
                                                className="w-12 p-1.5 bg-white border border-slate-200 rounded-lg text-center font-bold text-slate-700 text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic Breaks */}
                                {config.breaks?.map((brk, idx) => (
                                    <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between group hover:bg-white hover:shadow-sm transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-slate-200 rounded-lg flex items-center justify-center text-slate-500">
                                                <Clock size={16} />
                                            </div>
                                            <input 
                                                type="text"
                                                value={brk.name}
                                                onChange={(e) => updateBreak(idx, 'name', e.target.value)}
                                                className="text-sm font-bold text-slate-900 bg-transparent border-none focus:ring-0 p-0 w-32"
                                            />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">After</span>
                                                <input 
                                                    type="number" 
                                                    value={brk.after_hour}
                                                    onChange={(e) => updateBreak(idx, 'after_hour', parseInt(e.target.value))}
                                                    className="w-12 p-1.5 bg-white border border-slate-200 rounded-lg text-center font-bold text-slate-700 text-xs"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Mins</span>
                                                <input 
                                                    type="number" 
                                                    value={brk.duration}
                                                    onChange={(e) => updateBreak(idx, 'duration', parseInt(e.target.value))}
                                                    className="w-12 p-1.5 bg-white border border-slate-200 rounded-lg text-center font-bold text-slate-700 text-xs"
                                                />
                                            </div>
                                            <button 
                                                onClick={() => removeBreak(idx)}
                                                className="p-1.5 text-slate-300 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Generation Rules */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Shield className="text-emerald-500" size={20} />
                            Generation Rules & Constraints
                        </h4>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => addRule('text')}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-all"
                            >
                                <Plus size={14} /> Custom Rule
                            </button>
                            <button 
                                onClick={() => addRule('number')}
                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                title="Numeric Constraint"
                            >
                                <Shield size={18} />
                            </button>
                            <button 
                                onClick={() => addRule('toggle')}
                                className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                title="Simple Toggle"
                            >
                                <Plus size={20} />
                            </button>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {rules.map((rule, idx) => (
                            <div key={rule.id} className="p-5 bg-slate-50 rounded-3xl border border-slate-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-100 group">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${rule.enabled ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                                                <Shield size={16} />
                                            </div>
                                            <input 
                                                type="text"
                                                value={rule.name}
                                                onChange={(e) => {
                                                    const newRules = [...rules];
                                                    newRules[idx].name = e.target.value;
                                                    setRules(newRules);
                                                }}
                                                className="font-bold text-slate-900 bg-transparent border-none focus:ring-0 p-0 text-sm flex-1"
                                            />
                                        </div>

                                        {/* Value Input Area - Conditional based on type */}
                                        {rule.enabled && (
                                            <div className="pl-11">
                                                {rule.type === 'number' || (typeof rule.value === 'number' && !rule.type) ? (
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Value:</span>
                                                        <input 
                                                            type="number"
                                                            value={rule.value as number}
                                                            onChange={(e) => {
                                                                const newRules = [...rules];
                                                                newRules[idx].value = parseInt(e.target.value);
                                                                setRules(newRules);
                                                            }}
                                                            className="w-20 px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 text-sm focus:ring-2 focus:ring-indigo-500"
                                                        />
                                                    </div>
                                                ) : rule.type === 'text' || (typeof rule.value === 'string' && !rule.type) ? (
                                                    <textarea 
                                                        value={rule.value as string}
                                                        onChange={(e) => {
                                                            const newRules = [...rules];
                                                            newRules[idx].value = e.target.value;
                                                            setRules(newRules);
                                                        }}
                                                        rows={2}
                                                        placeholder="Describe your custom requirement..."
                                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl font-medium text-xs resize-y focus:ring-2 focus:ring-indigo-500 transition-all shadow-inner"
                                                    />
                                                ) : null /* Toggle rules show nothing */}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-end gap-4">
                                        <button
                                            onClick={() => {
                                                const newRules = [...rules];
                                                newRules[idx].enabled = !newRules[idx].enabled;
                                                setRules(newRules);
                                            }}
                                            className={`w-12 h-6 rounded-full transition-all relative ${rule.enabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${rule.enabled ? 'right-1' : 'left-1'}`}></div>
                                        </button>
                                        <button 
                                            onClick={() => deleteRule(rule.id)}
                                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                        <p className="text-xs text-indigo-700 leading-relaxed font-medium">
                            <span className="font-bold">Pro Tip:</span> Rules are strictly enforced by the algorithm. If generation fails, try relaxing constraints or enabling AI generation for softer constraint handling.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TimetableSettings;
