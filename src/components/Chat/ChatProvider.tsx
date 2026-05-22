import React, { createContext, ReactNode, useContext, useState } from "react";

interface User {
	id: number;
	name: string;
	email: string;
	role: string;
}

interface ChatContextType {
	isChatOpen: boolean;
	toggleChat: () => void;
	user: User | null;
	setUser: (user: User | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = () => {
	const context = useContext(ChatContext);
	if (context === undefined) {
		throw new Error("useChat must be used within a ChatProvider");
	}
	return context;
};

interface ChatProviderProps {
	children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
	const [isChatOpen, setIsChatOpen] = useState(false);
	const [user, setUser] = useState<User | null>(null);

	const toggleChat = () => {
		setIsChatOpen((prev) => !prev);
	};

	return (
		<ChatContext.Provider
			value={{
				isChatOpen,
				toggleChat,
				user,
				setUser,
			}}>
			{children}
		</ChatContext.Provider>
	);
};
