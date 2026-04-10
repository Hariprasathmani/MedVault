import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Calendar, FileText, Smartphone, Users, LogOut, Heart, ChevronDown, MessageCircle, Pill, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [expandedMenu, setExpandedMenu] = useState('health-portal');

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { path: '/dashboard', icon: Home, label: 'Dashboard' },
        { 
            path: '/appointments', 
            icon: Calendar, 
            label: 'Health Portal',
            id: 'health-portal',
            submenu: [
                { path: '/appointments', label: 'My Appointments' },
                { path: '/book-appointment', label: 'Book Appointment' }
            ]
        },
        { path: '/prescriptions', icon: Pill, label: 'Prescriptions' },
        { path: '/messages', icon: MessageCircle, label: 'Messages' },
        { path: '/records', icon: FileText, label: 'Medical Records' },
        { path: '/notifications', icon: Smartphone, label: 'Notifications' },
        { path: '/profile', icon: Users, label: 'Profile' }
    ];

    const toggleSubmenu = (menuId) => {
        setExpandedMenu(expandedMenu === menuId ? null : menuId);
    };

    return (
        <>
            <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={onClose}></div>
            <aside className={`sidebar patient-sidebar ${isOpen ? 'open' : ''}`} style={{
                background: 'linear-gradient(180deg, #7c3aed 0%, #8b5cf6 50%, #a78bfa 100%)',
                color: 'white',
                width: '280px',
                height: '100vh',
                position: 'fixed',
                left: 0,
                top: 0,
                zIndex: 1000,
                transition: 'transform 0.3s ease',
                boxShadow: '4px 0 24px rgba(0, 0, 0, 0.12)',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Header */}
                <div style={{ 
                    padding: '2rem 1.5rem',
                    borderBottom: '1px solid rgba(255,255,255,0.15)',
                    background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.15) 0%, rgba(0, 0, 0, 0.05) 100%)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                            width: '52px',
                            height: '52px',
                            background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
                            borderRadius: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 10px 20px rgba(236, 72, 153, 0.4)',
                            position: 'relative'
                        }}>
                            <Heart size={28} fill="white" color="white" />
                            <div style={{
                                position: 'absolute',
                                width: '100%',
                                height: '100%',
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 100%)',
                                top: 0,
                                left: 0
                            }}></div>
                        </div>
                        <div>
                            <h2 style={{ 
                                fontSize: '1.6rem', 
                                fontWeight: '900',
                                margin: 0,
                                color: 'white',
                                letterSpacing: '-0.8px',
                                textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}>
                                MedVault
                            </h2>
                            <p style={{ 
                                fontSize: '0.8rem', 
                                margin: '0.3rem 0 0 0',
                                color: '#fbbf24',
                                fontWeight: '600',
                                letterSpacing: '0.5px'
                            }}>
                                Patient Portal
                            </p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav style={{ 
                    padding: '1.5rem 0', 
                    flex: 1, 
                    overflowY: 'auto',
                    overflowX: 'hidden'
                }}>
                    {menuItems.map((item) => (
                        <div key={item.path} style={{ marginBottom: '0.25rem' }}>
                            {item.submenu ? (
                                <>
                                    <div
                                        onClick={() => toggleSubmenu(item.id)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '1rem',
                                            padding: '1rem 1.5rem',
                                            margin: '0 0.75rem 0.35rem 0.75rem',
                                            color: 'white',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            backgroundColor: expandedMenu === item.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                                            borderRadius: '14px',
                                            fontSize: '0.95rem',
                                            fontWeight: '600',
                                            boxShadow: expandedMenu === item.id ? '0 4px 12px rgba(0, 0, 0, 0.1)' : 'none'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (expandedMenu !== item.id) {
                                                e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.12)';
                                                e.currentTarget.style.transform = 'translateX(6px)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (expandedMenu !== item.id) {
                                                e.currentTarget.style.backgroundColor = 'transparent';
                                                e.currentTarget.style.transform = 'translateX(0)';
                                            }
                                        }}
                                    >
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            minWidth: '22px'
                                        }}>
                                            <item.icon size={21} strokeWidth={2.5} />
                                        </div>
                                        <span style={{ flex: 1, letterSpacing: '0.2px' }}>{item.label}</span>
                                        <ChevronDown 
                                            size={19} 
                                            strokeWidth={2.5}
                                            style={{ 
                                                transform: expandedMenu === item.id ? 'rotate(180deg)' : 'rotate(0deg)',
                                                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                                            }} 
                                        />
                                    </div>
                                    {expandedMenu === item.id && (
                                        <div style={{ 
                                            paddingLeft: '4rem', 
                                            paddingRight: '1.5rem',
                                            marginTop: '0.5rem', 
                                            marginBottom: '0.5rem',
                                            animation: 'slideDown 0.3s ease'
                                        }}>
                                            {item.submenu.map((sub, idx) => (
                                                <NavLink
                                                    key={idx}
                                                    to={sub.path}
                                                    onClick={onClose}
                                                    style={({ isActive }) => ({
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.5rem',
                                                        padding: '0.625rem 0.875rem',
                                                        marginBottom: '0.25rem',
                                                        fontSize: '0.875rem',
                                                        color: isActive ? 'white' : 'rgba(255,255,255,0.75)',
                                                        cursor: 'pointer',
                                                        textDecoration: 'none',
                                                        fontWeight: isActive ? '700' : '500',
                                                        transition: 'all 0.2s ease',
                                                        borderRadius: '8px',
                                                        backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'transparent'
                                                    })}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.color = 'white';
                                                        e.currentTarget.style.paddingLeft = '1.125rem';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        const isActive = e.currentTarget.classList.contains('active');
                                                        e.currentTarget.style.color = isActive ? 'white' : 'rgba(255,255,255,0.75)';
                                                        e.currentTarget.style.paddingLeft = '0.875rem';
                                                    }}
                                                >
                                                    <Activity size={14} strokeWidth={2.5} />
                                                    {sub.label}
                                                </NavLink>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                                    onClick={onClose}
                                    style={({ isActive }) => ({
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        padding: '1rem 1.5rem',
                                        margin: '0 0.75rem 0.35rem 0.75rem',
                                        color: 'white',
                                        textDecoration: 'none',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                        backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : 'transparent',
                                        borderRadius: '14px',
                                        fontSize: '0.95rem',
                                        fontWeight: isActive ? '700' : '600',
                                        boxShadow: isActive ? '0 6px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255,255,255,0.1)' : 'none'
                                    })}
                                    onMouseEnter={(e) => {
                                        if (!e.currentTarget.classList.contains('active')) {
                                            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.12)';
                                            e.currentTarget.style.transform = 'translateX(6px)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!e.currentTarget.classList.contains('active')) {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                            e.currentTarget.style.transform = 'translateX(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        minWidth: '22px'
                                    }}>
                                        <item.icon size={21} strokeWidth={2.5} />
                                    </div>
                                    <span style={{ letterSpacing: '0.2px' }}>{item.label}</span>
                                </NavLink>
                            )}
                        </div>
                    ))}
                </nav>

                {/* Logout Button */}
                <div style={{ 
                    padding: '1.5rem',
                    borderTop: '1px solid rgba(255,255,255,0.15)',
                    background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.15) 0%, rgba(0, 0, 0, 0.05) 100%)'
                }}>
                    <button 
                        onClick={handleLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.875rem',
                            padding: '1.1rem',
                            width: '100%',
                            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.15) 100%)',
                            border: '2px solid rgba(239, 68, 68, 0.4)',
                            borderRadius: '14px',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: '700',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)',
                            letterSpacing: '0.3px'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.35) 0%, rgba(220, 38, 38, 0.25) 100%)';
                            e.target.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                            e.target.style.transform = 'translateY(-3px)';
                            e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.35)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.15) 100%)';
                            e.target.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.2)';
                        }}
                    >
                        <LogOut size={21} strokeWidth={2.5} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <style>{`
                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                @media (max-width: 1024px) {
                    .sidebar.patient-sidebar {
                        transform: translateX(-100%);
                    }
                    .sidebar.patient-sidebar.open {
                        transform: translateX(0);
                    }
                }
                
                .sidebar-overlay {
                    display: none;
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.6);
                    backdrop-filter: blur(4px);
                    z-index: 999;
                }
                
                .sidebar-overlay.active {
                    display: block;
                }
                
                /* Custom Scrollbar */
                .sidebar nav::-webkit-scrollbar {
                    width: 6px;
                }
                
                .sidebar nav::-webkit-scrollbar-track {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 10px;
                }
                
                .sidebar nav::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 10px;
                }
                
                .sidebar nav::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.3);
                }
            `}</style>
        </>
    );
};

export default Sidebar;
