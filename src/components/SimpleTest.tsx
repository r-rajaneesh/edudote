import React from "react";

const SimpleTest: React.FC = () => {
	return (
		<div
			style={{
				padding: "2rem",
				textAlign: "center",
				background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
				minHeight: "100vh",
				color: "white",
				fontFamily: "system-ui, sans-serif",
			}}>
			<h1 style={{ fontSize: "3rem", marginBottom: "1rem" }}>Edudote</h1>
			<p style={{ fontSize: "1.2rem", marginBottom: "2rem" }}>Smart Classroom Timetable Management System</p>
			<p style={{ fontSize: "1rem", opacity: 0.9 }}>
				This is a simple React component test. If you can see this, React is working!
			</p>
		</div>
	);
};

export default SimpleTest;
