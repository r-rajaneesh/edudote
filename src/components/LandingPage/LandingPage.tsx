import React, { useState } from "react";
import { useAuth } from "../Auth";
import Dashboard from "../Dashboard/Dashboard";
import LoginModal from "./LoginModal";
import {
  Sparkles,
  Calendar,
  Users,
  BookOpen,
  ChevronRight,
  Shield,
  Zap,
  Globe,
  MessageSquare,
  Activity,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  if (user) return null;

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 z-50 px-6 sm:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
            <Calendar size={20} strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-xl text-slate-900 tracking-tight">
            EDUDOTE
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Process
          </a>
          <button
            onClick={() => setIsLoginModalOpen(true)}
            className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
          >
            Sign In
          </button>
        </div>
        <button className="md:hidden p-2 text-slate-600">
          <Zap size={20} />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 overflow-hidden bg-dot-pattern">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-full mb-8">
            <Sparkles size={16} className="text-indigo-600" />
            <span className="text-xs font-bold text-indigo-700 uppercase tracking-widest">
              Next-Gen Timetable Management
            </span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold text-slate-900 mb-6 font-display tracking-tight leading-[1.1]">
            AI-Powered Scheduling for <br />
            <span className="text-indigo-600">Modern Institutions</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto mb-12 leading-relaxed">
            Eliminate scheduling conflicts and maximize resource utilization
            with our advanced AI engine. Designed for universities and schools
            worldwide.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-indigo-600 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2"
            >
              Get Started Now
              <ChevronRight size={20} />
            </button>
            <button className="bg-white border border-slate-200 text-slate-900 px-10 py-5 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all shadow-sm">
              Watch Demo
            </button>
          </div>

          <div className="mt-20 relative max-w-5xl mx-auto">
            <div className="card p-2 bg-slate-100">
              <div className="rounded-xl overflow-hidden shadow-2xl border border-slate-200 bg-white">
                <img
                  src="https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=1200"
                  alt="Dashboard Preview"
                  className="w-full opacity-90"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-12">
          <div className="text-center mb-20">
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-3">
              Core Capabilities
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 font-display">
              Engineered for Excellence
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                icon: Zap,
                title: "AI-Powered Generation",
                desc: "Generate complex timetables in seconds using Gemini 2.0 Flash and advanced constraint logic.",
                color: "text-indigo-600",
                bg: "bg-indigo-50",
              },
              {
                icon: Users,
                title: "Faculty Management",
                desc: "Track availability, rank-based hours, and research preferences with smart automated tracking.",
                color: "text-emerald-600",
                bg: "bg-emerald-50",
              },
              {
                icon: Shield,
                title: "Constraint Enforcement",
                desc: "Zero-conflict guarantee with strict enforcement of credit hours, room capacity, and breaks.",
                color: "text-amber-600",
                bg: "bg-amber-50",
              },
              {
                icon: Globe,
                title: "Multi-Department",
                desc: "Coordinate across multiple departments with centralized control and local flexibility.",
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                icon: MessageSquare,
                title: "Sangam AI Assistant",
                desc: "Natural language chat interface to modify schedules and ask complex institutional questions.",
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
              {
                icon: Activity,
                title: "Real-time Analytics",
                desc: "Monitor institutional health, faculty load distribution, and room utilization in real-time.",
                color: "text-rose-600",
                bg: "bg-rose-50",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group p-8 rounded-3xl border border-slate-100 hover:border-indigo-100 hover:bg-slate-50 transition-all duration-300"
              >
                <div
                  className={`w-14 h-14 ${feature.bg} ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}
                >
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-slate-900 overflow-hidden relative">
        <div className="absolute inset-0 opacity-10 bg-dot-pattern invert"></div>
        <div className="max-w-4xl mx-auto text-center px-6 relative z-10">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6 font-display">
            Ready to modernize <br /> your institution?
          </h2>
          <p className="text-lg text-slate-400 mb-10">
            Join EDUDOTE to experience the future of academic management!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-indigo-600 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-900/40"
            >
              Start Your Free Trial
            </button>
            <a
              href = "mailto:rajaneeshr2006@gmail.com?subject=Schedule%20a%20Call%20-%20EDUDOTE"
              className="bg-white/10 border border-white/20 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-white/20 transition-all backdrop-blur-sm"
            >
              Schedule a Call
            </a>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                          <Calendar size={20} strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-lg text-slate-900 tracking-tight">
              EDUDOTE
            </span>
          </div>
          <div className="flex gap-8 text-sm font-semibold text-slate-500">
            <a href="#" className="hover:text-indigo-600">
              Privacy
            </a>
            <a href="#" className="hover:text-indigo-600">
              Terms
            </a>
            <a href="#" className="hover:text-indigo-600">
              Contact
            </a>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            &copy; 2026 EDUDOTE. Built for the future.
          </p>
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

export default LandingPage;
