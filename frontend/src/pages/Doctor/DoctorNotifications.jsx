import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertCircle, Info, Clock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const DoctorNotifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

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
                top: '8%',
                right: '8%',
                width: '380px',
                height: '380px',
                background: 'radial-gradient(circle, rgba(236, 72, 153, 0.12) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'float 8s ease-in-out infinite',
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '8%',
                left: '8%',
                width: '350px',
                height: '350px',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'float 10s ease-in-out infinite reverse',
                pointerEvents: 'none'
            }} />

            {/* Header */}
            <header style={{ 
                marginBottom: '2.5rem', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '1.5rem',
                position: 'relative',
                zIndex: 1
            }}>
                <div style={{
                    background: 'white',
                    padding: '2.5rem 3rem',
                    borderRadius: '28px',
                    boxShadow: '0 20px 60px rgba(236, 72, 153, 0.15)',
                    border: '2px solid rgba(236, 72, 153, 0.2)',
                    flex: 1,
                    minWidth: '300px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '400px',
                        height: '400px',
                        background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
                        opacity: 0.05,
                        borderRadius: '50%',
                        transform: 'translate(35%, -35%)'
                    }} />
                    
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ 
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)', 
                            padding: '0.75rem 1.5rem', 
                            borderRadius: '16px', 
                            marginBottom: '1.25rem',
                            boxShadow: '0 8px 20px rgba(236, 72, 153, 0.35)'
                        }}>
                            <Bell size={22} color="white" strokeWidth={2.5} />
                            <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: '800', letterSpacing: '1px' }}>
                                NOTIFICATIONS
                            </span>
                        </div>
                        <h1 style={{ 
                            fontSize: '2.75rem', 
                            fontWeight: '900',
                            color: '#1e293b',
                            marginBottom: '0.75rem',
                            lineHeight: '1.1',
                            letterSpacing: '-1px',
                            background: 'linear-gradient(135deg, #1e293b 0%, #ec4899 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text'
                        }}>
                            Stay Updated
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.15rem',
                            fontWeight: '500',
                            margin: 0
                        }}>
                            New appointment requests and system alerts. Never miss an update! 🔔
                        </p>
                    </div>
                </div>
                
                {notifications.some(n => !n.read) && (
                    <button 
                        onClick={markAllRead} 
                        style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            gap: '0.875rem',
                            padding: '1.25rem 2rem',
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            border: 'none',
                            borderRadius: '18px',
                            color: 'white',
                            fontSize: '1.05rem',
                            fontWeight: '800',
                            cursor: 'pointer',
                            boxShadow: '0 10px 30px rgba(16, 185, 129, 0.4)',
                            transition: 'all 0.3s ease',
                            letterSpacing: '0.3px',
                            minWidth: '240px'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-3px)';
                            e.target.style.boxShadow = '0 15px 40px rgba(16, 185, 129, 0.5)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = '0 10px 30px rgba(16, 185, 129, 0.4)';
                        }}
                    >
                        <CheckCircle2 size={22} strokeWidth={2.5} />
                        Mark All as Read
                    </button>
                )}
            </header>

            {loading ? (
                <div style={{
                    background: 'white',
                    padding: '5rem 3rem',
                    textAlign: 'center',
                    borderRadius: '28px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                    border: '2px solid rgba(226, 232, 240, 0.8)',
                    position: 'relative',
                    zIndex: 1
                }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        margin: '0 auto 2rem',
                        borderRadius: '50%',
                        border: '6px solid #f1f5f9',
                        borderTopColor: '#ec4899',
                        animation: 'spin 1s linear infinite'
                    }} />
                    <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '600' }}>
                        Loading your notifications...
                    </p>
                </div>
            ) : notifications.length === 0 ? (
                <div style={{
                    background: 'white',
                    borderRadius: '28px',
                    padding: '5rem 3rem',
                    textAlign: 'center',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                    border: '3px dashed #e0e7ff',
                    position: 'relative',
                    overflow: 'hidden',
                    zIndex: 1
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '400px',
                        height: '400px',
                        background: 'radial-gradient(circle, rgba(236, 72, 153, 0.08) 0%, transparent 70%)',
                        borderRadius: '50%',
                        pointerEvents: 'none'
                    }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{
                            width: '120px',
                            height: '120px',
                            margin: '0 auto 2rem',
                            background: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)',
                            borderRadius: '30px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 10px 30px rgba(236, 72, 153, 0.2)'
                        }}>
                            <Bell size={60} color="#ec4899" strokeWidth={2} />
                        </div>
                        <h3 style={{ 
                            fontSize: '2rem', 
                            fontWeight: '800', 
                            color: '#1e293b', 
                            marginBottom: '1rem',
                            letterSpacing: '-0.5px'
                        }}>
                            All Caught Up!
                        </h3>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem',
                            fontWeight: '500',
                            maxWidth: '400px',
                            margin: '0 auto'
                        }}>
                            You have no new notifications at the moment. Check back later for updates! ✨
                        </p>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'relative', zIndex: 1 }}>
                    {notifications.map((notif) => (
                        <div
                            key={notif.id}
                            style={{
                                background: 'white',
                                padding: '2rem',
                                display: 'flex',
                                gap: '1.5rem',
                                borderRadius: '24px',
                                boxShadow: !notif.read 
                                    ? '0 10px 40px rgba(236, 72, 153, 0.15)' 
                                    : '0 4px 20px rgba(0,0,0,0.06)',
                                border: !notif.read 
                                    ? '2px solid rgba(236, 72, 153, 0.3)' 
                                    : '2px solid rgba(226, 232, 240, 0.8)',
                                transition: 'all 0.3s ease',
                                cursor: 'pointer',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = !notif.read 
                                    ? '0 15px 50px rgba(236, 72, 153, 0.25)' 
                                    : '0 10px 30px rgba(0,0,0,0.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = !notif.read 
                                    ? '0 10px 40px rgba(236, 72, 153, 0.15)' 
                                    : '0 4px 20px rgba(0,0,0,0.06)';
                            }}
                        >
                            {!notif.read && (
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '6px',
                                    height: '100%',
                                    background: 'linear-gradient(180deg, #ec4899 0%, #f43f5e 100%)'
                                }} />
                            )}
                            
                            <div style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '18px',
                                background: notif.type === 'SUCCESS' 
                                    ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' 
                                    : notif.type === 'WARNING' 
                                    ? 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)' 
                                    : 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: notif.type === 'SUCCESS' 
                                    ? '0 6px 16px rgba(16, 185, 129, 0.3)' 
                                    : notif.type === 'WARNING' 
                                    ? '0 6px 16px rgba(245, 158, 11, 0.3)' 
                                    : '0 6px 16px rgba(6, 182, 212, 0.3)',
                                flexShrink: 0
                            }}>
                                {notif.type === 'SUCCESS' ? (
                                    <CheckCircle size={30} color="#059669" strokeWidth={2.5} />
                                ) : notif.type === 'WARNING' ? (
                                    <AlertCircle size={30} color="#d97706" strokeWidth={2.5} />
                                ) : (
                                    <Bell size={30} color="#0891b2" strokeWidth={2.5} />
                                )}
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                    <p style={{ 
                                        margin: 0, 
                                        fontSize: '1.05rem', 
                                        fontWeight: !notif.read ? '800' : '600', 
                                        color: '#1e293b',
                                        lineHeight: '1.5',
                                        letterSpacing: '-0.2px'
                                    }}>
                                        {notif.message}
                                    </p>
                                    {!notif.read && (
                                        <button
                                            onClick={() => markAsRead(notif.id)}
                                            style={{ 
                                                background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)', 
                                                border: 'none', 
                                                color: 'white', 
                                                fontSize: '0.85rem', 
                                                fontWeight: '800', 
                                                cursor: 'pointer',
                                                padding: '0.5rem 1rem',
                                                borderRadius: '10px',
                                                boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)',
                                                transition: 'all 0.3s ease',
                                                letterSpacing: '0.3px',
                                                flexShrink: 0,
                                                marginLeft: '1rem'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.transform = 'translateY(-2px)';
                                                e.target.style.boxShadow = '0 6px 16px rgba(236, 72, 153, 0.4)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.transform = 'translateY(0)';
                                                e.target.style.boxShadow = '0 4px 12px rgba(236, 72, 153, 0.3)';
                                            }}
                                        >
                                            Mark Read
                                        </button>
                                    )}
                                </div>
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.625rem',
                                    fontSize: '0.9rem', 
                                    color: '#94a3b8',
                                    fontWeight: '600'
                                }}>
                                    <Clock size={16} strokeWidth={2.5} />
                                    {new Date(notif.createdAt).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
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
                
                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }
            `}</style>
        </div>
    );
};

export default DoctorNotifications;
