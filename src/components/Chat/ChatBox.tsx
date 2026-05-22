import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

interface ChatMessage {
	id: number;
	user_id: number;
	username: string;
	message: string;
	created_at: string;
	room?: string;
}

interface ChatBoxProps {
	isOpen: boolean;
	onToggle: () => void;
	user: {
		id: number;
		name: string;
		email: string;
		role: string;
	};
}

const ChatBox: React.FC<ChatBoxProps> = ({ isOpen, onToggle, user }) => {
	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [newMessage, setNewMessage] = useState("");
	const [socket, setSocket] = useState<Socket | null>(null);
	const [isConnected, setIsConnected] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const API_BASE_URL = "";

	useEffect(() => {
		if (isOpen && user) {
			// Initialize socket connection
			const newSocket = io(API_BASE_URL, {
				auth: {
					token: localStorage.getItem("token"),
				},
			});

			newSocket.on("connect", () => {
				console.log("Connected to chat server");
				setIsConnected(true);

				// Join the general room
				newSocket.emit("join_room", {
					room: "general",
					user: user,
				});
			});

			newSocket.on("disconnect", () => {
				console.log("Disconnected from chat server");
				setIsConnected(false);
			});

			newSocket.on("recent_messages", (recentMessages: ChatMessage[]) => {
				setMessages(recentMessages);
			});

			newSocket.on("new_message", (message: ChatMessage) => {
				setMessages((prev) => [...prev, message]);
			});

			newSocket.on("error", (error: any) => {
				console.error("Socket error:", error);
			});

			setSocket(newSocket);

			// Load recent messages
			loadRecentMessages();

			return () => {
				newSocket.disconnect();
			};
		}
	}, [isOpen, user]);

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	const loadRecentMessages = async () => {
		try {
			const token = localStorage.getItem("token");
			const response = await fetch(`${API_BASE_URL}/api/chat/messages?room=general&limit=50`, {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (response.ok) {
				const data = await response.json();
				setMessages(data.messages.reverse()); // Reverse to show oldest first
			}
		} catch (error) {
			console.error("Error loading messages:", error);
		}
	};

	const sendMessage = async () => {
		if (!newMessage.trim() || !socket) return;

		try {
			const token = localStorage.getItem("token");

			// Send via API first
			const response = await fetch(`${API_BASE_URL}/api/chat/send`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					message: newMessage,
					room: "general",
				}),
			});

			if (response.ok) {
				// Also emit via socket for real-time updates
				socket.emit("send_message", {
					message: newMessage,
					room: "general",
					user: user,
				});

				setNewMessage("");
			} else {
				console.error("Failed to send message");
			}
		} catch (error) {
			console.error("Error sending message:", error);
		}
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			sendMessage();
		}
	};

	const formatTime = (timestamp: string) => {
		const date = new Date(timestamp);
		return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
	};

	if (!isOpen) {
		return (
			<button
				onClick={onToggle}
				className="fixed left-4 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
				title="Open Chat">
				<svg
					className="w-6 h-6"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
					/>
				</svg>
			</button>
		);
	}

	return (
		<div className="fixed left-0 top-0 h-full w-80 bg-white shadow-xl border-r border-gray-200 z-50 flex flex-col">
			{/* Chat Header */}
			<div className="bg-blue-600 text-white p-4 flex items-center justify-between">
				<div>
					<h3 className="font-semibold">Chat</h3>
					<p className="text-sm opacity-90">{isConnected ? "Connected" : "Connecting..."}</p>
				</div>
				<button
					onClick={onToggle}
					className="text-white hover:text-gray-200 transition-colors">
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24">
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</button>
			</div>

			{/* Messages */}
			<div className="flex-1 overflow-y-auto p-4 space-y-3">
				{messages.length === 0 ?
					<div className="text-center text-gray-500 py-8">
						<svg
							className="w-12 h-12 mx-auto mb-4 text-gray-300"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
							/>
						</svg>
						<p>No messages yet. Start the conversation!</p>
					</div>
				:	messages.map((message) => (
						<div
							key={message.id}
							className={`flex ${message.user_id === user.id ? "justify-end" : "justify-start"}`}>
							<div
								className={`max-w-xs px-3 py-2 rounded-lg ${
									message.user_id === user.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
								}`}>
								{message.user_id !== user.id && <p className="text-xs font-semibold mb-1">{message.username}</p>}
								<p className="text-sm">{message.message}</p>
								<p className={`text-xs mt-1 ${message.user_id === user.id ? "text-blue-100" : "text-gray-500"}`}>
									{formatTime(message.created_at)}
								</p>
							</div>
						</div>
					))
				}
				<div ref={messagesEndRef} />
			</div>

			{/* Message Input */}
			<div className="border-t border-gray-200 p-4">
				<div className="flex space-x-2">
					<input
						type="text"
						value={newMessage}
						onChange={(e) => setNewMessage(e.target.value)}
						onKeyPress={handleKeyPress}
						placeholder="Type a message..."
						className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						disabled={!isConnected}
					/>
					<button
						onClick={sendMessage}
						disabled={!newMessage.trim() || !isConnected}
						className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
						<svg
							className="w-4 h-4"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24">
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
							/>
						</svg>
					</button>
				</div>
			</div>
		</div>
	);
};

export default ChatBox;
