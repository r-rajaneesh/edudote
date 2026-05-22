import React, { useState } from "react";
import { useAuth } from "../Auth";
import Dashboard from "../Dashboard/Dashboard";
import LoginModal from "./LoginModal";

const SimpleLandingPage: React.FC = () => {
	const { user } = useAuth();
	const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

	// If user is logged in, show dashboard
	if (user) {
		return <Dashboard />;
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
			{/* Hero Section */}
			<section className="relative overflow-hidden">
				<div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
				<div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
					<div className="text-center">
						<div className="mb-8">
							<h1 className="text-6xl font-bold text-gray-900 mb-4">
								<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
									Edudote
								</span>
							</h1>
							<p className="text-2xl text-gray-600 font-light">Smart Classroom Timetable Management System</p>
						</div>

						<p className="text-xl text-gray-700 max-w-3xl mx-auto mb-12 leading-relaxed">
							Revolutionize your educational institution's scheduling with AI-powered timetable generation, intelligent
							faculty management, and seamless academic coordination.
						</p>

						<div className="flex flex-col sm:flex-row gap-4 justify-center">
							<button
								onClick={() => setIsLoginModalOpen(true)}
								className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg">
								Get Started
							</button>
							<button
								onClick={() => {
									// Scroll to features section
									document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
								}}
								className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:border-gray-400 hover:bg-gray-50 transition-all duration-300">
								Learn More
							</button>
						</div>
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section
				id="features"
				className="py-20 bg-white">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center mb-16">
						<h2 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h2>
						<p className="text-xl text-gray-600 max-w-2xl mx-auto">
							Everything you need to manage your institution's timetable efficiently
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
						{/* Feature 1 */}
						<div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl hover:shadow-lg transition-all duration-300">
							<div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
								<svg
									className="w-8 h-8 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
									/>
								</svg>
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-4">AI-Powered Generation</h3>
							<p className="text-gray-600">
								Generate optimal timetables using advanced AI algorithms with Ollama and Gemini integration.
							</p>
						</div>

						{/* Feature 2 */}
						<div className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-2xl hover:shadow-lg transition-all duration-300">
							<div className="w-16 h-16 bg-green-600 rounded-xl flex items-center justify-center mb-6">
								<svg
									className="w-8 h-8 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
									/>
								</svg>
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-4">Smart Faculty Management</h3>
							<p className="text-gray-600">
								Intelligent faculty scheduling with availability tracking and automatic conflict resolution.
							</p>
						</div>

						{/* Feature 3 */}
						<div className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-2xl hover:shadow-lg transition-all duration-300">
							<div className="w-16 h-16 bg-purple-600 rounded-xl flex items-center justify-center mb-6">
								<svg
									className="w-8 h-8 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24">
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
									/>
								</svg>
							</div>
							<h3 className="text-xl font-semibold text-gray-900 mb-4">Advanced Constraints</h3>
							<p className="text-gray-600">
								Sophisticated constraint handling for faculty hours, lab scheduling, and academic requirements.
							</p>
						</div>
					</div>
				</div>
			</section>

			{/* Footer */}
			<footer className="bg-gray-900 text-white py-12">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center">
						<h3 className="text-2xl font-bold mb-4">
							<span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
								Edudote
							</span>
						</h3>
						<p className="text-gray-400">Smart classroom timetable management for modern educational institutions.</p>
					</div>
					<div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
						<p>&copy; 2024 Edudote. All rights reserved.</p>
					</div>
				</div>
			</footer>

			{/* Login Modal */}
			<LoginModal
				isOpen={isLoginModalOpen}
				onClose={() => setIsLoginModalOpen(false)}
			/>
		</div>
	);
};

export default SimpleLandingPage;
