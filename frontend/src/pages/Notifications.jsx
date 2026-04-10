import { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertCircle, Info, Clock, Check, X, Filter, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Notifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const fetchNotifications = async () => {
            if (!user?.id) return;
            try {
                const response = await api.get(`/notifications/${user.id}`);
                if (response.data.success) {
                    setNotifications(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching notifications", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, [user?.id]);

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
        } catch (error) {
            console.error("Error marking notification as read", error);
        }
    };

    const markAllRead = async () => {
        try {
            const unread = notifications.filter(n => !n.read);
            await Promise.all(unread.map(n => api.put(`/notifications/${n.id}/read`)));
            setNotifications(notifications.map(n => ({ ...n, read: true })));
        } catch (error) {
            console.error("Error marking all as read", error);
        }
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') return !n.read;
        if (filter === 'read') return n.read;
        return true;
    });

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', minHeight: '100vh', borderRadius: '24px' }}>
            <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <Bell size={40} style={{ color: '#667eea' }} />
                        Notifications
                        {unreadCount > 0 && (
                            <span style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white', padding: '0.375rem 0.875rem', borderRadius: '12px', fontSize: '1rem', fontWeight: '700', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)' }}>
                                {unreadCount}
                            </span>
                        )}
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '500' }}>Stay updated with your latest alerts and important updates</p>
                </div>
                {notifications.some(n => !n.read) && (
                    <button onClick={markAllRead} style={{ padding: '1rem 2rem', borderRadius: '14px', border: '2px solid #e2e8f0', background: 'white', color: '#667eea', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', transition: 'all 0.3s ease', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }} onMouseEnter={(e) => { e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'; e.target.style.color = 'white'; e.target.style.borderColor = '#667eea'; e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)'; }} onMouseLeave={(e) => { e.target.style.background = 'white'; e.target.style.color = '#667eea'; e.target.style.borderColor = '#e2e8f0'; e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}>
                        <CheckCircle size={20} />
                        Mark all as read
                    </button>
                )}
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: 'white', padding: '0.5rem', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0' }}>
                {[
                    { id: 'all', label: 'All Notifications', count: notifications.length },
                    { id: 'unread', label: 'Unread', count: unreadCount },
                    { id: 'read', label: 'Read', count: notifications.filter(n => n.read).length }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        style={{
                            flex: 1,
                            padding: '0.875rem 1.5rem',
                            borderRadius: '12px',
                            border: 'none',
                            background: filter === tab.id ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                            color: filter === tab.id ? 'white' : '#64748b',
                            fontWeight: filter === tab.id ? 700 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.3s ease',
                            fontSize: '0.95rem',
                            boxShadow: filter === tab.id ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none'
                        }}
                    >
                        <Filter size={16} />
                        {tab.label}
                        <span style={{
                            background: filter === tab.id ? 'rgba(255,255,255,0.3)' : '#f1f5f9',
                            padding: '0.25rem 0.625rem',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            fontWeight: '700'
                        }}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ background: 'white', borderRadius: '24px', padding: '4rem', textAlign: 'center', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0' }}>
                    <div style={{ width: '80px', height: '80px', margin: '0 auto 1.5rem', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 2s infinite' }}>
                        <Bell size={40} color="white" />
                    </div>
                    <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '600' }}>Loading notifications...</p>
                </div>
            ) : filteredNotifications.length === 0 ? (
                <div style={{ background: 'white', borderRadius: '24px', padding: '4rem', textAlign: 'center', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0' }}>
                    <div style={{
                        width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)', color: '#94a3b8',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem'
                    }}>
                        <Bell size={48} />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.75rem' }}>
                        {filter === 'unread' ? 'No unread notifications' : filter === 'read' ? 'No read notifications' : 'No notifications yet'}
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '1rem' }}>We'll notify you when there's an update regarding your health or appointments.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {filteredNotifications.map(n => (
                        <div key={n.id} style={{
                            background: 'white',
                            borderRadius: '20px',
                            padding: '1.75rem',
                            display: 'flex',
                            gap: '1.25rem',
                            alignItems: 'flex-start',
                            boxShadow: n.read ? '0 2px 8px rgba(0,0,0,0.06)' : '0 8px 24px rgba(102, 126, 234, 0.15)',
                            border: n.read ? '2px solid #f1f5f9' : '2px solid #667eea',
                            transition: 'all 0.3s ease',
                            position: 'relative',
                            overflow: 'hidden'
                        }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(102, 126, 234, 0.2)'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = n.read ? '0 2px 8px rgba(0,0,0,0.06)' : '0 8px 24px rgba(102, 126, 234, 0.15)'; }}>
                            {!n.read && (
                                <div style={{ position: 'absolute', top: 0, left: 0, width: '6px', height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} />
                            )}
                            <div style={{
                                padding: '1rem',
                                borderRadius: '16px',
                                background: n.type === 'SUCCESS' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : n.type === 'WARNING' ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                boxShadow: n.type === 'SUCCESS' ? '0 4px 12px rgba(16, 185, 129, 0.3)' : n.type === 'WARNING' ? '0 4px 12px rgba(245, 158, 11, 0.3)' : '0 4px 12px rgba(102, 126, 234, 0.3)',
                                flexShrink: 0
                            }}>
                                {n.type === 'SUCCESS' ? <CheckCircle size={28} /> : n.type === 'WARNING' ? <AlertCircle size={28} /> : <Info size={28} />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, color: '#1e293b', fontSize: '1.05rem', fontWeight: '600', lineHeight: '1.6', marginBottom: '0.75rem' }}>{n.message}</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#94a3b8', fontWeight: '500' }}>
                                    <Clock size={14} />
                                    {new Date(n.createdAt).toLocaleString()}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                                {!n.read && (
                                    <button
                                        onClick={() => markAsRead(n.id)}
                                        style={{ padding: '0.75rem 1.25rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', border: 'none', color: 'white', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.3s ease', boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)' }}
                                        onMouseEnter={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)'; }}
                                        onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)'; }}
                                    >
                                        <Check size={16} />
                                        Mark read
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
