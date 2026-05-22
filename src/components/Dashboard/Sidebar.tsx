import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    BookOpen,
    Calendar,
    LayoutDashboard,
    LogOut,
    MapPin,
    MessageSquare,
    Users,
    ChevronRight,
    PlusCircle,
    Sparkles,
    Settings
} from 'lucide-react';
import { useAuth } from '../Auth';

const Sidebar = () => {
    const { logout, user } = useAuth();
    const location = useLocation();
    
    const menuItems = [
        { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
        { icon: PlusCircle, label: 'Data Input', href: '/dashboard/data-input' },
        { icon: Calendar, label: 'Timetable', href: '/dashboard/timetable' },
        { icon: Users, label: 'Faculty', href: '/dashboard/faculty' },
        { icon: BookOpen, label: 'Courses', href: '/dashboard/courses' },
        { icon: MapPin, label: 'Rooms', href: '/dashboard/rooms' },
        { icon: Sparkles, label: 'Requests', href: '/dashboard/requests' },
        { icon: MessageSquare, label: 'Sangam AI', href: '/dashboard/chat' },
        { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
    ];

    const currentPath = location.pathname;

    return (
        <aside className="w-72 bg-white h-screen flex flex-col border-r border-slate-200 sticky top-0">
            {/* Logo Section */}
            <div className="p-8 mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                        <Calendar size={22} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-xl text-slate-900 tracking-tight">EDUDOTE</h1>
                        <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Management System</p>
                    </div>
                </div>
            </div>

            {/* Navigation Section */}
            <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = currentPath === item.href || (item.href !== '/dashboard' && currentPath.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={`group flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 ${
                                isActive
                                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon
                                    size={20}
                                    strokeWidth={isActive ? 2.5 : 2}
                                    className={isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}
                                />
                                <span className="text-sm">{item.label}</span>
                            </div>
                            {isActive && <ChevronRight size={14} className="text-indigo-400" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer Section */}
            <div className="p-4 mt-auto border-t border-slate-100">
                <div className="bg-slate-50 rounded-2xl p-4 mb-4">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase">
                            {user?.name?.substring(0, 2) || 'JD'}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{user?.name || 'User'}</p>
                            <p className="text-[10px] text-slate-500 truncate capitalize">{user?.role || 'Member'}</p>
                        </div>
                    </div>
                    <button 
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 py-2 px-4 text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                        <LogOut size={14} />
                        Sign Out
                    </button>
                </div>
                <div className="text-center">
                    <p className="text-[10px] text-slate-400 font-medium">&copy; 2026 EDUDOTE v2.0</p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
