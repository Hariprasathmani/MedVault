import { useState } from 'react';
import { useAppointments } from '../../context/AppointmentContext';
import { useAuth } from '../../context/AuthContext';
import { Check, X, Calendar, Clock, User, AlertCircle, Video, MapPin, Mail, Phone } from 'lucide-react';

const AppointmentRequests = () => {
    const { appointments, updateAppointmentStatus } = useAppointments();
    const { user } = useAuth();
    const [rejectionModal, setRejectionModal] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');

    const doctorId = user?.id;
    if (!doctorId) return <div>Please log in to view appointment requests.</div>;

    const requests = appointments.filter(app => {
        const appDoctorId = app.doctor?.id || app.doctorId;
        return appDoctorId === doctorId &&
            (app.status?.toLowerCase() === 'pending' ||
                app.status?.toLowerCase() === 'approved' ||
                app.status?.toLowerCase() === 'rejected');
    }).sort((a, b) => new Date(b.appointmentDate || b.date) - new Date(a.appointmentDate || a.date));

    const pendingCount = requests.filter(r => r.status?.toLowerCase() === 'pending').length;
    const approvedCount = requests.filter(r => r.status?.toLowerCase() === 'approved').length;
    const rejectedCount = requests.filter(r => r.status?.toLowerCase() === 'rejected').length;

    const handleApprove = (id) => {
        updateAppointmentStatus(id, 'Approved');
    };

    const handleReject = (e) => {
        e.preventDefault();
        updateAppointmentStatus(rejectionModal.id, 'Rejected', rejectionReason);
        setRejectionModal(null);
        setRejectionReason('');
    };

    return (
        <div style={{ 
            padding: '2.5rem', 
            background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', 
            minHeight: '100vh',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        }}>
            {/* Hero Header */}
            <div style={{ 
                background: 'white', 
                borderRadius: '24px', 
                padding: '2.5rem',
                marginBottom: '2rem',
                boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
                border: '2px solid #e2e8f0',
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
                    transform: 'translate(30%, -30%)' 
                }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem', position: 'relative' }}>
                    <div>
                        <div style={{ 
                            display: 'inline-block', 
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                            padding: '0.5rem 1.25rem', 
                            borderRadius: '12px', 
                            marginBottom: '1rem',
                            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
                        }}>
                            <span style={{ color: 'white', fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.5px' }}>
                                📋 CONSULTATION REQUESTS
                            </span>
                        </div>
                        <h1 style={{ 
                            fontSize: '2.5rem', 
                            fontWeight: '800', 
                            color: '#1e293b',
                            marginBottom: '0.75rem',
                            lineHeight: '1.2',
                            letterSpacing: '-0.5px'
                        }}>
                            Appointment Requests
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem', 
                            fontWeight: '500',
                            maxWidth: '600px'
                        }}>
                            Review and manage incoming consultation requests.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
                            padding: '1.25rem 1.75rem', 
                            borderRadius: '18px',
                            boxShadow: '0 8px 24px rgba(245, 158, 11, 0.3)',
                            minWidth: '110px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.75rem', fontWeight: '600', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Pending
                            </div>
                            <div style={{ color: 'white', fontSize: '2.25rem', fontWeight: '800' }}>
                                {pendingCount}
                            </div>
                        </div>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                            padding: '1.25rem 1.75rem', 
                            borderRadius: '18px',
                            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)',
                            minWidth: '110px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.75rem', fontWeight: '600', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Approved
                            </div>
                            <div style={{ color: 'white', fontSize: '2.25rem', fontWeight: '800' }}>
                                {approvedCount}
                            </div>
                        </div>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', 
                            padding: '1.25rem 1.75rem', 
                            borderRadius: '18px',
                            boxShadow: '0 8px 24px rgba(239, 68, 68, 0.3)',
                            minWidth: '110px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.75rem', fontWeight: '600', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Rejected
                            </div>
                            <div style={{ color: 'white', fontSize: '2.25rem', fontWeight: '800' }}>
                                {rejectedCount}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Requests List */}
            {requests.length === 0 ? (
                <div style={{ 
                    background: 'white',
                    borderRadius: '24px',
                    padding: '4rem 2rem', 
                    textAlign: 'center',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    border: '2px dashed #e2e8f0'
                }}>
                    <div style={{ 
                        width: '80px', 
                        height: '80px', 
                        background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)', 
                        borderRadius: '50%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        margin: '0 auto 1.5rem'
                    }}>
                        <Calendar size={40} color="#94a3b8" />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem' }}>
                        No Appointment Requests
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '400px', margin: '0 auto' }}>
                        You don't have any pending appointment requests at the moment.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {requests.map((req) => {
                        const isPending = req.status?.toLowerCase() === 'pending';
                        const isApproved = req.status?.toLowerCase() === 'approved';
                        const isRejected = req.status?.toLowerCase() === 'rejected';
                        const isVideo = req.consultationType?.toLowerCase() === 'video';
                        
                        return (
                            <div 
                                key={req.id} 
                                style={{ 
                                    background: 'white',
                                    borderRadius: '20px',
                                    padding: '2rem',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                    border: '2px solid #e2e8f0',
                                    display: 'flex',
                                    gap: '2rem',
                                    alignItems: 'center',
                                    transition: 'all 0.3s ease',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(124, 58, 237, 0.15)';
                                    e.currentTarget.style.borderColor = '#7c3aed';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                }}
                            >
                                <div style={{ 
                                    position: 'absolute', 
                                    top: 0, 
                                    right: 0, 
                                    width: '200px', 
                                    height: '200px', 
                                    background: isPending ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : isApproved ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', 
                                    opacity: 0.05, 
                                    borderRadius: '50%', 
                                    transform: 'translate(40%, -40%)' 
                                }} />

                                {/* Patient Avatar */}
                                <div style={{ 
                                    width: '72px', 
                                    height: '72px', 
                                    borderRadius: '18px', 
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center', 
                                    color: 'white',
                                    boxShadow: '0 8px 20px rgba(124, 58, 237, 0.3)',
                                    position: 'relative',
                                    flexShrink: 0
                                }}>
                                    <User size={36} strokeWidth={2.5} />
                                    {isVideo && (
                                        <div style={{
                                            position: 'absolute',
                                            bottom: '-4px',
                                            right: '-4px',
                                            width: '28px',
                                            height: '28px',
                                            background: '#10b981',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            border: '3px solid white'
                                        }}>
                                            <Video size={14} color="white" />
                                        </div>
                                    )}
                                </div>

                                {/* Patient Info */}
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ 
                                        fontSize: '1.35rem', 
                                        fontWeight: '700', 
                                        margin: 0,
                                        color: '#0f172a',
                                        marginBottom: '0.75rem',
                                        letterSpacing: '-0.3px'
                                    }}>
                                        {req.patient?.name || req.patientName || 'Patient'}
                                    </h3>
                                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{ 
                                                width: '36px', 
                                                height: '36px', 
                                                background: '#f1f5f9', 
                                                borderRadius: '10px', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center' 
                                            }}>
                                                <Calendar size={18} color="#7c3aed" />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600' }}>Date</div>
                                                <div style={{ fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>
                                                    {req.appointmentDate || req.date}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{ 
                                                width: '36px', 
                                                height: '36px', 
                                                background: '#f1f5f9', 
                                                borderRadius: '10px', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center' 
                                            }}>
                                                <Clock size={18} color="#7c3aed" />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600' }}>Time</div>
                                                <div style={{ fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>
                                                    {req.timeSlot || req.time}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{ 
                                                width: '36px', 
                                                height: '36px', 
                                                background: '#f1f5f9', 
                                                borderRadius: '10px', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center' 
                                            }}>
                                                {isVideo ? <Video size={18} color="#7c3aed" /> : <MapPin size={18} color="#7c3aed" />}
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600' }}>Type</div>
                                                <div style={{ fontSize: '0.9rem', color: '#475569', fontWeight: '600' }}>
                                                    {req.consultationType || 'In-person'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Status & Actions */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexShrink: 0 }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ 
                                            fontSize: '0.7rem', 
                                            color: '#94a3b8', 
                                            marginBottom: '0.5rem',
                                            textTransform: 'uppercase',
                                            fontWeight: '700',
                                            letterSpacing: '0.5px'
                                        }}>
                                            Status
                                        </div>
                                        <div style={{ 
                                            display: 'inline-flex', 
                                            alignItems: 'center', 
                                            gap: '0.5rem', 
                                            padding: '0.6rem 1.25rem',
                                            borderRadius: '12px',
                                            background: isPending ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' : isApproved ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' : 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                                            fontWeight: '700', 
                                            fontSize: '0.85rem',
                                            color: isPending ? '#92400e' : isApproved ? '#047857' : '#991b1b',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>
                                            {req.status}
                                        </div>
                                    </div>
                                    
                                    {isPending ? (
                                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                                            <button
                                                onClick={() => handleApprove(req.id)}
                                                style={{ 
                                                    padding: '1rem 1.5rem', 
                                                    borderRadius: '14px', 
                                                    border: 'none',
                                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                    color: 'white', 
                                                    cursor: 'pointer',
                                                    fontWeight: '700',
                                                    fontSize: '0.9rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.5rem',
                                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.target.style.transform = 'translateY(-2px)';
                                                    e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.4)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.target.style.transform = 'translateY(0)';
                                                    e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                                                }}
                                                title="Approve"
                                            >
                                                <Check size={20} strokeWidth={2.5} />
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => setRejectionModal(req)}
                                                style={{ 
                                                    padding: '1rem 1.5rem', 
                                                    borderRadius: '14px', 
                                                    border: 'none',
                                                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                                    color: 'white', 
                                                    cursor: 'pointer',
                                                    fontWeight: '700',
                                                    fontSize: '0.9rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '0.5rem',
                                                    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.target.style.transform = 'translateY(-2px)';
                                                    e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.4)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.target.style.transform = 'translateY(0)';
                                                    e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                                                }}
                                                title="Reject"
                                            >
                                                <X size={20} strokeWidth={2.5} />
                                                Reject
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ 
                                            padding: '1rem 1.5rem',
                                            background: '#f8fafc',
                                            borderRadius: '12px',
                                            fontSize: '0.85rem', 
                                            color: '#64748b', 
                                            fontWeight: '600',
                                            fontStyle: 'italic',
                                            maxWidth: '200px'
                                        }}>
                                            {isRejected && req.rejectionReason ? `Reason: ${req.rejectionReason}` : 'Request Resolved'}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Rejection Modal */}
            {rejectionModal && (
                <div style={{
                    position: 'fixed', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', 
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    zIndex: 1000,
                    padding: '1rem'
                }} onClick={() => setRejectionModal(null)}>
                    <div 
                        style={{ 
                            backgroundColor: 'white', 
                            padding: '2.5rem', 
                            borderRadius: '24px', 
                            width: '100%', 
                            maxWidth: '500px',
                            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                            border: '2px solid #e2e8f0'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '1rem', 
                            marginBottom: '1.5rem' 
                        }}>
                            <div style={{
                                width: '56px',
                                height: '56px',
                                background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                                borderRadius: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <AlertCircle size={28} color="#dc2626" strokeWidth={2.5} />
                            </div>
                            <div>
                                <h3 style={{ 
                                    fontSize: '1.5rem', 
                                    fontWeight: '800', 
                                    margin: 0,
                                    color: '#0f172a',
                                    letterSpacing: '-0.3px'
                                }}>
                                    Reject Appointment
                                </h3>
                                <p style={{ 
                                    color: '#64748b', 
                                    fontSize: '0.9rem',
                                    margin: '0.25rem 0 0 0'
                                }}>
                                    Provide a reason for rejection
                                </p>
                            </div>
                        </div>
                        
                        <div style={{ 
                            background: '#f8fafc', 
                            padding: '1.25rem', 
                            borderRadius: '12px', 
                            marginBottom: '1.5rem',
                            border: '1px solid #e2e8f0'
                        }}>
                            <p style={{ 
                                color: '#475569', 
                                fontSize: '0.95rem',
                                margin: 0,
                                lineHeight: '1.6'
                            }}>
                                You are about to reject the appointment request from <strong style={{ color: '#0f172a' }}>{rejectionModal.patient?.name || rejectionModal.patientName || 'Patient'}</strong>. Please provide a clear reason.
                            </p>
                        </div>
                        
                        <form onSubmit={handleReject}>
                            <textarea
                                required
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="e.g., Doctor unavailable, Please book another time slot..."
                                style={{ 
                                    width: '100%', 
                                    padding: '1rem', 
                                    borderRadius: '12px', 
                                    border: '2px solid #e2e8f0', 
                                    minHeight: '120px', 
                                    marginBottom: '1.5rem', 
                                    fontSize: '0.95rem',
                                    fontFamily: 'inherit',
                                    resize: 'vertical',
                                    outline: 'none',
                                    transition: 'border-color 0.3s ease'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                            />
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button 
                                    type="button" 
                                    onClick={() => setRejectionModal(null)}
                                    style={{ 
                                        flex: 1,
                                        padding: '1rem',
                                        borderRadius: '14px',
                                        border: '2px solid #e2e8f0',
                                        background: 'white',
                                        color: '#64748b',
                                        fontWeight: '700',
                                        fontSize: '0.95rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease'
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
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    style={{ 
                                        flex: 1,
                                        padding: '1rem',
                                        borderRadius: '14px',
                                        border: 'none',
                                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                        color: 'white',
                                        fontWeight: '700',
                                        fontSize: '0.95rem',
                                        cursor: 'pointer',
                                        boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.transform = 'translateY(-2px)';
                                        e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.4)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.transform = 'translateY(0)';
                                        e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                                    }}
                                >
                                    Confirm Rejection
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppointmentRequests;
