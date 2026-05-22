import React, { useState } from "react";
import { useAuth } from "./index";
import { Mail, Lock, User, Briefcase, Building, ChevronRight, Activity } from 'lucide-react';

const LoginForm: React.FC = () => {
	const [isLogin, setIsLogin] = useState(true);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [name, setName] = useState("");
	const [department, setDepartment] = useState("");
	const [role, setRole] = useState("faculty");
	const [message, setMessage] = useState("");
	const [loading, setLoading] = useState(false);

	const { login, register, user } = useAuth();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setMessage("");

		try {
			let success = false;
			if (isLogin) {
				success = await login(email, password);
				if (!success) {
					setMessage("Invalid email or password.");
				}
			} else {
				success = await register(email, password, role, name, department);
				if (success) {
					setMessage("Registration successful! You can now login.");
					setIsLogin(true);
				} else {
					setMessage("Registration failed. Email might already exist.");
				}
			}
		} catch (error) {
			setMessage("An error occurred. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="w-full max-w-md mx-auto">
			<div className="text-center mb-8">
				<h2 className="text-3xl font-bold text-slate-900 font-display mb-2">{isLogin ? "Welcome Back" : "Create Account"}</h2>
				<p className="text-slate-500 text-sm">{isLogin ? "Enter your credentials to access your dashboard" : "Join our institutional network today"}</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4">
				<div className="space-y-1.5">
					<label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
					<div className="relative">
						<Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
							placeholder="admin@institution.edu"
							className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm"
						/>
					</div>
				</div>

				<div className="space-y-1.5">
					<label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
					<div className="relative">
						<Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
						<input
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							placeholder="••••••••"
							className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm"
						/>
					</div>
				</div>

				{!isLogin && (
					<div className="animate-fade-in space-y-4">
						<div className="space-y-1.5">
							<label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
							<div className="relative">
								<User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
								<input
									type="text"
									value={name}
									onChange={(e) => setName(e.target.value)}
									required
									placeholder="Dr. Jane Smith"
									className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm"
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-1.5">
								<label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Role</label>
								<div className="relative">
									<Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
									<select
										value={role}
										onChange={(e) => setRole(e.target.value)}
										className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none appearance-none transition-all text-sm"
									>
										<option value="faculty">Faculty</option>
										<option value="tutor">Tutor</option>
										<option value="ac">Coordinator</option>
										<option value="hod">HOD</option>
										<option value="admin">Admin</option>
									</select>
								</div>
							</div>

							<div className="space-y-1.5">
								<label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Dept.</label>
								<div className="relative">
									<Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
									<input
										type="text"
										value={department}
										onChange={(e) => setDepartment(e.target.value)}
										required
										placeholder="CS / IT"
										className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm"
									/>
								</div>
							</div>
						</div>
					</div>
				)}

				{message && (
					<div className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 border ${
						message.includes("successful") 
						? "bg-emerald-50 border-emerald-100 text-emerald-700" 
						: "bg-red-50 border-red-100 text-red-700"
					}`}>
						<Activity size={14} />
						{message}
					</div>
				)}

				<button
					type="submit"
					disabled={loading}
					className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-4"
				>
					{loading ? "Processing..." : isLogin ? "Sign In" : "Create Account"}
					{!loading && <ChevronRight size={18} />}
				</button>
			</form>

			<div className="mt-8 pt-6 border-t border-slate-100 text-center">
				<p className="text-sm text-slate-500">
					{isLogin ? "New to EDUDOTE?" : "Already have an account?"}
					<button
						type="button"
						onClick={() => {
							setIsLogin(!isLogin);
							setMessage("");
						}}
						className="ml-2 font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
					>
						{isLogin ? "Create Account" : "Sign In"}
					</button>
				</p>
			</div>
		</div>
	);
};

export default LoginForm;
