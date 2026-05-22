import React, { createContext, useContext, useEffect, useState } from "react";

interface User {
	id: string;
	email: string;
	role: string;
	name?: string;
	department?: string;
}

interface AuthContextType {
	user: User | null;
	login: (email: string, password: string) => Promise<boolean>;
	register: (email: string, password: string, role?: string, name?: string, department?: string) => Promise<boolean>;
	logout: () => void;
	loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};

interface AuthProviderProps {
	children: React.ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const savedUser = localStorage.getItem("user");
		if (savedUser) {
			try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                localStorage.removeItem("user");
            }
		}
		setLoading(false);
	}, []);

	const login = async (email: string, password: string): Promise<boolean> => {
		try {
			const response = await fetch(`/api/auth/login`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password }),
			});

			if (response.ok) {
				const data = await response.json();
				setUser(data.user);
				localStorage.setItem("user", JSON.stringify(data.user));
				localStorage.setItem("token", data.token);
				return true;
			}
			return false;
		} catch (error) {
			console.error("Login error:", error);
			return false;
		}
	};

	const register = async (
		email: string,
		password: string,
		role: string = "faculty",
		name: string = "",
		department: string = "",
	): Promise<boolean> => {
		try {
			const response = await fetch(`/api/auth/register`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password, role, name, department }),
			});

			return response.ok;
		} catch (error) {
			console.error("Registration error:", error);
			return false;
		}
	};

	const logout = () => {
		setUser(null);
		localStorage.removeItem("user");
		localStorage.removeItem("token");
	};

	const value: AuthContextType = {
		user,
		login,
		register,
		logout,
		loading,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
