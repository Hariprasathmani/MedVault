import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart, TrendingUp, Users, Calendar, FileText, Star } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const AnalyticsDashboard = () => {
    const { user } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const endpoint = user.role === 'DOCTOR' ? '/analytics/doctor-dashboard' : '/analytics/patient-dashboard';
            const response = await api.get(endpoint);
            if (response.data.success) {
                setAnalytics(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <BarChart3 size={48} color="#7C3AED" style={{ margin: '0 auto 1rem' }} />
                <p>Loading analytics...</p>
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p>Unable to load analytics data.</p>
            </div>
        );
    }

    return (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
            {/* Key Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {user.role === 'DOCTOR' ? (
                    <>
                        <MetricCard
                            icon={<Calendar size={24} />}
                            title="Total Appointments"
                            value={analytics.totalAppointments}
                            color="#3b82f6"
                        />
                        <MetricCard
                            icon={<Users size={24} />}
                            title="Unique Patients"
                            value={analytics.uniquePatients}
                            color="#10b981"
                        />
                        <MetricCard
                            icon={<Star size={24} />}
                            title="Average Rating"
                            value={analytics.averageRating}
                            color="#f59e0b"
                        />
                        <MetricCard
                            icon={<FileText size={24} />}
                            title="Total Feedback"
                            value={analytics.totalFeedbacks}
                            color="#8b5cf6"
                        />
                    </>
                ) : (
                    <>
                        <MetricCard
                            icon={<FileText size={24} />}
                            title="Medical Records"
                            value={analytics.totalRecords}
                            color="#3b82f6"
                        />
                        <MetricCard
                            icon={<Calendar size={24} />}
                            title="Total Appointments"
                            value={analytics.totalAppointments}
                            color="#10b981"
                        />
                        <MetricCard
                            icon={<TrendingUp size={24} />}
                            title="Completed"
                            value={analytics.completedAppointments}
                            color="#f59e0b"
                        />
                        <MetricCard
                            icon={<Users size={24} />}
                            title="Upcoming"
                            value={analytics.healthMetrics?.upcomingAppointments || 0}
                            color="#8b5cf6"
                        />
                    </>
                )}
            </div>

            {/* Charts Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {/* Records by Category (Patient) or Appointments by Status (Doctor) */}
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <PieChart size={20} color="#7C3AED" />
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>
                            {user.role === 'DOCTOR' ? 'Appointments by Status' : 'Records by Category'}
                        </h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {Object.entries(
                            user.role === 'DOCTOR' 
                                ? (analytics.appointmentsByStatus || {})
                                : (analytics.recordsByCategory || {})
                        ).map(([key, value]) => (
                            <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{
                                        width: '12px',
                                        height: '12px',
                                        borderRadius: '50%',
                                        backgroundColor: getStatusColor(key)
                                    }} />
                                    <span style={{ fontSize: '0.9rem', color: '#374151' }}>{key}</span>
                                </div>
                                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1f2937' }}>{value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Monthly Trends (Doctor only) */}
                {user.role === 'DOCTOR' && analytics.monthlyTrends && (
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                            <TrendingUp size={20} color="#10b981" />
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Monthly Trends</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {Object.entries(analytics.monthlyTrends).map(([month, count]) => (
                                <div key={month} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={{ fontSize: '0.85rem', color: '#64748b', minWidth: '80px' }}>
                                        {month.substring(0, 3)}
                                    </span>
                                    <div style={{ flex: 1, height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div
                                            style={{
                                                height: '100%',
                                                backgroundColor: '#10b981',
                                                width: `${Math.max(5, (count / Math.max(...Object.values(analytics.monthlyTrends))) * 100)}%`,
                                                borderRadius: '4px'
                                            }}
                                        />
                                    </div>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 600, minWidth: '30px' }}>{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recent Activity (Patient only) */}
                {user.role === 'PATIENT' && analytics.recentActivity && (
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                            <TrendingUp size={20} color="#8b5cf6" />
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Recent Activity</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '200px', overflowY: 'auto' }}>
                            {analytics.recentActivity.slice(0, 5).map((activity, index) => (
                                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                                    <div style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        backgroundColor: getActionColor(activity.action)
                                    }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.85rem', color: '#374151' }}>
                                            {formatAction(activity.action)}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                            {new Date(activity.timestamp).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const MetricCard = ({ icon, title, value, color }) => (
    <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
        <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: `${color}20`,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
        }}>
            {icon}
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>
            {value}
        </div>
        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
            {title}
        </div>
    </div>
);

const getStatusColor = (status) => {
    const colors = {
        'PENDING': '#f59e0b',
        'APPROVED': '#10b981',
        'COMPLETED': '#3b82f6',
        'CANCELLED': '#ef4444',
        'Prescription': '#8b5cf6',
        'Lab Report': '#10b981',
        'Diagnosis': '#ef4444',
        'Vaccination': '#3b82f6',
        'Imaging': '#f59e0b'
    };
    return colors[status] || '#6b7280';
};

const getActionColor = (action) => {
    const colors = {
        'UPLOAD_RECORD': '#10b981',
        'DELETE_RECORD': '#ef4444',
        'GRANT_ACCESS': '#3b82f6',
        'REVOKE_ACCESS': '#f59e0b'
    };
    return colors[action] || '#6b7280';
};

const formatAction = (action) => {
    const actions = {
        'UPLOAD_RECORD': 'Uploaded medical record',
        'DELETE_RECORD': 'Deleted medical record',
        'GRANT_ACCESS': 'Granted doctor access',
        'REVOKE_ACCESS': 'Revoked doctor access'
    };
    return actions[action] || action;
};

export default AnalyticsDashboard;