import React from "react";
import SimpleLandingPage from "../LandingPage/SimpleLandingPage";
import AuthProvider from "./index";

const AuthApp: React.FC = () => {
	return (
		<AuthProvider>
			<SimpleLandingPage />
		</AuthProvider>
	);
};

export default AuthApp;
