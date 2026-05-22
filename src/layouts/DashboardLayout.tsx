import React, { useState, useEffect } from 'react';
import Sidebar from "../components/Dashboard/Sidebar";
import { Menu, X } from 'lucide-react';

interface DashboardLayoutProps {
	children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	// Close mobile menu on escape key
	useEffect(() => {
		const handleEsc = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setIsMobileMenuOpen(false);
		};
		window.addEventListener('keydown', handleEsc);
		return () => window.removeEventListener('keydown', handleEsc);
	}, []);

	return (
		<div className="flex min-h-screen bg-slate-50 antialiased">
			{/* Sidebar (Desktop) */}
			<div className="hidden lg:block">
				<Sidebar />
			</div>

			{/* Mobile Header & Navigation */}
			<header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-40 px-4 flex items-center justify-between shadow-sm">
				<div className="flex items-center gap-2">
					<div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
					<span className="font-display font-bold text-slate-900">EDUDOTE</span>
				</div>
				<button 
					onClick={() => setIsMobileMenuOpen(true)}
					className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
				>
					<Menu size={24} />
				</button>
			</header>

			{/* Mobile Sidebar Overlay */}
			<div className={`lg:hidden fixed inset-0 z-50 transition-all duration-300 ${isMobileMenuOpen ? 'visible' : 'invisible pointer-events-none'}`}>
				<div 
					className={`absolute inset-0 bg-slate-900/50 transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
					onClick={() => setIsMobileMenuOpen(false)}
				></div>
				<div className={`absolute inset-y-0 left-0 w-72 bg-white transition-transform duration-300 ease-in-out shadow-2xl ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
					<div className="p-4 border-b border-slate-100 flex items-center justify-between">
						<div className="flex items-center gap-2">
							<div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
							<span className="font-display font-bold text-slate-900">EDUDOTE</span>
						</div>
						<button 
							onClick={() => setIsMobileMenuOpen(false)}
							className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
						>
							<X size={20} />
						</button>
					</div>
					<div className="py-4">
						<Sidebar />
					</div>
				</div>
			</div>

			{/* Main Content */}
			<main className="flex-1 min-w-0 flex flex-col pt-16 lg:pt-0">
				<div className="flex-1 overflow-auto bg-dot-pattern">
					<div className="max-w-[1600px] mx-auto p-2 sm:p-4 lg:p-6 xl:p-8">
						{children}
					</div>
				</div>
			</main>
		</div>
	);
};

export default DashboardLayout;
