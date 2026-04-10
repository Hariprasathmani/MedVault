import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Bell, Pill, Heart, TrendingUp, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppointments } from '../context/AppointmentContext';
import api from '../utils/api';
import HealthInsights from '../components/HealthInsights';
import AnalyticsDashboard from '../components/AnalyticsDashboard';

// Icon mapping helper
const iconMap = {
    Calendar: Calendar,
    FileText: FileText,
    Bell: Bell,
    Pill: Pill,
    Heart: Heart,
    TrendingUp: TrendingUp
};

const Dashboard = () => {
    const { user } = useAuth();
    const { appointments, refreshAppointments, loadingData } = useAppointments();
    const navigate = useNavigate();

    const [recordsCount, setRecordsCount] = useState(0);
    const [notificationsCount, setNotificationsCount] = useState(0);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!user) return;
            try {
                const [recordsRes, notifRes] = await Promise.all([
                    api.get('/records/my'),
                    api.get(`/notifications/${user.id}`)
                ]);

                if (recordsRes.data.success) {
                    setRecordsCount(recordsRes.data.data.length);
                }

                if (notifRes.data.success) {
                    const unread = notifRes.data.data.filter(n => !n.read).length;
                    setNotificationsCount(unread);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            }
        };

        if (user?.role === 'patient') {
            fetchDashboardData();
        }
    }, [user]);

    const upcomingCount = appointments.filter(app => {
        const appPatientId = app.patient?.id || app.patientId;
        const status = app.status?.toUpperCase();
        return appPatientId === user?.id && (status === 'PENDING' || status === 'APPROVED' || status === 'CONFIRMED');
    }).length;

    // Calculate active prescriptions
    const activePrescriptionsCount = appointments.reduce((total, app) => {
        const appPatientId = app.patient?.id || app.patientId;
        if (appPatientId === user?.id && app.status?.toLowerCase() === 'completed' && app.consultationDataJson) {
            try {
                const data = JSON.parse(app.consultationDataJson);
                if (data.prescriptions && Array.isArray(data.prescriptions)) {
                    return total + data.prescriptions.length;
                }
            } catch (e) {
                // Ignore parse errors
            }
        }
        return total;
    }, 0);

    const stats = [
        { 
            title: "Upcoming Appointments", 
            value: upcomingCount.toString(), 
            icon: "Calendar", 
            color: "#3b82f6",
            gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            link: "/appointments"
        },
        { 
            title: "Total Medical Records", 
            value: recordsCount.toString(), 
            icon: "FileText", 
            color: "#10b981",
            gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
            link: "/records"
        },
        { 
            title: "Pending Notifications", 
            value: notificationsCount.toString(), 
            icon: "Bell", 
            color: "#f59e0b",
            gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
            link: "/notifications"
        },
        { 
            title: "Active Prescriptions", 
            value: activePrescriptionsCount.toString(), 
            icon: "Pill", 
            color: "#ef4444",
            gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
            link: "/prescriptions"
        }
    ];

    const tabs = [
        { id: 'overview', label: 'Overview', icon: 'Calendar' },
        { id: 'insights', label: 'Health Insights', icon: 'Heart' },
        { id: 'analytics', label: 'Analytics', icon: 'TrendingUp' }
    ];

    const handleCardClick = (link) => {
        console.log('Navigating to:', link);
        navigate(link);
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1600px', margin: '0 auto', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', minHeight: '100vh', borderRadius: '24px', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
            {/* Hero Section with Medical Imagery */}
            <div style={{ marginBottom: '3rem', background: 'white', borderRadius: '28px', padding: '3rem', boxShadow: '0 20px 60px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0', position: 'relative', overflow: 'hidden' }}>
                {/* Background Pattern */}
                <div style={{ position: 'absolute', top: 0, right: 0, width: '400px', height: '400px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 0.05, borderRadius: '50%', transform: 'translate(30%, -30%)' }} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, width: '300px', height: '300px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', opacity: 0.05, borderRadius: '50%', transform: 'translate(-30%, 30%)' }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem', position: 'relative' }}>
                    <div style={{ flex: 1, minWidth: '300px' }}>
                        <div style={{ display: 'inline-block', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '0.5rem 1.25rem', borderRadius: '12px', marginBottom: '1rem', boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)' }}>
                            <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: '700', letterSpacing: '0.5px' }}>🏥 MEDVAULT HEALTH PORTAL</span>
                        </div>
                        <h1 style={{ 
                            fontSize: '2.75rem', 
                            fontWeight: '800', 
                            color: '#1e293b',
                            marginBottom: '1rem',
                            lineHeight: '1.2',
                            letterSpacing: '-0.5px'
                        }}>
                            Welcome Back,<br/>
                            <span style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                {user?.name?.split(' ')[0] || 'User'}
                            </span> 👋
                        </h1>
                        <p style={{ color: '#64748b', fontSize: '1.15rem', fontWeight: '500', lineHeight: '1.6', maxWidth: '500px' }}>
                            Your comprehensive health dashboard. Track appointments, manage records, and stay connected with your healthcare providers.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f0fdf4', padding: '0.75rem 1.25rem', borderRadius: '12px', border: '2px solid #d1fae5' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', animation: 'pulse 2s infinite' }} />
                                <span style={{ color: '#059669', fontWeight: '700', fontSize: '0.9rem' }}>All Systems Active</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#eff6ff', padding: '0.75rem 1.25rem', borderRadius: '12px', border: '2px solid #dbeafe' }}>
                                <span style={{ color: '#2563eb', fontWeight: '700', fontSize: '0.9rem' }}>📅 {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                        </div>
                    </div>
                    
                    {/* Medical Illustration */}
                    <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '280px', height: '280px', borderRadius: '28px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 60px rgba(102, 126, 234, 0.4)', position: 'relative', overflow: 'hidden' }}>
                            {/* Medical Cross Icon */}
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <svg width="140" height="140" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect x="50" y="20" width="40" height="100" rx="8" fill="white" opacity="0.95"/>
                                    <rect x="20" y="50" width="100" height="40" rx="8" fill="white" opacity="0.95"/>
                                    <circle cx="70" cy="70" r="15" fill="#667eea"/>
                                </svg>
                            </div>
                            {/* Decorative Elements */}
                            <div style={{ position: 'absolute', top: '20px', right: '20px', width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '3px solid rgba(255,255,255,0.2)' }} />
                            <div style={{ position: 'absolute', bottom: '20px', left: '20px', width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: '3px solid rgba(255,255,255,0.2)' }} />
                        </div>
                    </div>
                </div>
                
                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={refreshAppointments}
                        disabled={loadingData}
                        style={{
                            padding: '1rem 2rem',
                            borderRadius: '14px',
                            border: 'none',
                            background: loadingData ? '#cbd5e1' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            cursor: loadingData ? 'not-allowed' : 'pointer',
                            fontSize: '1rem',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            boxShadow: loadingData ? 'none' : '0 8px 20px rgba(102, 126, 234, 0.4)',
                            transition: 'all 0.3s ease',
                            opacity: loadingData ? 0.7 : 1,
                            letterSpacing: '0.3px'
                        }}
                        onMouseEnter={(e) => {
                            if (!loadingData) {
                                e.target.style.transform = 'translateY(-3px)';
                                e.target.style.boxShadow = '0 12px 28px rgba(102, 126, 234, 0.5)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.4)';
                        }}
                    >
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M17.5 10C17.5 14.1421 14.1421 17.5 10 17.5C5.85786 17.5 2.5 14.1421 2.5 10C2.5 5.85786 5.85786 2.5 10 2.5" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                            <path d="M17.5 3.75L10 10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        {loadingData ? 'Refreshing...' : 'Refresh Data'}
                    </button>
                </div>
            </div>

            {/* Tab Navigation */}
            <div style={{ 
                display: 'flex', 
                background: 'white', 
                padding: '0.5rem', 
                borderRadius: '16px', 
                marginBottom: '2rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                border: '1px solid #e2e8f0'
            }}>
                {tabs.map(tab => {
                    const Icon = iconMap[tab.icon];
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '0.875rem 1.5rem',
                                borderRadius: '12px',
                                border: 'none',
                                background: activeTab === tab.id ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                color: activeTab === tab.id ? 'white' : '#64748b',
                                fontWeight: activeTab === tab.id ? 600 : 500,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                flex: 1,
                                justifyContent: 'center',
                                transition: 'all 0.3s ease',
                                fontSize: '0.95rem'
                            }}
                            onMouseEnter={(e) => {
                                if (activeTab !== tab.id) {
                                    e.target.style.background = '#f8fafc';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (activeTab !== tab.id) {
                                    e.target.style.background = 'transparent';
                                }
                            }}
                        >
                            <Icon size={18} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <>
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                        gap: '1.5rem', 
                        marginBottom: '2rem' 
                    }}>
                        {stats.map((stat, index) => {
                            const Icon = iconMap[stat.icon];
                            return (
                                <div 
                                    key={index} 
                                    onClick={() => handleCardClick(stat.link)}
                                    style={{
                                        background: 'white',
                                        borderRadius: '20px',
                                        padding: '1.75rem',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                        border: '1px solid #e2e8f0',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-8px)';
                                        e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
                                    }}
                                >
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        right: 0,
                                        width: '150px',
                                        height: '150px',
                                        background: stat.gradient,
                                        opacity: 0.1,
                                        borderRadius: '50%',
                                        transform: 'translate(40%, -40%)'
                                    }} />
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
                                        <div>
                                            <p style={{ 
                                                color: '#64748b', 
                                                fontSize: '0.9rem', 
                                                fontWeight: '500',
                                                marginBottom: '0.75rem'
                                            }}>
                                                {stat.title}
                                            </p>
                                            <h3 style={{ 
                                                fontSize: '2.5rem', 
                                                fontWeight: '700', 
                                                color: '#1e293b',
                                                marginBottom: '0.5rem'
                                            }}>
                                                {stat.value}
                                            </h3>
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem',
                                                color: stat.color,
                                                fontSize: '0.85rem',
                                                fontWeight: '600'
                                            }}>
                                                View Details
                                                <ArrowRight size={14} />
                                            </div>
                                        </div>
                                        <div style={{
                                            width: '60px',
                                            height: '60px',
                                            borderRadius: '16px',
                                            background: stat.gradient,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 8px 16px rgba(0,0,0,0.15)'
                                        }}>
                                            <Icon size={28} color="white" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{
                        background: 'white',
                        borderRadius: '20px',
                        padding: '2rem',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        border: '1px solid #e2e8f0'
                    }}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h2 style={{ 
                                fontSize: '1.5rem', 
                                fontWeight: '700', 
                                color: '#1e293b',
                                marginBottom: '0.5rem'
                            }}>
                                Recent Activity
                            </h2>
                            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                                Track your latest health interactions
                            </p>
                        </div>
                        <div style={{
                            padding: '3rem',
                            textAlign: 'center',
                            color: '#94a3b8',
                            fontSize: '0.95rem'
                        }}>
                            No recent activity to show.
                        </div>
                    </div>
                </>
            )}

            {activeTab === 'insights' && <HealthInsights />}

            {activeTab === 'analytics' && <AnalyticsDashboard />}
        </div>
    );
};

export default Dashboard;
