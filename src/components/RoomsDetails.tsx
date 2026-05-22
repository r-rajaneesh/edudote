import React, { useState } from "react";
import { MapPin, Search, Building, Users, Box, Plus, X } from 'lucide-react';

interface Room {
    room_number: string;
    capacity: number;
    type: 'Theory' | 'Lab' | 'Project' | 'Seminar';
    building: string;
    department?: string;
    equipment?: string[];
}

interface RoomsDetailsProps {
    rooms: Room[];
    onRefresh?: () => void;
}

const RoomsDetails: React.FC<RoomsDetailsProps> = ({ rooms, onRefresh }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterBuilding, setFilterBuilding] = useState<string>("All");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState<Room | null>(null);
    const [formData, setFormData] = useState<Partial<Room>>({
        room_number: "", capacity: 60, type: "Theory", building: ""
    });

    const buildings = ["All", ...Array.from(new Set(rooms.map(r => r.building).filter(Boolean)))];

    const filteredRooms = (rooms || []).filter(room => {
        const matchesSearch = room.room_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             (room.department && room.department.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesBuilding = filterBuilding === "All" || room.building === filterBuilding;
        return matchesSearch && matchesBuilding;
    });

    const handleAdd = () => {
        setEditingRoom(null);
        setFormData({ room_number: "", capacity: 60, type: "Theory", building: "" });
        setIsModalOpen(true);
    };

    const handleEdit = (room: Room) => {
        setEditingRoom(room);
        setFormData(room);
        setIsModalOpen(true);
    };

    const handleDelete = async (room_number?: string) => {
        if (!room_number) return;
        if (confirm("Are you sure you want to delete this room?")) {
            try {
                const token = localStorage.getItem("token");
                await fetch(`/api/rooms?id=${room_number}`, { 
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
            if (editingRoom?.room_number) {
                await fetch('/api/rooms', {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                });
            } else {
                await fetch('/api/rooms', {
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
                        <MapPin className="text-emerald-600" size={24} />
                        Campus Rooms
                    </h3>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                                type="text" 
                                placeholder="Search rooms..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all w-64"
                            />
                        </div>
                        <select 
                            value={filterBuilding}
                            onChange={(e) => setFilterBuilding(e.target.value)}
                            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                            {buildings.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                        <button onClick={handleAdd} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-md shadow-emerald-200">
                            <Plus size={16} /> Add Room
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {filteredRooms.map((room) => (
                        <div key={room.room_number} className="p-5 bg-white border border-slate-100 rounded-2xl hover:border-emerald-100 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                                    <Building size={24} />
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{room.building}</p>
                                    <p className="text-lg font-bold text-slate-900">{room.room_number}</p>
                                </div>
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-500 flex items-center gap-1.5">
                                        <Users size={14} /> Capacity
                                    </span>
                                    <span className="font-bold text-slate-900">{room.capacity}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-500 flex items-center gap-1.5">
                                        <Box size={14} /> Type
                                    </span>
                                    <span className={`font-bold ${
                                        room.type === 'Lab' ? 'text-emerald-600' : 'text-slate-900'
                                    }`}>{room.type}</span>
                                </div>
                            </div>

                            {room.equipment && room.equipment.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-50">
                                    <div className="flex flex-wrap gap-1">
                                        {room.equipment.slice(0, 3).map((item, i) => (
                                            <span key={i} className="text-[9px] font-bold bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded">
                                                {item}
                                            </span>
                                        ))}
                                        {room.equipment.length > 3 && <span className="text-[9px] font-bold text-slate-400">+{room.equipment.length - 3} more</span>}
                                    </div>
                                </div>
                            )}
                            <div className="mt-4 pt-4 border-t border-slate-50 flex justify-end gap-2">
                                <button onClick={() => handleEdit(room)} className="text-[10px] font-bold text-slate-400 hover:text-emerald-600 uppercase tracking-widest transition-colors">Edit</button>
                                <button onClick={() => handleDelete(room.room_number)} className="text-[10px] font-bold text-slate-400 hover:text-red-600 uppercase tracking-widest transition-colors">Delete</button>
                            </div>
                        </div>
                    ))}
                    {filteredRooms.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500">
                            No rooms found matching your criteria.
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-lg font-bold text-gray-900">{editingRoom ? 'Edit Room' : 'Add New Room'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Room Number</label>
                                    <input required disabled={!!editingRoom} type="text" value={formData.room_number || ''} onChange={e => setFormData({...formData, room_number: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-gray-100 disabled:text-gray-400" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Capacity</label>
                                    <input required type="number" min="1" value={formData.capacity || 60} onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Building</label>
                                <input required type="text" value={formData.building || ''} onChange={e => setFormData({...formData, building: e.target.value})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Type</label>
                                <select value={formData.type || 'Theory'} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                                    <option value="Theory">Theory</option>
                                    <option value="Lab">Lab</option>
                                    <option value="Seminar">Seminar</option>
                                    <option value="Project">Project</option>
                                </select>
                            </div>
                            <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-emerald-600 text-white text-sm font-bold rounded-lg hover:bg-emerald-700 shadow-md shadow-emerald-200 transition-all">Save Room</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoomsDetails;
