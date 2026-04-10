import React, { useState } from 'react';
import { useAppointments } from '../context/AppointmentContext';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, XCircle, FileText, Star, MessageSquare, Video, User, MapPin, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

const MyAppointments = () => {
    const { user } = useAuth();
    const { appointments, updateAppointmentStatus, submitFeedback, feedback, refreshAppointments, loadingData } = useAppointments();

    const [selectedFeedbackApp, setSelectedFeedbackApp] = useState(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [summaryModal, setSummaryModal] = useState(null);
    const [rescheduleModal, setRescheduleModal] = useState(null);
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const myApps = appointments.filter(app => {
        const appPatientId = app.patient?.id || app.patientId;
        return appPatientId === user?.id;
    }).sort((a, b) => new Date(b.appointmentDate || b.date) - new Date(a.appointmentDate || a.date));

    const filteredApps = filterStatus === 'all' ? myApps : myApps.filter(app => {
        if (filterStatus === 'upcoming') return app.status === 'APPROVED' || app.status === 'PENDING';
        if (filterStatus === 'completed') return app.status === 'COMPLETED';
        if (filterStatus === 'cancelled') return app.status === 'REJECTED';
        return true;
    });

    const getStatusInfo = (status) => {
        const statusMap = {
            'PENDING': { label: 'Pending', color: '#f59e0b', bg: '#fef3c7', icon: Clock },
            'APPROVED': { label: 'Approved', color: '#10b981', bg: '#d1fae5', icon: CheckCircle },
            'COMPLETED': { label: 'Completed', color: '#6366f1', bg: '#e0e7ff', icon: CheckCircle },
            'REJECTED': { label: 'Cancelled', color: '#ef4444', bg: '#fee2e2', icon: XCircle }
        };
        return statusMap[status] || statusMap['PENDING'];
    };

    const handleCancel = (id) => {
        if (window.confirm("Are you sure you want to cancel this appointment?")) {
            updateAppointmentStatus(id, 'REJECTED');
        }
    };

    const handleFeedbackSubmit = (e) => {
        e.preventDefault();
        if (rating === 0) {
            alert('Please select a rating.');
            return;
        }

        submitFeedback({
            appointmentId: selectedFeedbackApp.id,
            doctorId: selectedFeedbackApp.doctor?.id || selectedFeedbackApp.doctorId,
            patientId: user?.id,
            patientName: user?.name || 'User',
            rating,
            comment,
            date: new Date().toISOString().split('T')[0]
        });

        alert('Thank you for your feedback!');
        setSelectedFeedbackApp(null);
        setRating(0);
        setComment('');
    };

    const hasFeedback = (appId) => feedback.some(f => f.appointmentId === appId);

    const handleReschedule = async (e) => {
        e.preventDefault();
        
        if (!newDate || !newTime) {
            alert('Please select both date and time');
            return;
        }

        try {
            const response = await fetch(`http://localhost:8080/api/patient/appointments/${rescheduleModal.id}/reschedule`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('medvault_user')).token}`
                },
                body: JSON.stringify({
                    appointmentDate: newDate,
                    timeSlot: newTime,
                    status: 'PENDING'
                })
            });

            if (response.ok) {
                alert('Appointment rescheduled successfully! Waiting for doctor approval.');
                setRescheduleModal(null);
                setNewDate('');
                setNewTime('');
                refreshAppointments();
            } else {
                alert('Failed to reschedule appointment. Please try again.');
            }
        } catch (error) {
            console.error('Reschedule error:', error);
            alert('Failed to reschedule appointment. Please try again.');
        }
    };

    const upcomingCount = myApps.filter(a => a.status === 'APPROVED' || a.status === 'PENDING').length;
    const completedCount = myApps.filter(a => a.status === 'COMPLETED').length;
    const cancelledCount = myApps.filter(a => a.status === 'REJECTED').length;

    return (
        <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh', padding: '2rem', margin: '-2rem' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

                {/* Header Section */}
                <div style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '24px',
                    padding: '2.5rem',
                    marginBottom: '2rem',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '20px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)'
                            }}>
                                <Calendar size={32} color="white" />
                            </div>
                            <div>
                                <h1 style={{
                                    fontSize: '2.5rem',
                                    fontWeight: 800,
                                    margin: 0,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    letterSpacing: '-0.02em'
                                }}>
                                    My Appointments
                                </h1>
                                <p style={{ color: '#64748b', fontSize: '1rem', margin: '0.25rem 0 0 0', fontWeight: 500 }}>
                                    Manage your scheduled visits and consultations
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={refreshAppointments}
                            disabled={loadingData}
                            style={{
                                padding: '0.75rem 1.5rem',
                                borderRadius: '16px',
                                border: 'none',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                fontWeight: 700,
                                cursor: loadingData ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                                transition: 'all 0.3s ease',
                                opacity: loadingData ? 0.6 : 1
                            }}
                            onMouseEnter={(e) => !loadingData && (e.currentTarget.style.transform = 'translateY(-2px)')}
                            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                        >
                            <RefreshCw size={18} style={{ animation: loadingData ? 'spin 1s linear infinite' : 'none' }} />
                            Refresh
                        </button>
                    </div>

                    {/* Stats Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div style={{
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            borderRadius: '16px',
                            padding: '1.5rem',
                            color: 'white',
                            boxShadow: '0 4px 16px rgba(16, 185, 129, 0.3)'
                        }}>
                            <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem', fontWeight: 600 }}>Upcoming</div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{upcomingCount}</div>
                        </div>
                        <div style={{
                            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                            borderRadius: '16px',
                            padding: '1.5rem',
                            color: 'white',
                            boxShadow: '0 4px 16px rgba(99, 102, 241, 0.3)'
                        }}>
                            <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem', fontWeight: 600 }}>Completed</div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{completedCount}</div>
                        </div>
                        <div style={{
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            borderRadius: '16px',
                            padding: '1.5rem',
                            color: 'white',
                            boxShadow: '0 4px 16px rgba(239, 68, 68, 0.3)'
                        }}>
                            <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem', fontWeight: 600 }}>Cancelled</div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{cancelledCount}</div>
                        </div>
                        <div style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: '16px',
                            padding: '1.5rem',
                            color: 'white',
                            boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)'
                        }}>
                            <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem', fontWeight: 600 }}>Total</div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{myApps.length}</div>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '20px',
                    padding: '0.5rem',
                    marginBottom: '2rem',
                    display: 'inline-flex',
                    gap: '0.5rem',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.3)'
                }}>
                    {[
                        { key: 'all', label: 'All', count: myApps.length, color: '#667eea' },
                        { key: 'upcoming', label: 'Upcoming', count: upcomingCount, color: '#10b981' },
                        { key: 'completed', label: 'Completed', count: completedCount, color: '#6366f1' },
                        { key: 'cancelled', label: 'Cancelled', count: cancelledCount, color: '#ef4444' }
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setFilterStatus(tab.key)}
                            style={{
                                padding: '0.75rem 1.5rem',
                                border: 'none',
                                borderRadius: '16px',
                                background: filterStatus === tab.key ? `linear-gradient(135deg, ${tab.color} 0%, ${tab.color}dd 100%)` : 'transparent',
                                color: filterStatus === tab.key ? 'white' : '#64748b',
                                fontWeight: 700,
                                fontSize: '0.95rem',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: filterStatus === tab.key ? `0 4px 12px ${tab.color}40` : 'none',
                                transform: filterStatus === tab.key ? 'translateY(-2px)' : 'none'
                            }}
                        >
                            {tab.label} ({tab.count})
                        </button>
                    ))}
                </div>

                {/* Appointments List */}
                {filteredApps.length === 0 ? (
                    <div style={{
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: '24px',
                        padding: '4rem',
                        textAlign: 'center',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                        border: '1px solid rgba(255, 255, 255, 0.3)'
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 1.5rem',
                            opacity: 0.2
                        }}>
                            <Calendar size={40} color="white" />
                        </div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>
                            No Appointments Found
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '1rem' }}>
                            {filterStatus === 'all' ? 'Book your first appointment to get started.' : `No ${filterStatus} appointments.`}
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        {filteredApps.map(app => {
                            const statusInfo = getStatusInfo(app.status);
                            const StatusIcon = statusInfo.icon;
                            const doctorName = app.doctor?.name || 'Unknown Doctor';
                            const specialty = app.doctor?.doctorProfile?.specialty || 'General Physician';

                            return (
                                <div
                                    key={app.id}
                                    style={{
                                        background: 'rgba(255, 255, 255, 0.95)',
                                        backdropFilter: 'blur(20px)',
                                        borderRadius: '24px',
                                        padding: '2rem',
                                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                                        border: '1px solid rgba(255, 255, 255, 0.3)',
                                        transition: 'all 0.3s ease',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-4px)';
                                        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)';
                                    }}
                                >
                                    {/* Status Badge */}
                                    <div style={{
                                        position: 'absolute',
                                        top: '1.5rem',
                                        right: '1.5rem',
                                        padding: '0.6rem 1.2rem',
                                        borderRadius: '12px',
                                        background: statusInfo.bg,
                                        color: statusInfo.color,
                                        fontSize: '0.85rem',
                                        fontWeight: 700,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        boxShadow: `0 2px 8px ${statusInfo.color}30`
                                    }}>
                                        <StatusIcon size={16} />
                                        {statusInfo.label}
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: '2rem', alignItems: 'start' }}>
                                        {/* Doctor Avatar */}
                                        <div style={{
                                            width: '80px',
                                            height: '80px',
                                            borderRadius: '20px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            fontSize: '2rem',
                                            fontWeight: 800,
                                            boxShadow: '0 8px 16px rgba(102, 126, 234, 0.3)'
                                        }}>
                                            {doctorName.charAt(0)}
                                        </div>

                                        {/* Appointment Details */}
                                        <div>
                                            <h3 style={{
                                                fontSize: '1.5rem',
                                                fontWeight: 800,
                                                color: '#1e293b',
                                                marginBottom: '0.5rem',
                                                letterSpacing: '-0.01em'
                                            }}>
                                                Dr. {doctorName}
                                            </h3>
                                            <p style={{ fontSize: '1rem', color: '#64748b', marginBottom: '1.5rem', fontWeight: 600 }}>
                                                {specialty}
                                            </p>

                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                                <div style={{
                                                    background: '#f8fafc',
                                                    borderRadius: '12px',
                                                    padding: '1rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.75rem'
                                                }}>
                                                    <div style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        borderRadius: '10px',
                                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <Calendar size={20} color="white" />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                            Date
                                                        </div>
                                                        <div style={{ fontSize: '0.95rem', color: '#1e293b', fontWeight: 700 }}>
                                                            {new Date(app.appointmentDate || app.date).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric'
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{
                                                    background: '#f8fafc',
                                                    borderRadius: '12px',
                                                    padding: '1rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.75rem'
                                                }}>
                                                    <div style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        borderRadius: '10px',
                                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <Clock size={20} color="white" />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                            Time
                                                        </div>
                                                        <div style={{ fontSize: '0.95rem', color: '#1e293b', fontWeight: 700 }}>
                                                            {app.timeSlot || app.time}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{
                                                    background: '#f8fafc',
                                                    borderRadius: '12px',
                                                    padding: '1rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.75rem'
                                                }}>
                                                    <div style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        borderRadius: '10px',
                                                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        {app.consultationType === 'Video' ? <Video size={20} color="white" /> : <User size={20} color="white" />}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                            Type
                                                        </div>
                                                        <div style={{ fontSize: '0.95rem', color: '#1e293b', fontWeight: 700 }}>
                                                            {app.consultationType || 'In-person'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {app.reason && (
                                                <div style={{
                                                    background: '#fef3c7',
                                                    borderRadius: '12px',
                                                    padding: '1rem',
                                                    borderLeft: '4px solid #f59e0b',
                                                    marginTop: '1rem'
                                                }}>
                                                    <div style={{ fontSize: '0.75rem', color: '#92400e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                                                        Reason for Visit
                                                    </div>
                                                    <div style={{ fontSize: '0.95rem', color: '#78350f', fontWeight: 500 }}>
                                                        {app.reason}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Action Buttons */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '140px' }}>
                                            {app.status === 'COMPLETED' && (
                                                <>
                                                    <button
                                                        onClick={() => {
                                                            try {
                                                                const consultationData = JSON.parse(app.consultationDataJson);
                                                                setSummaryModal({ ...app, consultationData });
                                                            } catch (error) {
                                                                alert('No consultation summary available');
                                                            }
                                                        }}
                                                        style={{
                                                            padding: '0.75rem 1.25rem',
                                                            borderRadius: '12px',
                                                            border: 'none',
                                                            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                                                            color: 'white',
                                                            fontWeight: 700,
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: '0.5rem',
                                                            fontSize: '0.9rem',
                                                            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                                                            transition: 'all 0.3s ease'
                                                        }}
                                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                                    >
                                                        <FileText size={16} />
                                                        Summary
                                                    </button>
                                                    {!hasFeedback(app.id) && (
                                                        <button
                                                            onClick={() => setSelectedFeedbackApp(app)}
                                                            style={{
                                                                padding: '0.75rem 1.25rem',
                                                                borderRadius: '12px',
                                                                border: 'none',
                                                                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                                                color: 'white',
                                                                fontWeight: 700,
                                                                cursor: 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                gap: '0.5rem',
                                                                fontSize: '0.9rem',
                                                                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                                                                transition: 'all 0.3s ease'
                                                            }}
                                                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                                        >
                                                            <Star size={16} />
                                                            Rate Visit
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                            {(app.status === 'PENDING' || app.status === 'APPROVED') && (
                                                <button
                                                    onClick={() => handleCancel(app.id)}
                                                    style={{
                                                        padding: '0.75rem 1.25rem',
                                                        borderRadius: '12px',
                                                        border: 'none',
                                                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                                        color: 'white',
                                                        fontWeight: 700,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        fontSize: '0.9rem',
                                                        boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                                                        transition: 'all 0.3s ease'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                                >
                                                    <XCircle size={16} />
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* Feedback Modal */}
            {selectedFeedbackApp && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.7)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '2rem'
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '24px',
                        padding: '2.5rem',
                        maxWidth: '500px',
                        width: '100%',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
                    }}>
                        <h2 style={{
                            fontSize: '1.75rem',
                            fontWeight: 800,
                            marginBottom: '0.5rem',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            Rate Your Visit
                        </h2>
                        <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '0.95rem' }}>
                            How was your experience with Dr. {selectedFeedbackApp.doctor?.name || 'Unknown'}?
                        </p>

                        <form onSubmit={handleFeedbackSubmit}>
                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 700, color: '#1e293b' }}>
                                    Rating
                                </label>
                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: '0.5rem',
                                                transition: 'all 0.2s ease'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                        >
                                            <Star
                                                size={40}
                                                fill={star <= rating ? '#f59e0b' : 'none'}
                                                color={star <= rating ? '#f59e0b' : '#cbd5e1'}
                                                strokeWidth={2}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 700, color: '#1e293b' }}>
                                    Comments (Optional)
                                </label>
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Share your experience..."
                                    rows={4}
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        border: '2px solid #e2e8f0',
                                        fontSize: '0.95rem',
                                        fontFamily: 'inherit',
                                        resize: 'vertical',
                                        transition: 'border-color 0.3s ease'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = '#667eea'}
                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    type="submit"
                                    style={{
                                        flex: 1,
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        border: 'none',
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        color: 'white',
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        cursor: 'pointer',
                                        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    Submit Feedback
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedFeedbackApp(null);
                                        setRating(0);
                                        setComment('');
                                    }}
                                    style={{
                                        flex: 1,
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        border: '2px solid #e2e8f0',
                                        background: 'white',
                                        color: '#64748b',
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = '#cbd5e1';
                                        e.currentTarget.style.background = '#f8fafc';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#e2e8f0';
                                        e.currentTarget.style.background = 'white';
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Summary Modal */}
            {summaryModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.7)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '2rem',
                    overflowY: 'auto'
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '24px',
                        padding: '2.5rem',
                        maxWidth: '700px',
                        width: '100%',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
                            <div>
                                <h2 style={{
                                    fontSize: '1.75rem',
                                    fontWeight: 800,
                                    marginBottom: '0.5rem',
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    Consultation Summary
                                </h2>
                                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                                    Dr. {summaryModal.doctor?.name || 'Unknown'} • {new Date(summaryModal.appointmentDate).toLocaleDateString()}
                                </p>
                            </div>
                            <button
                                onClick={() => setSummaryModal(null)}
                                style={{
                                    background: '#f1f5f9',
                                    border: 'none',
                                    borderRadius: '12px',
                                    width: '40px',
                                    height: '40px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = '#e2e8f0'}
                                onMouseLeave={(e) => e.currentTarget.style.background = '#f1f5f9'}
                            >
                                <XCircle size={20} color="#64748b" />
                            </button>
                        </div>

                        {summaryModal.consultationData?.diagnosis && (
                            <div style={{
                                background: '#fef3c7',
                                borderRadius: '16px',
                                padding: '1.5rem',
                                marginBottom: '1.5rem',
                                borderLeft: '4px solid #f59e0b'
                            }}>
                                <div style={{ fontSize: '0.75rem', color: '#92400e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                    Diagnosis
                                </div>
                                <div style={{ fontSize: '1.05rem', color: '#78350f', fontWeight: 600 }}>
                                    {summaryModal.consultationData.diagnosis}
                                </div>
                            </div>
                        )}

                        {summaryModal.consultationData?.notes && (
                            <div style={{
                                background: '#e0e7ff',
                                borderRadius: '16px',
                                padding: '1.5rem',
                                marginBottom: '1.5rem',
                                borderLeft: '4px solid #6366f1'
                            }}>
                                <div style={{ fontSize: '0.75rem', color: '#3730a3', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                    Doctor's Notes
                                </div>
                                <div style={{ fontSize: '1rem', color: '#4338ca', lineHeight: '1.6' }}>
                                    {summaryModal.consultationData.notes}
                                </div>
                            </div>
                        )}

                        {summaryModal.consultationData?.prescriptions && summaryModal.consultationData.prescriptions.length > 0 && (
                            <div style={{
                                background: '#d1fae5',
                                borderRadius: '16px',
                                padding: '1.5rem',
                                borderLeft: '4px solid #10b981'
                            }}>
                                <div style={{ fontSize: '0.75rem', color: '#065f46', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                                    Prescriptions
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {summaryModal.consultationData.prescriptions.map((p, idx) => (
                                        <div key={idx} style={{
                                            background: 'white',
                                            borderRadius: '12px',
                                            padding: '1.25rem',
                                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
                                        }}>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>
                                                {p.medicine}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem' }}>
                                                <strong>Dosage:</strong> {p.dosage}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem' }}>
                                                <strong>Frequency:</strong> {p.frequency}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                                                <strong>Duration:</strong> {p.duration}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button
                            onClick={() => setSummaryModal(null)}
                            style={{
                                width: '100%',
                                padding: '1rem',
                                borderRadius: '12px',
                                border: 'none',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                fontWeight: 700,
                                fontSize: '1rem',
                                cursor: 'pointer',
                                marginTop: '2rem',
                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default MyAppointments;
