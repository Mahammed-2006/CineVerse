import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const LARGE_CODE_TEXT = "C O D E   M E N T O R   A I";

const FloatingCode = ({ text, delay, size, opacity }) => {
	return (
		<span
			style={{
				position: "fixed",
				top: Math.random() * 100,
				left: Math.random() * 100,
				fontSize: size || "14px",
				color: `rgba(139, 92, 246, ${opacity})`,
				fontFamily: "monospace",
				pointerEvents: "none",
				opacity: opacity,
				animation: `floatText ${Math.random() * 10 + 8}s linear infinite ${delay}s`,
			}}>
			{text}
		</span>
	);
};

const FloatingCodeBurst = ({ delay, size, opacity }) => {
	return (
		<span
			style={{
				position: "fixed",
				top: Math.random() * 100,
				left: Math.random() * 100,
				fontSize: size || "12px",
				color: `rgba(168, 85, 247, ${opacity})`,
				fontFamily: "monospace",
				pointerEvents: "none",
				opacity: opacity,
				animation: `floatText ${Math.random() * 12 + 10}s linear infinite ${delay}s`,
			}}>
			{LARGE_CODE_TEXT}
		</span>
	);
};

const FloatingCodeSmall = ({ delay, size, opacity }) => {
	return (
		<span
			style={{
				position: "fixed",
				bottom: Math.random() * 100,
				right: Math.random() * 100,
				fontSize: size || "10px",
				color: `rgba(167, 139, 250, ${opacity})`,
				fontFamily: "monospace",
				pointerEvents: "none",
				opacity: opacity,
				animation: `floatText ${Math.random() * 15 + 12}s linear infinite ${delay}s`,
			}}>
			{LARGE_CODE_TEXT}
		</span>
	);
};

const Login = () => {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const [trying, setTrying] = useState(false);
	const [passwordVisible, setPasswordVisible] = useState(false);
	const [inputFocus, setInputFocus] = useState({
		email: false,
		password: false,
	});
	const { login } = useAuth();
	const navigate = useNavigate();

	useEffect(() => {
		return () => {
			setEmail("");
			setPassword("");
			setError("");
			setSuccess("");
			setTrying(false);
			setPasswordVisible(false);
		};
	}, []);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSuccess("");
		setTrying(true);

		try {
			await login(email, password);
			navigate("/dashboard");
		} catch (err) {
			const errorDetail = err.response?.data?.detail;
			if (Array.isArray(errorDetail)) {
				setError(errorDetail.map((e) => e.msg).join(", "));
			} else if (errorDetail) {
				setError(errorDetail);
			} else {
				setError("Login failed. Please check your credentials.");
			}
		} finally {
			setTrying(false);
		}
	};

	const handleEmailChange = (e) => {
		setEmail(e.target.value);
		setInputFocus((prev) => ({ ...prev, email: true }));
	};

	const handlePasswordChange = (e) => {
		setPassword(e.target.value);
		setInputFocus((prev) => ({ ...prev, password: true }));
	};

	const handlePasswordToggle = () => {
		setPasswordVisible((prev) => !prev);
	};

	const emailStyle = {
		borderColor: inputFocus.email ? "#8b5cf6" : "rgba(255,255,255,0.2)",
		boxShadow: inputFocus.email
			? "0 0 0 3px rgba(139,92,246,0.3)"
			: "none",
	};

	const passwordStyle = {
		borderColor: inputFocus.password
			? "#8b5cf6"
			: "rgba(255,255,255,0.2)",
		boxShadow: inputFocus.password
			? "0 0 0 3px rgba(139,92,246,0.3)"
			: "none",
	};

	const inputErrorStyle = {
		borderColor: "#ef4444",
		boxShadow: "0 0 0 3px rgba(239,68,68,0.3)",
	};

	return (
		<div
			style={{
				minHeight: "100vh",
				background:
					"linear-gradient(135deg, #0f0a1e 0%, #1a0a2e 50%, #0f0a1e 100%)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				position: "relative",
				overflow: "hidden",
			}}>
			{/* Animated background particles */}
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					pointerEvents: "none",
				}}>
				<div
					style={{
						position: "absolute",
						top: "15%",
						left: "10%",
						width: "200px",
						height: "200px",
						background:
							"radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)",
						borderRadius: "50%",
						animation: "pulse 8s ease-in-out infinite",
					}}
				/>
				<div
					style={{
						position: "absolute",
						top: "50%",
						right: "15%",
						width: "250px",
						height: "250px",
						background:
							"radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)",
						borderRadius: "50%",
						animation: "pulse 10s ease-in-out infinite 2s",
					}}
				/>
				<div
					style={{
						position: "absolute",
						bottom: "20%",
						left: "5%",
						width: "180px",
						height: "180px",
						background:
							"radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)",
						borderRadius: "50%",
						animation: "pulse 12s ease-in-out infinite 4s",
					}}
				/>
				<div
					style={{
						position: "absolute",
						top: "30%",
						left: "60%",
						width: "150px",
						height: "150px",
						background:
							"radial-gradient(circle, rgba(167,139,250,0.06) 0%, transparent 70%)",
						borderRadius: "50%",
						animation: "pulse 9s ease-in-out infinite 1s",
					}}
				/>
			</div>

			{/* Keyframes for particle animations */}
			<style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.4; }
        }
        @keyframes floatText {
          0% { transform: translate(0, 0); }
          25% { transform: translate(10px, -30px); }
          50% { transform: translate(-10px, -60px); }
          75% { transform: translate(-15px, -10px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes borderGlow {
          0%, 100% { border-color: rgba(139,92,246,0.2); }
          50% { border-color: rgba(139,92,246,0.6); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseRing {
          0% { box-shadow: 0 0 0 0 rgba(139,92,246,0.3); }
          70% { box-shadow: 0 0 0 12px rgba(139,92,246,0); }
          100% { box-shadow: 0 0 0 0 rgba(139,92,246,0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>

			{/* Main Card Container */}
			<div
				style={{
					position: "relative",
					zIndex: 10,
					width: "100%",
					maxWidth: "420px",
					padding: "40px",
				}}>
				{/* Animated Logo / Header */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						marginBottom: "32px",
						animation: "fadeInUp 0.8s ease-out",
					}}>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "12px",
							padding: "10px 20px",
							background: "rgba(255,255,255,0.03)",
							border: "1px solid rgba(139,92,246,0.2)",
							borderRadius: "12px",
							backdropFilter: "blur(10px)",
						}}>
						<span
							style={{
								width: "8px",
								height: "8px",
								background: "#8b5cf6",
								borderRadius: "50%",
								animation: "pulseRing 2s infinite",
							}}
						/>
						<h1
							style={{
								fontSize: "24px",
								fontWeight: "700",
								color: "#c4b5fd",
								fontFamily: "monospace",
								letterSpacing: "-0.02em",
							}}>
							{LARGE_CODE_TEXT}
						</h1>
					</div>
				</div>

				{/* Card */}
				<div
					style={{
						background: "rgba(20, 15, 40, 0.7)",
						border: "1px solid rgba(139, 92, 246, 0.15)",
						borderRadius: "16px",
						padding: "36px",
						backdropFilter: "blur(20px)",
						boxShadow:
							"0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(139, 92, 246, 0.05)",
						animation: "fadeInUp 0.6s ease-out",
						position: "relative",
					}}>
					{/* Subtle border gradient */}
					<div
						style={{
							position: "absolute",
							top: 0,
							left: 0,
							right: 0,
							height: "1px",
							background:
								"linear-gradient(90deg, transparent, rgba(139,92,246,0.6), transparent)",
						}}
					/>

					{/* Logo Icon */}
					<div
						style={{
							textAlign: "center",
							marginBottom: "24px",
						}}>
						<div
							style={{
								width: "48px",
								height: "48px",
								margin: "0 auto 12px",
								background:
									"linear-gradient(135deg, #8b5cf6, #7c3aed)",
								borderRadius: "12px",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								boxShadow:
									"0 0 20px rgba(139, 92, 246, 0.3)",
							}}>
							<span
								style={{
									fontSize: "20px",
									color: "#ffffff",
									fontWeight: "bold",
									fontFamily: "monospace",
									letterSpacing: "-0.02em",
								}}>
								A
							</span>
						</div>
						<h2
							style={{
								fontSize: "1.5rem",
								fontWeight: "700",
								color: "#e9d5ff",
								margin: 0,
								fontFamily: "monospace",
							}}>
							CodeMentor AI
						</h2>
						<p
							style={{
								fontSize: "0.875rem",
								color: "rgba(196, 181, 253, 0.6)",
								marginTop: "4px",
							}}>
							Sign in to your account
						</p>
					</div>

					{/* Error message */}
					{error && (
						<div
							style={{
								background: "rgba(239, 68, 68, 0.1)",
								border: "1px solid rgba(239, 68, 68, 0.25)",
								borderRadius: "8px",
								padding: "12px 16px",
								marginBottom: "16px",
								animation: "slideIn 0.3s ease-out",
								display: "flex",
								alignItems: "center",
								gap: "8px",
							}}>
							<span
								style={{
									fontSize: "14px",
									color: "#fca5a5",
									fontWeight: 500,
								}}>
								⚠
							</span>
							<span
								style={{
									fontSize: "13px",
									color: "#fca5a5",
								}}>
								{error}
							</span>
						</div>
					)}

					{/* Success message */}
					{success && (
						<div
							style={{
								background: "rgba(34, 197, 94, 0.1)",
								border: "1px solid rgba(34, 197, 94, 0.25)",
								borderRadius: "8px",
								padding: "12px 16px",
								marginBottom: "16px",
								animation: "slideIn 0.3s ease-out",
								display: "flex",
								alignItems: "center",
								gap: "8px",
							}}>
							<span
								style={{
									fontSize: "14px",
									color: "#86efac",
									fontWeight: 500,
								}}>
								✓
							</span>
							<span
								style={{
									fontSize: "13px",
									color: "#86efac",
								}}>
								{success}
							</span>
						</div>
					)}

					{/* Form */}
					<form onSubmit={handleSubmit} noValidate>
						{/* Email Input */}
						<div style={{ marginBottom: "20px" }}>
							<label
								style={{
									display: "block",
									fontSize: "0.8125rem",
									fontWeight: 600,
									color: "rgba(196, 181, 253, 0.8)",
									marginBottom: "8px",
									letterSpacing: "0.02em",
								}}>
								Email Address
							</label>
							<input
								type="email"
								value={email}
								onChange={handleEmailChange}
								onFocus={() =>
									setInputFocus((prev) => ({
										...prev,
										email: true,
									}))
								}
								onBlur={() =>
									setInputFocus((prev) => ({
										...prev,
										email: false,
									}))
								}
								placeholder="you@example.com"
								required
								style={{
									width: "100%",
									padding: "12px 16px",
									background:
										"rgba(255, 255, 255, 0.04)",
									border: `1px solid ${emailStyle.borderColor}`,
									borderRadius: "10px",
									color: "#e9d5ff",
									fontSize: "0.9375rem",
									outline: "none",
									transition: "all 0.2s ease",
									boxShadow: emailStyle.boxShadow,
								}}
							/>
							{email &&
								!inputFocus.email &&
								email.length < 5 && (
									<p
										style={{
											fontSize: "10px",
											color: "rgba(239, 68, 68, 0.7)",
											marginTop: "4px",
										}}>
										Please enter a valid email
									</p>
								)}
						</div>

						{/* Password Input */}
						<div style={{ marginBottom: "24px" }}>
							<label
								style={{
									display: "block",
									fontSize: "0.8125rem",
									fontWeight: 600,
									color: "rgba(196, 181, 253, 0.8)",
									marginBottom: "8px",
									letterSpacing: "0.02em",
								}}>
								Password
							</label>
							<div style={{ position: "relative" }}>
								<input
									type={
										passwordVisible
											? "text"
											: "password"
									}
									value={password}
									onChange={handlePasswordChange}
									onFocus={() =>
										setInputFocus((prev) => ({
											...prev,
											password: true,
										}))
									}
									onBlur={() =>
										setInputFocus((prev) => ({
											...prev,
											password: false,
										}))
									}
									placeholder="••••••••"
									required
									style={{
										width: "100%",
										padding: "12px 16px 12px 16px",
										background:
											"rgba(255, 255, 255, 0.04)",
										border: `1px solid ${passwordStyle.borderColor}`,
										borderRadius: "10px",
										color: "#e9d5ff",
										fontSize: "0.9375rem",
										outline: "none",
										transition: "all 0.2s ease",
										boxShadow:
											passwordStyle.boxShadow,
										position: "relative",
										zIndex: 1,
									}}
								/>
								<button
									type="button"
									onClick={handlePasswordToggle}
									style={{
										position: "absolute",
										right: "14px",
										top: "50%",
										transform: "translateY(-50%)",
										background:
											"rgba(255, 255, 255, 0.06)",
										border: "none",
										borderRadius: "8px",
										padding: "8px 10px",
										cursor: "pointer",
										color: "rgba(196, 181, 253, 0.6)",
										fontSize: "14px",
										transition: "all 0.2s ease",
										zIndex: 2,
									}}
									onMouseEnter={(e) => {
										e.target.style.background =
											"rgba(255, 255, 255, 0.1)";
										e.target.style.color =
											"#c4b5fd";
									}}
									onMouseLeave={(e) => {
										e.target.style.background =
											"rgba(255, 255, 255, 0.06)";
										e.target.style.color =
											"rgba(196, 181, 253, 0.6)";
									}}>
									{passwordVisible ? "🙈" : "👁"}
								</button>
							</div>
							{password &&
								!inputFocus.password &&
								password.length < 6 && (
									<p
										style={{
											fontSize: "10px",
											color: "rgba(239, 68, 68, 0.7)",
											marginTop: "4px",
										}}>
										Password must be at least 6
										characters
									</p>
								)}
						</div>

						{/* Submit Button */}
						<button
							type="submit"
							disabled={trying}
							onClick={handleSubmit}
							style={{
								width: "100%",
								padding: "14px 24px",
								background:
									"linear-gradient(135deg, #8b5cf6, #7c3aed)",
								color: "#ffffff",
								border: "none",
								borderRadius: "10px",
								fontSize: "0.9375rem",
								fontWeight: 600,
								letterSpacing: "0.02em",
								cursor: trying ? "wait" : "pointer",
								position: "relative",
								overflow: "hidden",
								transition: "all 0.3s ease",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
							onMouseEnter={(e) => {
								if (!trying) {
									e.target.style.transform =
										"translateY(-2px)";
									e.target.style.boxShadow =
										"0 0 20px rgba(139, 92, 246, 0.5)";
								}
							}}
							onMouseLeave={(e) => {
								if (!trying) {
									e.target.style.transform =
										"translateY(0)";
									e.target.style.boxShadow = "none";
								}
							}}>
							{trying ? (
								<div
									style={{
										width: "20px",
										height: "20px",
										border: "3px solid rgba(139,92,246,0.3)",
										borderTopColor: "#8b5cf6",
										borderRadius: "50%",
										animation:
											"spin 0.8s linear infinite",
									}}
								/>
							) : (
								"Login"
							)}
						</button>

						{/* Footer */}
						<div
							style={{
								marginTop: "24px",
								textAlign: "center",
								animation: "fadeInUp 0.8s ease-out",
							}}>
							<p
								style={{
									fontSize: "0.8125rem",
									color: "rgba(196, 181, 253, 0.5)",
								}}>
								Don't have an account?{" "}
								<a
									href="/signup"
									style={{
										color: "#8b5cf6",
										textDecoration: "none",
										fontWeight: 600,
										transition: "color 0.2s ease",
										position: "relative",
									}}
									onMouseEnter={(e) => {
										e.target.style.color =
											"#a78bfa";
									}}
									onMouseLeave={(e) => {
										e.target.style.color =
											"#8b5cf6";
									}}>
									Sign up
								</a>
							</p>
						</div>

						{/* Decorative line */}
						<div
							style={{
								display: "flex",
								alignItems: "center",
								marginTop: "24px",
								gap: "8px",
							}}>
							<div
								style={{
									flex: 1,
									height: "1px",
									background:
										"linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.3), transparent)",
								}}
							/>
							<span
								style={{
									fontSize: "0.75rem",
									color: "rgba(196, 181, 253, 0.3)",
									letterSpacing: "0.1em",
									textTransform: "uppercase",
								}}>
								or
							</span>
							<div
								style={{
									flex: 1,
									height: "1px",
									background:
										"linear-gradient(90deg, rgba(139, 92, 246, 0.3), transparent)",
								}}
							/>
						</div>

						{/* Social login buttons */}
						<div
							style={{
								marginTop: "20px",
								display: "flex",
								gap: "12px",
								animation: "fadeInUp 0.8s ease-out",
							}}>
							<button
								type="button"
								style={{
									flex: 1,
									padding: "10px",
									background:
										"rgba(255, 255, 255, 0.04)",
									border: "1px solid rgba(255, 255, 255, 0.1)",
									borderRadius: "10px",
									cursor: "pointer",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									gap: "8px",
									transition: "all 0.2s ease",
									backdropFilter: "blur(10px)",
								}}
								onMouseEnter={(e) => {
									e.target.style.background =
										"rgba(255, 255, 255, 0.08)";
									e.target.style.borderColor =
										"rgba(255, 255, 255, 0.2)";
								}}
								onMouseLeave={(e) => {
									e.target.style.background =
										"rgba(255, 255, 255, 0.04)";
									e.target.style.borderColor =
										"rgba(255, 255, 255, 0.1)";
								}}>
								<span style={{ fontSize: "18px" }}>
									G
								</span>
								<span
									style={{
										fontSize: "0.75rem",
										color: "rgba(196, 181, 253, 0.6)",
										fontWeight: 500,
									}}>
									Google
								</span>
							</button>
							<button
								type="button"
								style={{
									flex: 1,
									padding: "10px",
									background:
										"rgba(255, 255, 255, 0.04)",
									border: "1px solid rgba(255, 255, 255, 0.1)",
									borderRadius: "10px",
									cursor: "pointer",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									gap: "8px",
									transition: "all 0.2s ease",
									backdropFilter: "blur(10px)",
								}}
								onMouseEnter={(e) => {
									e.target.style.background =
										"rgba(255, 255, 255, 0.08)";
									e.target.style.borderColor =
										"rgba(255, 255, 255, 0.2)";
								}}
								onMouseLeave={(e) => {
									e.target.style.background =
										"rgba(255, 255, 255, 0.04)";
									e.target.style.borderColor =
										"rgba(255, 255, 255, 0.1)";
								}}>
								<span style={{ fontSize: "18px" }}>
									G
								</span>
								<span
									style={{
										fontSize: "0.75rem",
										color: "rgba(196, 181, 253, 0.6)",
										fontWeight: 500,
									}}>
									GitHub
								</span>
							</button>
						</div>
					</form>
				</div>
			</div>

			{/* Floating code elements (background decoration) */}
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					pointerEvents: "none",
				}}>
				<FloatingCode delay={0} size="14px" opacity="0.03">
					{LARGE_CODE_TEXT}
				</FloatingCode>
				<FloatingCodeBurst delay={0} size="10px" opacity="0.04">
					{LARGE_CODE_TEXT}
				</FloatingCodeBurst>
				<FloatingCodeSmall delay={0} size="10px" opacity="0.03">
					{LARGE_CODE_TEXT}
				</FloatingCodeSmall>
				<FloatingCode delay={2} size="12px" opacity="0.02">
					{LARGE_CODE_TEXT}
				</FloatingCode>
				<FloatingCodeBurst delay={4} size="10px" opacity="0.03">
					{LARGE_CODE_TEXT}
				</FloatingCodeBurst>
				<FloatingCodeSmall delay={6} size="10px" opacity="0.02">
					{LARGE_CODE_TEXT}
				</FloatingCodeSmall>
				<FloatingCode delay={1} size="14px" opacity="0.025">
					{LARGE_CODE_TEXT}
				</FloatingCode>
				<FloatingCodeBurst delay={3} size="10px" opacity="0.03">
					{LARGE_CODE_TEXT}
				</FloatingCodeBurst>
			</div>
		</div>
	);
};

export default Login;
