import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Calendar, Users, Smartphone, TrendingUp, LogOut, X, Heart, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DoctorSidebar = ({ isOpen, onClose }) => {
    const { logout } = useAuth();
    const [expandedMenu, setExpandedMenu] = React.useState('patient-portal');

    const menuItems = [
        { path: '/doctor/dashboard', icon: Home, label: 'Dashboard' },
        { 
            path: '/doctor/appointments', 
            icon: Calendar, 
            label: 'Patient Portal',
            id: 'patient-portal',
            submenu: [
                { path: '/doctor/patients', label: 'Overview' },
                { path: '/doctor/consultations', label: 'Start of Care' },
                { path: '/doctor/shared-records', label: 'Medical Records' }
            ]
        },
        { path: '/doctor/availability', icon: Smartphone, label: 'Mobile App' },
        { path: '/doctor/requests', icon: Users, label: 'Employees' },
        { path: '/doctor/appointments', icon: TrendingUp, label: 'Leads' }
    ];

    const toggleSubmenu = (menuId) => {
        setExpandedMenu(expandedMenu === menuId ? null : menuId);
    };

    return (
        <>
            <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={onClose}></div>
            <aside className={`sidebar doctor-sidebar ${isOpen ? 'open' : ''}`} style={{
                background: 'linear-gradient(180deg, #5B21B6 0%, #7C3AED 100%)',
                color: 'white',
                width: '280px',
                height: '100vh',
                position: 'fixed',
                left: 0,
                top: 0,
                zIndex: 1000,
                transition: 'transform 0.3s ease'
            }}>
                <div className="sidebar-header" style={{ 
                    padding: '2rem 1.5rem',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Heart size={24} fill="white" color="white" />
                        </div>
                        <h2 style={{ 
                            fontSize: '1.5rem', 
                            fontWeight: '700',
                            margin: 0,
                            color: 'white'
                        }}>
                            Heart IQ
                        </h2>
                    </div>
                    <button className="close-btn" onClick={onClose} style={{ 
                        color: 'white',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'none'
                    }}>
                        <X size={24} />
                    </button>
                </div>

                <nav className="sidebar-nav" style={{ padding: '1.5rem 0' }}>
                    {menuItems.map((item) => (
                        <div key={item.path}>
                            {item.submenu ? (
                                <>
                                    <div
                                        onClick={() => toggleSubmenu(item.id)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '1rem',
                                            padding: '0.875rem 1.5rem',
                                            color: 'white',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            backgroundColor: expandedMenu === item.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                                            fontSize: '0.95rem',
                                            fontWeight: '400'
                                        }}
                                    >
                                        <item.icon size={20} />
                                        <span style={{ flex: 1 }}>{item.label}</span>
                                        <ChevronDown 
                                            size={16} 
                                            style={{ 
                                                transform: expandedMenu === item.id ? 'rotate(180deg)' : 'rotate(0deg)',
                                                transition: 'transform 0.2s'
                                            }} 
                                        />
                                    </div>
                                    {expandedMenu === item.id && (
                                        <div style={{ paddingLeft: '3.5rem', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
                                            {item.submenu.map((sub, idx) => (
                                                <NavLink
                                                    key={idx}
                                                    to={sub.path}
                                                    onClick={onClose}
                                                    style={({ isActive }) => ({
                                                        display: 'block',
                                                        padding: '0.5rem 0',
                                                        fontSize: '0.875rem',
                                                        color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                                                        cursor: 'pointer',
                                                        textDecoration: 'none',
                                                        fontWeight: isActive ? '600' : '400',
                                                        transition: 'color 0.2s'
                                                    })}
                                                >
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
                                        padding: '0.875rem 1.5rem',
                                        color: 'white',
                                        textDecoration: 'none',
                                        transition: 'all 0.2s',
                                        backgroundColor: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                                        borderLeft: isActive ? '4px solid white' : '4px solid transparent',
                                        fontSize: '0.95rem',
                                        fontWeight: isActive ? '600' : '400'
                                    })}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </NavLink>
                            )}
                        </div>
                    ))}
                </nav>

                <div style={{ 
                    position: 'absolute', 
                    bottom: '2rem', 
                    left: '1.5rem', 
                    right: '1.5rem' 
                }}>
                    <button 
                        className="logout-btn" 
                        onClick={logout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            padding: '0.875rem 1rem',
                            width: '100%',
                            background: 'rgba(255,255,255,0.1)',
                            border: 'none',
                            borderRadius: '12px',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
                        onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.1)'}
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <style>{`
                @media (max-width: 1024px) {
                    .sidebar.doctor-sidebar {
                        transform: translateX(-100%);
                    }
                    .sidebar.doctor-sidebar.open {
                        transform: translateX(0);
                    }
                    .close-btn {
                        display: block !important;
                    }
                }
                .sidebar-overlay {
                    display: none;
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    z-index: 999;
                }
                .sidebar-overlay.active {
                    display: block;
                }
            `}</style>
        </>
    );
};

export default DoctorSidebar;
