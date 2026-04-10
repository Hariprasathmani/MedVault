import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Award, BookOpen, Clock, Settings, Save, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DoctorProfile = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState({
        name: user?.name || 'Doctor',
        specialty: user?.specialty || 'General Practitioner',
        bio: user?.bio || 'Professional medical practitioner at MedVault.',
        email: user?.email || '',
        phone: user?.phone || '+1 (555) 000-0000',
        location: user?.location || 'Main Clinic'
    });

    const handleSave = () => {
        setIsEditing(false);
        alert('Profile updated successfully!');
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const handleSettingClick = (feature) => {
        alert(`${feature} feature coming soon!`);
    };

    return (
        <div style={{ 
            padding: '2.5rem',
            background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 50%, #e9d5ff 100%)', 
            minHeight: '100vh',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background Elements */}
            <div style={{
                position: 'absolute',
                top: '5%',
                right: '10%',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'float 8s ease-in-out infinite',
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '5%',
                left: '10%',
                width: '350px',
                height: '350px',
                background: 'radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'float 10s ease-in-out infinite reverse',
                pointerEvents: 'none'
            }} />

            {/* Header */}
            <header style={{ 
                marginBottom: '2.5rem',
                position: 'relative',
                zIndex: 1
            }}>
                <div style={{
                    background: 'white',
                    padding: '2.5rem 3rem',
                    borderRadius: '28px',
                    boxShadow: '0 20px 60px rgba(124, 58, 237, 0.15)',
                    border: '2px solid rgba(139, 92, 246, 0.2)',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '400px',
                        height: '400px',
                        background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                        opacity: 0.05,
                        borderRadius: '50%',
                        transform: 'translate(35%, -35%)'
                    }} />
                    
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ 
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                            padding: '0.75rem 1.5rem', 
                            borderRadius: '16px', 
                            marginBottom: '1.25rem',
                            boxShadow: '0 8px 20px rgba(124, 58, 237, 0.35)'
                        }}>
                            <span style={{ fontSize: '1.5rem' }}>👨‍⚕️</span>
                            <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: '800', letterSpacing: '1px' }}>
                                DOCTOR PROFILE
                            </span>
                        </div>
                        <h1 style={{ 
                            fontSize: '2.75rem', 
                            fontWeight: '900',
                            color: '#1e293b',
                            marginBottom: '0.75rem',
                            lineHeight: '1.1',
                            letterSpacing: '-1px',
                            background: 'linear-gradient(135deg, #1e293b 0%, #7c3aed 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text'
                        }}>
                            Your Professional Profile
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.15rem',
                            fontWeight: '500',
                            margin: 0
                        }}>
                            Manage your professional information and settings. Keep your profile up-to-date! ✨
                        </p>
                    </div>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: '2.5rem', position: 'relative', zIndex: 1 }}>
                {/* Left: Basic Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ 
                        background: 'white',
                        padding: '2.5rem',
                        borderRadius: '28px',
                        boxShadow: '0 15px 50px rgba(0,0,0,0.1)',
                        border: '2px solid rgba(226, 232, 240, 0.8)',
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '250px',
                            height: '250px',
                            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                            opacity: 0.04,
                            borderRadius: '50%',
                            transform: 'translate(-40%, -40%)'
                        }} />
                        
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <div style={{
                                width: '140px',
                                height: '140px',
                                borderRadius: '30px',
                                margin: '0 auto 2rem',
                                padding: '6px',
                                background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                boxShadow: '0 15px 40px rgba(124, 58, 237, 0.3)',
                                position: 'relative'
                            }}>
                                <img
                                    src={user?.avatar || 'https://via.placeholder.com/140'}
                                    alt="Profile"
                                    style={{ width: '100%', height: '100%', borderRadius: '26px', objectFit: 'cover' }}
                                />
                                <div style={{
                                    position: 'absolute',
                                    bottom: '-8px',
                                    right: '-8px',
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    border: '4px solid white',
                                    boxShadow: '0 6px 16px rgba(16, 185, 129, 0.4)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.25rem'
                                }}>
                                    ✓
                                </div>
                            </div>
                            
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profileData.name}
                                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                    style={{ 
                                        fontSize: '1.75rem', 
                                        fontWeight: '800', 
                                        width: '100%', 
                                        textAlign: 'center', 
                                        marginBottom: '0.75rem', 
                                        border: '2px solid #e2e8f0', 
                                        borderRadius: '14px',
                                        padding: '0.75rem',
                                        outline: 'none',
                                        transition: 'all 0.3s ease'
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
                            ) : (
                                <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.75rem', letterSpacing: '-0.5px' }}>
                                    {profileData.name}
                                </h2>
                            )}

                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profileData.specialty}
                                    onChange={(e) => setProfileData({ ...profileData, specialty: e.target.value })}
                                    style={{ 
                                        fontSize: '1.05rem', 
                                        width: '100%', 
                                        textAlign: 'center', 
                                        marginBottom: '2rem', 
                                        border: '2px solid #e2e8f0', 
                                        borderRadius: '14px',
                                        padding: '0.75rem',
                                        fontWeight: '700',
                                        outline: 'none',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#06b6d4';
                                        e.target.style.boxShadow = '0 0 0 4px rgba(6, 182, 212, 0.1)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = '#e2e8f0';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            ) : (
                                <div style={{
                                    display: 'inline-block',
                                    background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                    padding: '0.75rem 1.5rem',
                                    borderRadius: '14px',
                                    marginBottom: '2rem',
                                    border: '2px solid #93c5fd'
                                }}>
                                    <span style={{ color: '#0369a1', fontWeight: '800', fontSize: '1.05rem', letterSpacing: '0.3px' }}>
                                        {profileData.specialty}
                                    </span>
                                </div>
                            )}

                            <div style={{ 
                                display: 'flex', 
                                flexDirection: 'column', 
                                gap: '1.25rem', 
                                textAlign: 'left',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                padding: '1.75rem',
                                borderRadius: '20px',
                                border: '2px solid #e2e8f0'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#475569', fontSize: '0.95rem', fontWeight: '600' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 6px 16px rgba(236, 72, 153, 0.3)',
                                        flexShrink: 0
                                    }}>
                                        <Mail size={20} color="white" strokeWidth={2.5} />
                                    </div>
                                    {isEditing ? (
                                        <input 
                                            type="email" 
                                            value={profileData.email} 
                                            onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} 
                                            style={{ 
                                                border: '2px solid #e2e8f0', 
                                                borderRadius: '10px', 
                                                flex: 1,
                                                padding: '0.625rem',
                                                fontWeight: '600',
                                                outline: 'none'
                                            }} 
                                        />
                                    ) : profileData.email}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#475569', fontSize: '0.95rem', fontWeight: '600' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 6px 16px rgba(16, 185, 129, 0.3)',
                                        flexShrink: 0
                                    }}>
                                        <Phone size={20} color="white" strokeWidth={2.5} />
                                    </div>
                                    {isEditing ? (
                                        <input 
                                            type="text" 
                                            value={profileData.phone} 
                                            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })} 
                                            style={{ 
                                                border: '2px solid #e2e8f0', 
                                                borderRadius: '10px', 
                                                flex: 1,
                                                padding: '0.625rem',
                                                fontWeight: '600',
                                                outline: 'none'
                                            }} 
                                        />
                                    ) : profileData.phone}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#475569', fontSize: '0.95rem', fontWeight: '600' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 6px 16px rgba(245, 158, 11, 0.3)',
                                        flexShrink: 0
                                    }}>
                                        <MapPin size={20} color="white" strokeWidth={2.5} />
                                    </div>
                                    {isEditing ? (
                                        <input 
                                            type="text" 
                                            value={profileData.location} 
                                            onChange={(e) => setProfileData({ ...profileData, location: e.target.value })} 
                                            style={{ 
                                                border: '2px solid #e2e8f0', 
                                                borderRadius: '10px', 
                                                flex: 1,
                                                padding: '0.625rem',
                                                fontWeight: '600',
                                                outline: 'none'
                                            }} 
                                        />
                                    ) : profileData.location}
                                </div>
                            </div>

                            {isEditing ? (
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                    <button 
                                        onClick={handleSave} 
                                        style={{ 
                                            flex: 1, 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'center', 
                                            gap: '0.75rem',
                                            padding: '1.125rem',
                                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                            border: 'none',
                                            borderRadius: '16px',
                                            color: 'white',
                                            fontSize: '1rem',
                                            fontWeight: '800',
                                            cursor: 'pointer',
                                            boxShadow: '0 8px 20px rgba(16, 185, 129, 0.4)',
                                            transition: 'all 0.3s ease',
                                            letterSpacing: '0.3px'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.transform = 'translateY(-2px)';
                                            e.target.style.boxShadow = '0 12px 28px rgba(16, 185, 129, 0.5)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.transform = 'translateY(0)';
                                            e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.4)';
                                        }}
                                    >
                                        <Save size={20} strokeWidth={2.5} /> Save
                                    </button>
                                    <button 
                                        onClick={handleCancel} 
                                        style={{ 
                                            flex: 1, 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'center', 
                                            gap: '0.75rem',
                                            padding: '1.125rem',
                                            background: 'white',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '16px',
                                            color: '#64748b',
                                            fontSize: '1rem',
                                            fontWeight: '800',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            letterSpacing: '0.3px'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.background = '#f8fafc';
                                            e.target.style.borderColor = '#cbd5e1';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.background = 'white';
                                            e.target.style.borderColor = '#e2e8f0';
                                        }}
                                    >
                                        <X size={20} strokeWidth={2.5} /> Cancel
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => setIsEditing(true)} 
                                    style={{ 
                                        width: '100%', 
                                        marginTop: '2rem',
                                        padding: '1.125rem',
                                        background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                        border: 'none',
                                        borderRadius: '16px',
                                        color: 'white',
                                        fontSize: '1.05rem',
                                        fontWeight: '800',
                                        cursor: 'pointer',
                                        boxShadow: '0 8px 20px rgba(124, 58, 237, 0.4)',
                                        transition: 'all 0.3s ease',
                                        letterSpacing: '0.3px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.transform = 'translateY(-2px)';
                                        e.target.style.boxShadow = '0 12px 28px rgba(124, 58, 237, 0.5)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.transform = 'translateY(0)';
                                        e.target.style.boxShadow = '0 8px 20px rgba(124, 58, 237, 0.4)';
                                    }}
                                >
                                    ✏️ Edit Profile
                                </button>
                            )}
                        </div>
                    </div>

                    <div style={{ 
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '24px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        border: '2px solid rgba(226, 232, 240, 0.8)'
                    }}>
                        <h4 style={{ 
                            fontSize: '1.2rem', 
                            fontWeight: '800', 
                            marginBottom: '1.5rem', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.875rem',
                            color: '#1e293b',
                            letterSpacing: '-0.3px'
                        }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 6px 16px rgba(99, 102, 241, 0.3)'
                            }}>
                                <Settings size={20} color="white" strokeWidth={2.5} />
                            </div>
                            Account Settings
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {[
                                { label: 'Change Password', icon: '🔐', color: '#ec4899' },
                                { label: 'Notification Preferences', icon: '🔔', color: '#f59e0b' },
                                { label: 'Two-Factor Auth', icon: '🛡️', color: '#10b981' }
                            ].map((setting, idx) => (
                                <button 
                                    key={idx}
                                    onClick={() => handleSettingClick(setting.label)} 
                                    style={{ 
                                        width: '100%', 
                                        justifyContent: 'flex-start', 
                                        border: '2px solid #e2e8f0', 
                                        background: 'white',
                                        padding: '1rem 1.25rem',
                                        borderRadius: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        fontSize: '0.95rem',
                                        fontWeight: '700',
                                        color: '#475569',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease',
                                        letterSpacing: '0.2px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.borderColor = setting.color;
                                        e.target.style.background = `${setting.color}08`;
                                        e.target.style.transform = 'translateX(6px)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.borderColor = '#e2e8f0';
                                        e.target.style.background = 'white';
                                        e.target.style.transform = 'translateX(0)';
                                    }}
                                >
                                    <span style={{ fontSize: '1.5rem' }}>{setting.icon}</span>
                                    {setting.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Credentials & Bio */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ 
                        background: 'white',
                        padding: '2.5rem',
                        borderRadius: '24px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        border: '2px solid rgba(226, 232, 240, 0.8)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: '300px',
                            height: '300px',
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                            opacity: 0.04,
                            borderRadius: '50%',
                            transform: 'translate(40%, 40%)'
                        }} />
                        
                        <h3 style={{ 
                            fontSize: '1.5rem', 
                            fontWeight: '800', 
                            marginBottom: '1.75rem',
                            color: '#1e293b',
                            letterSpacing: '-0.5px',
                            position: 'relative',
                            zIndex: 1
                        }}>
                            📋 Professional Overview
                        </h3>
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            {isEditing ? (
                                <textarea
                                    value={profileData.bio}
                                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                                    style={{ 
                                        width: '100%', 
                                        minHeight: '120px', 
                                        border: '2px solid #e2e8f0', 
                                        borderRadius: '14px', 
                                        padding: '1.125rem',
                                        fontSize: '0.95rem',
                                        fontWeight: '500',
                                        lineHeight: '1.7',
                                        marginBottom: '2rem',
                                        outline: 'none',
                                        transition: 'all 0.3s ease',
                                        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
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
                            ) : (
                                <p style={{ 
                                    color: '#475569', 
                                    lineHeight: 1.7, 
                                    marginBottom: '2.5rem',
                                    fontSize: '1rem',
                                    fontWeight: '500'
                                }}>
                                    {profileData.bio}
                                </p>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>
                                <div>
                                    <h4 style={{ 
                                        fontSize: '0.85rem', 
                                        fontWeight: '800', 
                                        color: '#94a3b8', 
                                        textTransform: 'uppercase', 
                                        marginBottom: '1.25rem',
                                        letterSpacing: '1px'
                                    }}>
                                        🎓 Education
                                    </h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                        {(user?.education || []).map((edu, idx) => (
                                            <div key={idx} style={{ 
                                                display: 'flex', 
                                                gap: '1rem',
                                                padding: '1.125rem',
                                                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                                                borderRadius: '14px',
                                                border: '2px solid #fcd34d'
                                            }}>
                                                <div style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '10px',
                                                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                                                    flexShrink: 0
                                                }}>
                                                    <BookOpen size={20} color="white" strokeWidth={2.5} />
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: '800', fontSize: '0.95rem', color: '#78350f' }}>{edu.school}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#92400e', fontWeight: '600', marginTop: '0.25rem' }}>{edu.degree}</div>
                                                </div>
                                            </div>
                                        ))}
                                        {(!user?.education || user.education.length === 0) && (
                                            <div style={{
                                                padding: '1.5rem',
                                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                                borderRadius: '14px',
                                                border: '2px dashed #cbd5e1',
                                                textAlign: 'center'
                                            }}>
                                                <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: '600', margin: 0 }}>
                                                    No education details added.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h4 style={{ 
                                        fontSize: '0.85rem', 
                                        fontWeight: '800', 
                                        color: '#94a3b8', 
                                        textTransform: 'uppercase', 
                                        marginBottom: '1.25rem',
                                        letterSpacing: '1px'
                                    }}>
                                        🏆 Certifications
                                    </h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                        {(user?.certifications || []).map((cert, idx) => (
                                            <div key={idx} style={{ 
                                                display: 'flex', 
                                                gap: '1rem',
                                                padding: '1.125rem',
                                                background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                                borderRadius: '14px',
                                                border: '2px solid #93c5fd'
                                            }}>
                                                <div style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '10px',
                                                    background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 4px 12px rgba(6, 182, 212, 0.3)',
                                                    flexShrink: 0
                                                }}>
                                                    <Award size={20} color="white" strokeWidth={2.5} />
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: '800', fontSize: '0.95rem', color: '#075985' }}>{cert.name}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#0369a1', fontWeight: '600', marginTop: '0.25rem' }}>{cert.year}</div>
                                                </div>
                                            </div>
                                        ))}
                                        {(!user?.certifications || user.certifications.length === 0) && (
                                            <div style={{
                                                padding: '1.5rem',
                                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                                borderRadius: '14px',
                                                border: '2px dashed #cbd5e1',
                                                textAlign: 'center'
                                            }}>
                                                <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: '600', margin: 0 }}>
                                                    No certifications added.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={{ 
                        background: 'white',
                        padding: '2.5rem',
                        borderRadius: '24px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        border: '2px solid rgba(226, 232, 240, 0.8)'
                    }}>
                        <h3 style={{ 
                            fontSize: '1.5rem', 
                            fontWeight: '800', 
                            marginBottom: '2rem',
                            color: '#1e293b',
                            letterSpacing: '-0.5px'
                        }}>
                            📊 Platform Stats
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                            {[
                                { value: user?.rating || '0.0', label: 'Rating', icon: '⭐', gradient: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', shadow: 'rgba(251, 191, 36, 0.3)' },
                                { value: user?.patientsTreated || '0', label: 'Patients Treated', icon: '👥', gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', shadow: 'rgba(6, 182, 212, 0.3)' },
                                { value: user?.experience || '0', label: 'Experience', icon: '🎯', gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', shadow: 'rgba(16, 185, 129, 0.3)' }
                            ].map((stat, idx) => (
                                <div 
                                    key={idx}
                                    style={{ 
                                        textAlign: 'center', 
                                        padding: '2rem 1.5rem', 
                                        background: stat.gradient,
                                        borderRadius: '20px',
                                        boxShadow: `0 10px 30px ${stat.shadow}`,
                                        transition: 'all 0.3s ease',
                                        cursor: 'pointer',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-6px)';
                                        e.currentTarget.style.boxShadow = `0 15px 40px ${stat.shadow}`;
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = `0 10px 30px ${stat.shadow}`;
                                    }}
                                >
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        right: 0,
                                        width: '100px',
                                        height: '100px',
                                        background: 'rgba(255, 255, 255, 0.1)',
                                        borderRadius: '50%',
                                        transform: 'translate(40%, -40%)'
                                    }} />
                                    <div style={{ 
                                        fontSize: '2.5rem', 
                                        marginBottom: '0.75rem',
                                        position: 'relative',
                                        zIndex: 1
                                    }}>
                                        {stat.icon}
                                    </div>
                                    <div style={{ 
                                        fontSize: '2.25rem', 
                                        fontWeight: '900', 
                                        color: 'white',
                                        marginBottom: '0.5rem',
                                        letterSpacing: '-1px',
                                        position: 'relative',
                                        zIndex: 1
                                    }}>
                                        {stat.value}
                                    </div>
                                    <div style={{ 
                                        fontSize: '0.85rem', 
                                        color: 'rgba(255, 255, 255, 0.95)',
                                        fontWeight: '700',
                                        letterSpacing: '0.5px',
                                        position: 'relative',
                                        zIndex: 1
                                    }}>
                                        {stat.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            
            <style>{`
                @keyframes float {
                    0%, 100% {
                        transform: translateY(0) translateX(0);
                    }
                    25% {
                        transform: translateY(-20px) translateX(10px);
                    }
                    50% {
                        transform: translateY(-10px) translateX(-10px);
                    }
                    75% {
                        transform: translateY(-30px) translateX(5px);
                    }
                }
            `}</style>
        </div>
    );
};

export default DoctorProfile;
