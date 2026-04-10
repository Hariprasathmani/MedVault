import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Register = () => {
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        otp: '',
        role: 'patient'
    });
    const [otpSent, setOtpSent] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!otpSent) {
            if (formData.password !== formData.confirmPassword) {
                alert("Passwords do not match!");
                return;
            }

            try {
                const res = await api.post('/auth/send-otp', { email: formData.email });
                if (res.data.success) {
                    setOtpSent(true);
                }
            } catch (err) {
                alert(err.response?.data?.message || "Failed to send OTP. Please check your email.");
            }
        } else {
            if (formData.otp.trim() === '') {
                alert("Please enter the OTP");
                return;
            }

            const result = await register(formData.name, formData.email, formData.password, formData.role, formData.otp);
            if (result.success) {
                if (formData.role === 'doctor') {
                    navigate('/doctor/dashboard');
                } else {
                    navigate('/dashboard');
                }
            } else {
                alert(result.message);
            }
        }
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
            padding: '100px 1rem 2rem',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif"
        }}>
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                maxWidth: '1000px', 
                width: '100%',
                background: 'white',
                borderRadius: '24px',
                overflow: 'hidden',
                boxShadow: '0 30px 90px rgba(0, 0, 0, 0.3)',
                maxHeight: '95vh'
            }}>
                {/* Left Side - Branding */}
                <div style={{
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                    padding: '3rem 2.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'white'
                }}>
                    <div style={{ 
                        width: '120px', 
                        height: '120px', 
                        background: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '1.5rem',
                        border: '2px solid rgba(255, 255, 255, 0.2)'
                    }}>
                        <svg width="70" height="70" viewBox="0 0 80 80" fill="none">
                            <rect x="30" y="10" width="20" height="60" rx="4" fill="white" opacity="0.95"/>
                            <rect x="10" y="30" width="60" height="20" rx="4" fill="white" opacity="0.95"/>
                            <circle cx="40" cy="40" r="8" fill="#8b5cf6"/>
                        </svg>
                    </div>
                    
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.75rem', textAlign: 'center' }}>
                        Join MedVault
                    </h1>
                    
                    <p style={{ fontSize: '1rem', textAlign: 'center', opacity: 0.95, lineHeight: '1.5', marginBottom: '2rem', maxWidth: '280px' }}>
                        Start your journey to better health management
                    </p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '280px' }}>
                        {[
                            { icon: '🔐', text: 'Secure Storage' },
                            { icon: '📋', text: 'Health Records' },
                            { icon: '💊', text: 'Prescriptions' },
                            { icon: '🩺', text: 'Consultations' }
                        ].map((feature, idx) => (
                            <div key={idx} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                background: 'rgba(255, 255, 255, 0.1)',
                                padding: '0.75rem 1rem',
                                borderRadius: '12px',
                                border: '1px solid rgba(255, 255, 255, 0.2)'
                            }}>
                                <span style={{ fontSize: '1.5rem' }}>{feature.icon}</span>
                                <span style={{ fontSize: '0.95rem', fontWeight: '600' }}>{feature.text}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Side - Form */}
                <div style={{ 
                    padding: '2.5rem 2rem',
                    overflowY: 'auto',
                    maxHeight: '90vh'
                }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem', color: '#1e293b' }}>
                        Create Account 🚀
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                        {otpSent ? 'Enter the OTP sent to your email' : 'Join MedVault to secure your health data'}
                    </p>

                    {!otpSent && (
                        <div style={{ 
                            display: 'flex', 
                            gap: '0.5rem', 
                            marginBottom: '1.5rem', 
                            background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)', 
                            padding: '0.35rem', 
                            borderRadius: '12px'
                        }}>
                            {['patient', 'doctor'].map(role => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role })}
                                    style={{
                                        flex: 1,
                                        padding: '0.65rem',
                                        borderRadius: '10px',
                                        border: 'none',
                                        background: formData.role === role ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' : 'transparent',
                                        color: formData.role === role ? 'white' : '#64748b',
                                        fontWeight: 700,
                                        fontSize: '0.9rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    {role === 'patient' ? '👤' : '👨‍⚕️'} {role.charAt(0).toUpperCase() + role.slice(1)}
                                </button>
                            ))}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {!otpSent ? (
                            <>
                                {[
                                    { id: 'name', label: 'Full Name', type: 'text', icon: '👤', placeholder: 'John Doe' },
                                    { id: 'email', label: 'Email', type: 'email', icon: '📧', placeholder: 'you@example.com' },
                                    { id: 'password', label: 'Password', type: 'password', icon: '🔒', placeholder: '••••••••' },
                                    { id: 'confirmPassword', label: 'Confirm Password', type: 'password', icon: '🔐', placeholder: '••••••••' }
                                ].map(field => (
                                    <div key={field.id}>
                                        <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.4rem' }}>
                                            {field.label}
                                        </label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>
                                                {field.icon}
                                            </span>
                                            <input
                                                type={field.type}
                                                id={field.id}
                                                name={field.id}
                                                required
                                                value={formData[field.id]}
                                                onChange={handleChange}
                                                placeholder={field.placeholder}
                                                style={{
                                                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                                    borderRadius: '10px',
                                                    border: '2px solid #e2e8f0',
                                                    fontSize: '0.9rem',
                                                    width: '100%',
                                                    outline: 'none',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = '#8b5cf6';
                                                    e.target.style.boxShadow = '0 0 0 3px rgba(139, 92, 246, 0.1)';
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = '#e2e8f0';
                                                    e.target.style.boxShadow = 'none';
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </>
                        ) : (
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.4rem' }}>
                                    Enter OTP
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>
                                        🔑
                                    </span>
                                    <input
                                        type="text"
                                        id="otp"
                                        name="otp"
                                        required
                                        value={formData.otp}
                                        onChange={handleChange}
                                        placeholder="Enter 4-digit OTP"
                                        style={{
                                            padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                            borderRadius: '10px',
                                            border: '2px solid #e2e8f0',
                                            fontSize: '0.9rem',
                                            width: '100%',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
                                    Check your email for the verification code
                                </p>
                            </div>
                        )}

                        <button 
                            type="submit" 
                            style={{ 
                                marginTop: '0.5rem',
                                width: '100%',
                                padding: '0.85rem',
                                borderRadius: '10px',
                                border: 'none',
                                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                color: 'white',
                                fontSize: '0.95rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                        >
                            {otpSent ? '✅ Verify & Register' : `🚀 Register as ${formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}`}
                        </button>
                    </form>

                    <div style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
                        Already have an account? {' '}
                        <Link to="/login" style={{ color: '#8b5cf6', fontWeight: 700, textDecoration: 'none' }}>
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>

            <style>{`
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

export default Register;
