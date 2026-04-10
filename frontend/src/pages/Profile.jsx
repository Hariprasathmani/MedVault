import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, MapPin, Camera, Moon, Shield, LogOut, Edit3, Save, X, Lock, Bell, Globe } from 'lucide-react';

const Profile = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [profileData, setProfileData] = useState({
        name: user?.name || 'HARI PRASATH MANI',
        email: user?.email || 'hariprasathmani102@gmail.com',
        phone: '9344437357',
        address: '123 Medical Drive, tambaram, chennai 90210'
    });

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleSave = () => {
        setIsEditing(false);
        alert("Profile updated successfully!");
    };

    const getInitials = (name) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'KK';
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', minHeight: '100vh', borderRadius: '24px' }}>
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <User size={40} style={{ color: '#667eea' }} />
                    Profile Settings
                </h1>
                <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '500' }}>Manage your personal account information and preferences</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>

                {/* Profile Card */}
                <div style={{ background: 'white', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '200px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 0.05, borderRadius: '50%', transform: 'translate(40%, -40%)' }} />
                    
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2.5rem', position: 'relative' }}>
                        <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                            <div style={{ width: '140px', height: '140px', borderRadius: '28px', overflow: 'hidden', border: '4px solid white', boxShadow: '0 12px 40px rgba(102, 126, 234, 0.3)', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '3rem', fontWeight: '800' }}>
                                {user?.avatar ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : getInitials(profileData.name)}
                            </div>
                            <button style={{
                                position: 'absolute',
                                bottom: '0',
                                right: '0',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '14px',
                                width: '48px',
                                height: '48px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                                transition: 'all 0.3s ease'
                            }} onMouseEnter={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.5)'; }} onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)'; }}>
                                <Camera size={22} />
                            </button>
                        </div>
                        <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', fontWeight: '800', color: '#1e293b' }}>{profileData.name}</h2>
                        <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: '600', background: '#f8fafc', padding: '0.5rem 1.25rem', borderRadius: '12px' }}>{user?.role === 'patient' ? 'Patient ID: #883920' : 'Doctor ID: #DOC-112'}</p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '2px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)' }}>
                                    <Moon size={24} color="white" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: '700', fontSize: '1rem', color: '#1e293b' }}>Dark Mode</div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '500' }}>Toggle theme appearance</div>
                                </div>
                            </div>
                            <div style={{
                                width: '56px',
                                height: '32px',
                                background: isDarkMode ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#cbd5e1',
                                borderRadius: '16px',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: isDarkMode ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none'
                            }} onClick={() => {
                                const newMode = !isDarkMode;
                                setIsDarkMode(newMode);
                                document.documentElement.setAttribute('data-theme', newMode ? 'dark' : 'light');
                            }}>
                                <div style={{
                                    width: '28px',
                                    height: '28px',
                                    backgroundColor: 'white',
                                    borderRadius: '50%',
                                    position: 'absolute',
                                    top: '2px',
                                    left: isDarkMode ? '26px' : '2px',
                                    transition: 'all 0.3s ease',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                                }}></div>
                            </div>
                        </div>

                        <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '1rem', border: '2px solid #fecaca' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)' }}>
                                <Shield size={24} color="white" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: '700', fontSize: '1rem', color: '#1e293b' }}>Security Status</div>
                                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '500' }}>2FA Enabled • Last login: Today</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Form */}
                <div style={{ background: 'white', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '2px solid #f1f5f9' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1e293b', margin: 0 }}>Personal Information</h2>
                        <button
                            onClick={isEditing ? handleSave : () => setIsEditing(true)}
                            style={{
                                padding: '0.875rem 1.75rem',
                                borderRadius: '14px',
                                border: 'none',
                                background: isEditing ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                fontSize: '0.95rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                boxShadow: isEditing ? '0 4px 12px rgba(16, 185, 129, 0.4)' : '0 4px 12px rgba(102, 126, 234, 0.4)',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = isEditing ? '0 6px 16px rgba(16, 185, 129, 0.5)' : '0 6px 16px rgba(102, 126, 234, 0.5)'; }}
                            onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = isEditing ? '0 4px 12px rgba(16, 185, 129, 0.4)' : '0 4px 12px rgba(102, 126, 234, 0.4)'; }}
                        >
                            {isEditing ? <><Save size={20} />Save Changes</> : <><Edit3 size={20} />Edit Profile</>}
                        </button>
                    </div>

                    <form style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>Full Name</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)' }}>
                                    <User size={20} color="white" />
                                </div>
                                <input
                                    type="text"
                                    name="name"
                                    disabled={!isEditing}
                                    value={profileData.name}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '1rem 1.25rem 1rem 5rem', border: '2px solid #e2e8f0', borderRadius: '14px', fontSize: '1rem', fontWeight: '500', transition: 'all 0.3s ease', outline: 'none', background: isEditing ? 'white' : '#f8fafc' }}
                                    onFocus={(e) => { if (isEditing) e.target.style.borderColor = '#667eea'; }}
                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)' }}>
                                    <Mail size={20} color="white" />
                                </div>
                                <input
                                    type="email"
                                    name="email"
                                    disabled={!isEditing}
                                    value={profileData.email}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '1rem 1.25rem 1rem 5rem', border: '2px solid #e2e8f0', borderRadius: '14px', fontSize: '1rem', fontWeight: '500', transition: 'all 0.3s ease', outline: 'none', background: isEditing ? 'white' : '#f8fafc' }}
                                    onFocus={(e) => { if (isEditing) e.target.style.borderColor = '#3b82f6'; }}
                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>Phone Number</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)' }}>
                                    <Phone size={20} color="white" />
                                </div>
                                <input
                                    type="tel"
                                    name="phone"
                                    disabled={!isEditing}
                                    value={profileData.phone}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '1rem 1.25rem 1rem 5rem', border: '2px solid #e2e8f0', borderRadius: '14px', fontSize: '1rem', fontWeight: '500', transition: 'all 0.3s ease', outline: 'none', background: isEditing ? 'white' : '#f8fafc' }}
                                    onFocus={(e) => { if (isEditing) e.target.style.borderColor = '#10b981'; }}
                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>Address</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)' }}>
                                    <MapPin size={20} color="white" />
                                </div>
                                <input
                                    type="text"
                                    name="address"
                                    disabled={!isEditing}
                                    value={profileData.address}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '1rem 1.25rem 1rem 5rem', border: '2px solid #e2e8f0', borderRadius: '14px', fontSize: '1rem', fontWeight: '500', transition: 'all 0.3s ease', outline: 'none', background: isEditing ? 'white' : '#f8fafc' }}
                                    onFocus={(e) => { if (isEditing) e.target.style.borderColor = '#f59e0b'; }}
                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                />
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
