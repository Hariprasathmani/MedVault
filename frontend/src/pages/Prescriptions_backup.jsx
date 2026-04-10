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
        navigate(link);
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 style={{ 
                            fontSize: '2rem', 
                            fontWeight: '700', 
                            color: '#1e293b',
                            marginBottom: '0.5rem',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            Welcome Back, {user?.name?.split(' ')[0] || 'User'} 👋
                        </h1>
                        <p style={{ color: '#64748b', fontSize: '1rem' }}>
                            Here's what's happening with your health today.
                        </p>
                    </div>
                    <button
                        onClick={refreshAppointments}
                        disabled={loadingData}
                        style={{
                            padding: '0.875rem 1.75rem',
                            borderRadius: '12px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            cursor: loadingData ? 'not-allowed' : 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                            transition: 'all 0.3s ease',
                            opacity: loadingData ? 0.7 : 1
                        }}
                        onMouseEnter={(e) => {
                            if (!loadingData) {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                        }}
                    >
                        {loadingData ? '⟳ Refreshing...' : '↻ Refresh'}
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
