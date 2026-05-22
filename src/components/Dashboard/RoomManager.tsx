import { Edit2, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface Room {
  id: number; // Note: Database has room_number as primary key in some views but creates 'id' column too? index.ts uses createRoom with room_number.
  // Actually database.ts bulkInsertRooms creates explicit table with room_number as PK.
  // But getAllRooms returns simple select *.
  // Let's stick to room_number as key identifier.
  room_number: string;
  capacity: number;
  room_type: string;
  is_available: boolean;
}

const RoomManager = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    room_number: '',
    capacity: 60,
    room_type: 'Classroom'
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await fetch('/api/rooms');
      const data = await response.json();
      const list = Array.isArray(data) ? data : (data.rooms || []);
      setRooms(list);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setShowModal(false);
        fetchRooms();
        setFormData({ room_number: '', capacity: 60, room_type: 'Classroom' });
      } else {
        alert('Failed to add room');
      }
    } catch (error) {
      console.error('Error adding room:', error);
    }
  };

  const handleDelete = async (roomNumber: string) => {
    if(!confirm("Are you sure you want to delete this room?")) return;
    try {
        const response = await fetch(`/api/rooms?room_number=${roomNumber}`, { method: 'DELETE' });
        if(response.ok) fetchRooms();
        else alert('Failed to delete room');
    } catch(e) {
        console.error(e);
    }
  };

  const filteredRooms = rooms.filter(r =>
    r.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.room_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
            <h2 className="text-xl font-bold text-gray-900">Room Management</h2>
            <p className="text-sm text-gray-500 mt-1">Manage classrooms, labs, and auditoriums</p>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative group flex-1 md:flex-none">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search rooms..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-full md:w-64 transition-all"
                    />
                </div>
                <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors font-medium"
                >
                <Plus size={18} />
                Add Room
                </button>
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
                <tr>
                <th className="p-4 pl-6">Room Number</th>
                <th className="p-4">Type</th>
                <th className="p-4">Capacity</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right pr-6">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">Loading rooms...</td></tr>
                ) : filteredRooms.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">No rooms found.</td></tr>
                ) : (
                filteredRooms.map((r, i) => (
                    <tr key={r.room_number || i} className="hover:bg-gray-50 transition-colors group">
                    <td className="p-4 pl-6">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                                <MapPin size={16} />
                            </div>
                            <span className="font-medium text-gray-900">{r.room_number}</span>
                         </div>
                    </td>
                    <td className="p-4">
                        <span className="text-gray-700">{r.room_type}</span>
                    </td>
                    <td className="p-4">
                        <span className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded text-sm font-medium">
                            {r.capacity} seats
                        </span>
                    </td>
                    <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                            r.is_available
                            ? 'bg-green-100 text-green-700 border-green-200'
                            : 'bg-red-100 text-red-700 border-red-200'
                        }`}>
                            {r.is_available ? 'Available' : 'Maintenance'}
                        </span>
                    </td>
                    <td className="p-4 text-right pr-6">
                        <div className="flex justify-end gap-2 text-gray-400">
                            <button className="hover:text-blue-500 transition-colors p-1">
                                <Edit2 size={18} />
                            </button>
                            <button
                                onClick={() => handleDelete(r.room_number)}
                                className="hover:text-red-500 transition-colors p-1"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </td>
                    </tr>
                ))
                )}
            </tbody>
            </table>
        </div>

        {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setShowModal(false)} />
                <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl relative z-10">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Add New Room</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Room Number</label>
                        <input
                        type="text"
                        required
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                        value={formData.room_number}
                        onChange={e => setFormData({...formData, room_number: e.target.value})}
                        placeholder="e.g. 101, Lab-A"
                        />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            value={formData.room_type}
                            onChange={e => setFormData({...formData, room_type: e.target.value})}
                            >
                            <option>Classroom</option>
                            <option>Lab</option>
                            <option>Auditorium</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
                            <input
                            type="number"
                            required
                            min="1"
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            value={formData.capacity}
                            onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all font-medium"
                        >
                        Cancel
                        </button>
                        <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium"
                        >
                        Add Room
                        </button>
                    </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

export default RoomManager;
