import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, User, Sparkles, Plus, Maximize2, Minimize2, FileText, X } from 'lucide-react';

interface ChatInterfaceProps {
    initialPrompt?: string;
    autoStart?: boolean;
    context?: any;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ initialPrompt, autoStart, context }) => {
    const [messages, setMessages] = useState<{role: 'user' | 'assistant', content: string, time: string}[]>([
        { 
            role: 'assistant', 
            content: "Welcome to EDUDOTE Assistant. I can help you generate timetables, manage faculty loads, or answer questions about your institution's schedule. How can I assist you today?",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [attachments, setAttachments] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [messages, loading]);

    useEffect(() => {
        if (autoStart && initialPrompt) {
            handleSend(initialPrompt, true);
        }
    }, []);

    const handleSend = async (message: string, isSystemPrompt = false) => {
        if (!message.trim()) return;

        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        if (!isSystemPrompt) {
            setMessages(prev => [...prev, { role: 'user', content: message + (attachments.length > 0 ? `\n\n[Attached ${attachments.length} files]` : ''), time }]);
        } else {
             setMessages(prev => [...prev, { role: 'user', content: "Starting generation process...", time }]);
        }

        setInput('');
        setAttachments([]);
        setLoading(true);

        try {
            // Read file contents
            const fileData = await Promise.all(attachments.map(async (file) => {
                try {
                    const content = await file.text();
                    return { name: file.name, content };
                } catch (e) {
                    return { name: file.name, content: "Could not read file content." };
                }
            }));

            const token = localStorage.getItem("token");
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    settings: context?.settings,
                    constraints: context?.constraints,
                    prompt: message,
                    files: fileData
                })
            });

            const data = await response.json();
            const assistantTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            if (data.success) {
                setMessages(prev => [...prev, { 
                    role: 'assistant', 
                    content: data.message,
                    time: assistantTime 
                }]);
            } else {
                setMessages(prev => [...prev, { 
                    role: 'assistant', 
                    content: "I encountered a technical issue while processing that request. Could you please try rephrasing or check your configuration data?",
                    time: assistantTime 
                }]);
            }

        } catch (error) {
            setMessages(prev => [...prev, { 
                role: 'assistant', 
                content: "I'm having trouble reaching the processing engine. Please ensure your internet connection is stable.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const newFiles = Array.from(e.dataTransfer.files);
            setAttachments(prev => {
                const combined = [...prev, ...newFiles];
                if (combined.length > 3) alert("Maximum 3 files allowed.");
                return combined.slice(0, 3);
            });
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files);
            setAttachments(prev => {
                const combined = [...prev, ...newFiles];
                if (combined.length > 3) alert("Maximum 3 files allowed.");
                return combined.slice(0, 3);
            });
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div 
            className={`flex flex-col bg-white overflow-hidden border border-slate-200 shadow-2xl shadow-slate-200/50 transition-all duration-300 ${
                isFullscreen 
                ? 'fixed inset-4 z-50 rounded-[2rem]' 
                : 'h-[700px] rounded-[2.5rem]'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {isDragging && (
                <div className="absolute inset-0 z-50 bg-indigo-50/90 flex items-center justify-center border-4 border-dashed border-indigo-400 rounded-inherit backdrop-blur-sm">
                    <div className="text-center">
                        <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600 shadow-xl shadow-indigo-200/50">
                            <Plus size={40} />
                        </div>
                        <h3 className="text-2xl font-bold text-indigo-900">Drop files to attach</h3>
                        <p className="text-indigo-600 mt-2 font-medium">Any format supported by Sangam AI</p>
                    </div>
                </div>
            )}
            
            {/* Chat Header */}
            <div className="px-8 py-6 bg-white border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100 relative">
                        <Bot size={24} />
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div>
                        <h3 className="font-display font-bold text-slate-900 text-lg">Sangam</h3>
                        <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                            <Sparkles size={10} /> Active Now
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setIsFullscreen(!isFullscreen)} 
                        className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
                    >
                        {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                    </button>
                </div>
            </div>

            {/* Chat Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30">
                {messages.map((m, i) => (
                    <div key={i} className={`flex items-start gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                            m.role === 'user' 
                            ? 'bg-slate-900 text-white' 
                            : 'bg-white border border-slate-100 text-indigo-600'
                        }`}>
                            {m.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                        </div>
                        <div className={`flex flex-col gap-1.5 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`p-5 rounded-3xl max-w-[450px] text-sm leading-relaxed shadow-sm transition-all hover:shadow-md ${
                                m.role === 'user'
                                ? 'bg-slate-900 text-white rounded-tr-none'
                                : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                            }`}>
                                {m.content}
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">{m.time}</span>
                        </div>
                    </div>
                ))}
                
                {loading && (
                    <div className="flex items-start gap-4 animate-pulse">
                        <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 text-indigo-600 flex items-center justify-center shadow-sm">
                            <Bot size={18} />
                        </div>
                        <div className="bg-white p-5 rounded-3xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-3">
                             <div className="flex gap-1">
                                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                             </div>
                             <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Generating Output</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Chat Input Area */}
            <div className="p-8 bg-white border-t border-slate-100 flex flex-col gap-4">
                {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {attachments.map((file, i) => (
                            <div key={i} className="flex items-center gap-2 bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg animate-fade-in shadow-sm">
                                <FileText size={14} className="text-indigo-500" />
                                <span className="text-xs font-semibold text-slate-700 truncate max-w-[150px]">{file.name}</span>
                                <button type="button" onClick={() => removeAttachment(i)} className="text-slate-400 hover:text-red-500 transition-colors ml-1">
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                    className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-2 rounded-[2rem] focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10 focus-within:border-indigo-500 transition-all"
                >
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileSelect} 
                        className="hidden" 
                        multiple 
                    />
                    <button 
                        type="button" 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
                    >
                        <Plus size={20} />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask anything about the schedule..."
                        className="flex-1 bg-transparent border-none outline-none text-sm text-slate-900 placeholder:text-slate-400"
                    />
                    <div className="flex items-center gap-1 pr-1">
                        <button
                            type="submit"
                            disabled={(!input.trim() && attachments.length === 0) || loading}
                            className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-100"
                        >
                            <Send size={18} strokeWidth={2.5} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;
