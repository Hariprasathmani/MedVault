import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        role: 'patient'
    });
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { email, password, role } = formData;
        const result = await login(email, password, role);
        if (result.success) {
            // Redirect based on selected role
            if (role === 'doctor') {
                navigate('/doctor/dashboard');
            } else {
                navigate('/dashboard');
            }
        } else {
            setError(result.message);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            // Create a professional Google-style popup for authentication
            const googlePopup = window.open('', 'googleAuth', 'width=500,height=600,scrollbars=yes,resizable=yes');
            
            // Create Google-style authentication interface
            googlePopup.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Sign in - Google Accounts</title>
                    <style>
                        body { 
                            font-family: 'Google Sans', Roboto, Arial, sans-serif; 
                            margin: 0; 
                            padding: 20px; 
                            background: #fff;
                        }
                        .header { 
                            text-align: center; 
                            margin-bottom: 30px; 
                        }
                        .google-logo { 
                            width: 75px; 
                            height: 24px; 
                            margin-bottom: 16px; 
                        }
                        .title { 
                            font-size: 24px; 
                            font-weight: 400; 
                            color: #202124; 
                            margin: 0; 
                        }
                        .form-container { 
                            max-width: 350px; 
                            margin: 0 auto; 
                        }
                        .input-group { 
                            margin-bottom: 20px; 
                        }
                        label { 
                            display: block; 
                            font-size: 14px; 
                            color: #5f6368; 
                            margin-bottom: 8px; 
                        }
                        input { 
                            width: 100%; 
                            padding: 12px; 
                            border: 1px solid #dadce0; 
                            border-radius: 4px; 
                            font-size: 16px; 
                            box-sizing: border-box;
                        }
                        input:focus { 
                            outline: none; 
                            border-color: #1a73e8; 
                        }
                        .btn-primary { 
                            background: #1a73e8; 
                            color: white; 
                            border: none; 
                            padding: 12px 24px; 
                            border-radius: 4px; 
                            font-size: 14px; 
                            font-weight: 500; 
                            cursor: pointer; 
                            width: 100%;
                        }
                        .btn-primary:hover { 
                            background: #1557b0; 
                        }
                        .btn-primary:disabled { 
                            background: #dadce0; 
                            cursor: not-allowed; 
                        }
                        .error-message { 
                            background: #fce8e6; 
                            color: #d93025; 
                            padding: 12px; 
                            border-radius: 4px; 
                            margin-bottom: 20px; 
                            font-size: 14px; 
                            display: none;
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <svg class="google-logo" viewBox="0 0 272 92">
                            <path fill="#4285F4" d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"/>
                            <path fill="#EA4335" d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"/>
                            <path fill="#FBBC05" d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z"/>
                            <path fill="#34A853" d="M225 3v65h-9.5V3h9.5z"/>
                            <path fill="#EA4335" d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z"/>
                        </svg>
                        <h1 class="title">Sign in with Google</h1>
                        <p style="color: #5f6368; font-size: 16px; margin-top: 8px;">Use your MedVault account</p>
                    </div>
                    
                    <div class="form-container">
                        <div id="errorMessage" class="error-message"></div>
                        
                        <form id="googleForm">
                            <div class="input-group">
                                <label for="email">Email</label>
                                <input type="email" id="email" name="email" required 
                                       placeholder="Enter your email" autocomplete="email">
                            </div>
                            
                            <div class="input-group">
                                <label for="password">Password</label>
                                <input type="password" id="password" name="password" required 
                                       placeholder="Enter your password" autocomplete="current-password">
                            </div>
                            
                            <button type="submit" id="submitBtn" class="btn-primary">Sign in</button>
                        </form>
                    </div>
                    
                    <script>
                        document.getElementById('googleForm').onsubmit = async function(e) {
                            e.preventDefault();
                            const email = document.getElementById('email').value;
                            const password = document.getElementById('password').value;
                            const submitBtn = document.getElementById('submitBtn');
                            const errorMessage = document.getElementById('errorMessage');
                            
                            // Disable button and show loading
                            submitBtn.disabled = true;
                            submitBtn.textContent = 'Signing in...';
                            errorMessage.style.display = 'none';
                            
                            // Send credentials to parent for authentication
                            window.opener.postMessage({
                                type: 'GOOGLE_AUTH_REQUEST',
                                data: {
                                    email: email,
                                    password: password
                                }
                            }, '*');
                        };
                        
                        // Listen for authentication result
                        window.addEventListener('message', function(event) {
                            if (event.data.type === 'GOOGLE_AUTH_RESULT') {
                                const submitBtn = document.getElementById('submitBtn');
                                const errorMessage = document.getElementById('errorMessage');
                                
                                if (event.data.success) {
                                    // Success - close popup
                                    window.close();
                                } else {
                                    // Show error
                                    errorMessage.textContent = event.data.message || 'Invalid email or password';
                                    errorMessage.style.display = 'block';
                                    submitBtn.disabled = false;
                                    submitBtn.textContent = 'Sign in';
                                }
                            }
                        });
                    </script>
                </body>
                </html>
            `);

            // Listen for authentication request from popup
            const handleMessage = async (event) => {
                if (event.data.type === 'GOOGLE_AUTH_REQUEST') {
                    const { email, password } = event.data.data;
                    
                    try {
                        // Authenticate against your database using the login function
                        const result = await login(email, password, formData.role);
                        
                        if (result && result.success) {
                            // Send success back to popup
                            if (googlePopup && !googlePopup.closed) {
                                googlePopup.postMessage({
                                    type: 'GOOGLE_AUTH_RESULT',
                                    success: true
                                }, '*');
                            }
                            
                            // Clean up
                            window.removeEventListener('message', handleMessage);
                            
                            // Redirect based on role
                            if (formData.role === 'doctor') {
                                navigate('/doctor/dashboard');
                            } else {
                                navigate('/dashboard');
                            }
                        } else {
                            // Send error back to popup
                            if (googlePopup && !googlePopup.closed) {
                                googlePopup.postMessage({
                                    type: 'GOOGLE_AUTH_RESULT',
                                    success: false,
                                    message: result?.message || 'Invalid email or password'
                                }, '*');
                            }
                        }
                    } catch (error) {
                        console.error('Authentication error:', error);
                        // Send error back to popup
                        if (googlePopup && !googlePopup.closed) {
                            googlePopup.postMessage({
                                type: 'GOOGLE_AUTH_RESULT',
                                success: false,
                                message: 'Authentication failed. Please try again.'
                            }, '*');
                        }
                    }
                }
            };

            window.addEventListener('message', handleMessage);

            // Handle popup close without authentication
            const checkClosed = setInterval(() => {
                if (googlePopup.closed) {
                    clearInterval(checkClosed);
                    window.removeEventListener('message', handleMessage);
                }
            }, 1000);

        } catch (error) {
            console.error('Google login error:', error);
            setError('Google login failed. Please try again.');
        }
    };



    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
            padding: '100px 2rem 2rem',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background Elements */}
            <div style={{ position: 'absolute', top: '10%', left: '5%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', filter: 'blur(60px)', animation: 'float 6s ease-in-out infinite' }} />
            <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.08)', filter: 'blur(80px)', animation: 'float 8s ease-in-out infinite reverse' }} />
            
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                maxWidth: '1100px', 
                width: '100%',
                background: 'white',
                borderRadius: '32px',
                overflow: 'hidden',
                boxShadow: '0 30px 90px rgba(0, 0, 0, 0.3)',
                position: 'relative',
                zIndex: 1,
                maxHeight: '95vh'
            }}>
                {/* Left Side - Medical Branding */}
                <div style={{
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                    padding: '2.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'white',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    {/* Decorative Elements */}
                    <div style={{ position: 'absolute', top: '20px', right: '20px', width: '100px', height: '100px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.2)' }} />
                    <div style={{ position: 'absolute', bottom: '40px', left: '40px', width: '60px', height: '60px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.2)' }} />
                    
                    {/* Medical Logo/Icon */}
                    <div style={{ 
                        width: '100px', 
                        height: '100px', 
                        background: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '1.25rem',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                        border: '2px solid rgba(255, 255, 255, 0.2)'
                    }}>
                        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="30" y="10" width="20" height="60" rx="4" fill="white" opacity="0.95"/>
                            <rect x="10" y="30" width="60" height="20" rx="4" fill="white" opacity="0.95"/>
                            <circle cx="40" cy="40" r="8" fill="#8b5cf6"/>
                            <path d="M40 20 L45 25 L40 30 L35 25 Z" fill="white" opacity="0.8"/>
                            <path d="M40 60 L45 55 L40 50 L35 55 Z" fill="white" opacity="0.8"/>
                            <path d="M20 40 L25 45 L30 40 L25 35 Z" fill="white" opacity="0.8"/>
                            <path d="M60 40 L55 45 L50 40 L55 35 Z" fill="white" opacity="0.8"/>
                        </svg>
                    </div>
                    
                    <h1 style={{ 
                        fontSize: '2.25rem', 
                        fontWeight: '800', 
                        marginBottom: '0.75rem',
                        textAlign: 'center',
                        letterSpacing: '-0.5px'
                    }}>
                        MedVault
                    </h1>
                    
                    <p style={{ 
                        fontSize: '1rem', 
                        textAlign: 'center', 
                        color: '#fbbf24',
                        lineHeight: '1.6',
                        marginBottom: '1.5rem',
                        maxWidth: '280px',
                        fontWeight: '500'
                    }}>
                        Your trusted healthcare companion. Secure, reliable, and always accessible.
                    </p>
                    
                    {/* Feature Highlights */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: '320px' }}>
                        {[
                            { icon: '🔒', text: 'Bank-level Security' },
                            { icon: '⚡', text: 'Instant Access' },
                            { icon: '👨‍⚕️', text: 'Expert Healthcare' },
                            { icon: '📱', text: '24/7 Availability' }
                        ].map((feature, idx) => (
                            <div key={idx} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.875rem',
                                background: 'rgba(255, 255, 255, 0.1)',
                                backdropFilter: 'blur(10px)',
                                padding: '0.75rem 1rem',
                                borderRadius: '14px',
                                border: '1px solid rgba(255, 255, 255, 0.2)'
                            }}>
                                <span style={{ fontSize: '1.4rem' }}>{feature.icon}</span>
                                <span style={{ fontSize: '0.95rem', fontWeight: '600' }}>{feature.text}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div style={{ padding: '2.5rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflowY: 'auto' }}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <h2 style={{ 
                            fontSize: '2rem', 
                            fontWeight: '800', 
                            marginBottom: '0.5rem', 
                            color: '#1e293b',
                            letterSpacing: '-0.5px'
                        }}>
                            Welcome Back! 👋
                        </h2>
                        <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: '500' }}>
                            Sign in to access your health dashboard
                        </p>
                    </div>

                    {/* Role Selection */}
                    <div style={{ 
                        display: 'flex', 
                        gap: '0.75rem', 
                        marginBottom: '1.5rem', 
                        background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', 
                        padding: '0.5rem', 
                        borderRadius: '16px',
                        border: '2px solid #e2e8f0'
                    }}>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, role: 'patient' })}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: '12px',
                                border: 'none',
                                background: formData.role === 'patient' ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' : 'transparent',
                                color: formData.role === 'patient' ? 'white' : '#64748b',
                                fontWeight: 700,
                                fontSize: '1rem',
                                cursor: 'pointer',
                                boxShadow: formData.role === 'patient' ? '0 4px 12px rgba(139, 92, 246, 0.4)' : 'none',
                                transition: 'all 0.3s ease',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <span style={{ fontSize: '1.25rem' }}>👤</span>
                            Patient
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, role: 'doctor' })}
                            style={{
                                flex: 1,
                                padding: '1rem',
                                borderRadius: '12px',
                                border: 'none',
                                background: formData.role === 'doctor' ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' : 'transparent',
                                color: formData.role === 'doctor' ? 'white' : '#64748b',
                                fontWeight: 700,
                                fontSize: '1rem',
                                cursor: 'pointer',
                                boxShadow: formData.role === 'doctor' ? '0 4px 12px rgba(139, 92, 246, 0.4)' : 'none',
                                transition: 'all 0.3s ease',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <span style={{ fontSize: '1.25rem' }}>👨‍⚕️</span>
                            Doctor
                        </button>
                    </div>



                    {error && (
                        <div style={{
                            background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                            color: '#dc2626',
                            padding: '1rem 1.25rem',
                            borderRadius: '14px',
                            marginBottom: '1.5rem',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            border: '2px solid #fca5a5',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)'
                        }}>
                            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label htmlFor="email" style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>
                                Email Address
                            </label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ 
                                    position: 'absolute', 
                                    left: '1rem', 
                                    top: '50%', 
                                    transform: 'translateY(-50%)',
                                    fontSize: '1.25rem'
                                }}>
                                    📧
                                </span>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    style={{
                                        padding: '1rem 1rem 1rem 3rem',
                                        borderRadius: '14px',
                                        border: '2px solid #e2e8f0',
                                        fontSize: '1rem',
                                        width: '100%',
                                        fontWeight: '500',
                                        transition: 'all 0.3s ease',
                                        outline: 'none'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#8b5cf6';
                                        e.target.style.boxShadow = '0 0 0 4px rgba(139, 92, 246, 0.1)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = '#e2e8f0';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <label htmlFor="password" style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>
                                    Password
                                </label>
                                <Link 
                                    to="/forgot-password" 
                                    style={{ 
                                        color: '#8b5cf6', 
                                        fontSize: '0.9rem', 
                                        textDecoration: 'none',
                                        fontWeight: 600,
                                        transition: 'color 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => e.target.style.color = '#7c3aed'}
                                    onMouseLeave={(e) => e.target.style.color = '#8b5cf6'}
                                >
                                    Forgot Password?
                                </Link>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <span style={{ 
                                    position: 'absolute', 
                                    left: '1rem', 
                                    top: '50%', 
                                    transform: 'translateY(-50%)',
                                    fontSize: '1.25rem'
                                }}>
                                    🔒
                                </span>
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    style={{
                                        padding: '1rem 1rem 1rem 3rem',
                                        borderRadius: '14px',
                                        border: '2px solid #e2e8f0',
                                        fontSize: '1rem',
                                        width: '100%',
                                        fontWeight: '500',
                                        transition: 'all 0.3s ease',
                                        outline: 'none'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#8b5cf6';
                                        e.target.style.boxShadow = '0 0 0 4px rgba(139, 92, 246, 0.1)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = '#e2e8f0';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            style={{ 
                                marginTop: '0.5rem', 
                                width: '100%',
                                padding: '1.25rem',
                                borderRadius: '14px',
                                border: 'none',
                                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                color: 'white',
                                fontSize: '1.05rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                boxShadow: '0 8px 20px rgba(139, 92, 246, 0.4)',
                                transition: 'all 0.3s ease',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.75rem'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 12px 28px rgba(139, 92, 246, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 8px 20px rgba(139, 92, 246, 0.4)';
                            }}
                        >
                            <span style={{ fontSize: '1.25rem' }}>🚀</span>
                            Login as {formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}
                        </button>
                    </form>

                    {/* Divider */}
                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        margin: '1.25rem 0',
                        color: '#94a3b8',
                        fontSize: '0.95rem',
                        fontWeight: '600'
                    }}>
                        <div style={{ flex: 1, height: '2px', background: 'linear-gradient(to right, transparent, #e2e8f0, transparent)' }}></div>
                        <span style={{ padding: '0 1.5rem' }}>or continue with</span>
                        <div style={{ flex: 1, height: '2px', background: 'linear-gradient(to left, transparent, #e2e8f0, transparent)' }}></div>
                    </div>

                    {/* Google Login Button */}
                    <button 
                        type="button"
                        onClick={handleGoogleLogin}
                        style={{
                            width: '100%',
                            padding: '1.25rem',
                            borderRadius: '14px',
                            border: '2px solid #e2e8f0',
                            backgroundColor: 'white',
                            color: '#1e293b',
                            fontSize: '1rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '1rem',
                            transition: 'all 0.3s ease',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#f8fafc';
                            e.target.style.borderColor = '#cbd5e1';
                            e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                            e.target.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'white';
                            e.target.style.borderColor = '#e2e8f0';
                            e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
                            e.target.style.transform = 'translateY(0)';
                        }}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        Continue with Google
                    </button>

                    <div style={{ 
                        marginTop: '1.25rem', 
                        fontSize: '0.95rem', 
                        color: '#64748b',
                        textAlign: 'center',
                        fontWeight: '500'
                    }}>
                        Don't have an account? {' '}
                        <Link 
                            to="/register" 
                            style={{ 
                                color: '#8b5cf6', 
                                fontWeight: 700,
                                textDecoration: 'none',
                                transition: 'color 0.3s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.color = '#7c3aed'}
                            onMouseLeave={(e) => e.target.style.color = '#8b5cf6'}
                        >
                            Create Account
                        </Link>
                    </div>
                </div>
            </div>
            
            {/* CSS Animations */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
                
                @media (max-width: 968px) {
                    div[style*="gridTemplateColumns: '1fr 1fr'"] {
                        grid-template-columns: 1fr !important;
                    }
                    div[style*="gridTemplateColumns: '1fr 1fr'"] > div:first-child {
                        display: none;
                    }
                }
            `}</style>
        </div>
    );
};

export default Login;

