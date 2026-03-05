/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

// 🔹 Role Mapping
const mapRole = (role) => {
    if (role === "ROLE_DOCTOR") return "doctor";
    if (role === "ROLE_PATIENT") return "patient";
    if (role === "ROLE_ADMIN") return "admin";
    return "unknown";
};

// 🔹 Full Page Loader
const FullPageLoader = () => (
    <div
        style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            fontSize: "18px",
            fontWeight: "500",
        }}
    >
        Loading Application...
    </div>
);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 🔹 Verify Session on Refresh
    useEffect(() => {
        const verifySession = async () => {
            const storedUser = localStorage.getItem("medvault_user");

            if (!storedUser) {
                setLoading(false);
                return;
            }

            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser); // optimistic UI

                const response = await api.get("/auth/me");

                if (response.data.success) {
                    const backendUser = response.data.data;

                    const userObj = {
                        id: backendUser.id,
                        name: backendUser.name,
                        role: mapRole(backendUser.role),
                        email: backendUser.email,
                        avatar:
                            backendUser.avatar ||
                            "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=200&h=200",
                        token: parsedUser.token,
                    };

                    setUser(userObj);
                    localStorage.setItem("medvault_user", JSON.stringify(userObj));
                }
            } catch (error) {
                console.error("Session verification failed:", error);
                localStorage.removeItem("medvault_user");
                setUser(null);
            }

            setLoading(false);
        };

        verifySession();
    }, []);

    // 🔹 Login
    const login = async (email, password, expectedRole) => {
        try {
            const response = await api.post("/auth/login", { email, password });

            if (response.data.success) {
                const userData = response.data.data;

                const userObj = {
                    id: userData.id,
                    name: userData.name,
                    role: mapRole(userData.role),
                    email: userData.email,
                    avatar:
                        userData.avatar ||
                        "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=200&h=200",
                    token: userData.token,
                };

                // Optional role check
                if (
                    expectedRole &&
                    expectedRole !== "admin" &&
                    userObj.role !== expectedRole
                ) {
                    return {
                        success: false,
                        message: `Access denied. Please use the ${userObj.role} login portal.`,
                    };
                }

                setUser(userObj);
                localStorage.setItem("medvault_user", JSON.stringify(userObj));

                return { success: true };
            }
        } catch (error) {
            console.error("Login failed:", error);
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Invalid credentials or server error. Please try again.",
            };
        }
    };

    // 🔹 Register
    const register = async (name, email, password, role, otp) => {
        try {
            const roleStr = role === "doctor" ? "ROLE_DOCTOR" : "ROLE_PATIENT";

            const response = await api.post("/auth/register", {
                name,
                email,
                password,
                role: roleStr,
                otp,
            });

            if (response.data.success) {
                const userData = response.data.data;

                const userObj = {
                    id: userData.id,
                    name: userData.name,
                    role: mapRole(userData.role),
                    email: userData.email,
                    avatar:
                        userData.avatar ||
                        "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=200&h=200",
                    token: userData.token,
                };

                setUser(userObj);
                localStorage.setItem("medvault_user", JSON.stringify(userObj));

                return { success: true };
            }
        } catch (error) {
            console.error("Registration failed:", error);
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Registration failed. Email might already be in use.",
            };
        }
    };

    // 🔹 Logout
    const logout = async () => {
        try {
            await api.post("/auth/logout"); // optional if backend supports
        } catch (e) {
            console.warn("Logout API failed, clearing local session.");
        }

        setUser(null);
        localStorage.removeItem("medvault_user");
        window.location.href = "/login";
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {loading ? <FullPageLoader /> : children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);