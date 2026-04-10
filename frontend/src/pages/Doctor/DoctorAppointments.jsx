import { Link } from 'react-router-dom';
import { useAppointments } from '../../context/AppointmentContext';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Clock, User, Video, MapPin, Check, ArrowRight, Activity, Stethoscope } from 'lucide-react';

const DoctorAppointments = () => {
    const { appointments } = useAppointments();
    const { user } = useAuth();

    const doctorId = user?.id;
    if (!doctorId) return <div>Please log in to view appointments.</div>;

    const docApps = appointments.filter(app => {
        const appDoctorId = app.doctor?.id || app.doctorId;
        const status = app.status?.toUpperCase();
        return appDoctorId === doctorId && (status === 'APPROVED' || status === 'COMPLETED');
    }).sort((a, b) => new Date(a.appointmentDate || a.date) - new Date(b.appointmentDate || b.date));

    const completedCount = docApps.filter(app => app.status?.toUpperCase() === 'COMPLETED').length;
    const pendingCount = docApps.filter(app => app.status?.toUpperCase() === 'APPROVED').length;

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
                {/* Background Pattern */}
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
                                📅 TODAY'S SCHEDULE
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
                            Confirmed Appointments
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

                    {/* Quick Stats */}
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                            padding: '1.5rem 2rem', 
                            borderRadius: '20px',
                            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)',
                            minWidth: '140px'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                                Completed
                            </div>
                            <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                                {completedCount}
                            </div>
                        </div>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', 
                            padding: '1.5rem 2rem', 
                            borderRadius: '20px',
                            boxShadow: '0 8px 24px rgba(6, 182, 212, 0.3)',
                            minWidth: '140px'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                                Pending
                            </div>
                            <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                                {pendingCount}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Appointments List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {docApps.length === 0 ? (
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
                            No Appointments Scheduled
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '400px', margin: '0 auto' }}>
                            You don't have any confirmed appointments at the moment. Check back later for updates.
                        </p>
                    </div>
                ) : (
                    docApps.map((app, index) => {
                        const isCompleted = app.status?.toUpperCase() === 'COMPLETED';
                        const isVideo = app.consultationType?.toLowerCase() === 'video';
                        
                        return (
                            <div 
                                key={app.id} 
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
                                {/* Decorative Element */}
                                <div style={{ 
                                    position: 'absolute', 
                                    top: 0, 
                                    right: 0, 
                                    width: '200px', 
                                    height: '200px', 
                                    background: isCompleted ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', 
                                    opacity: 0.05, 
                                    borderRadius: '50%', 
                                    transform: 'translate(40%, -40%)' 
                                }} />

                                {/* Time Badge */}
                                <div style={{
                                    padding: '1.5rem',
                                    background: isCompleted ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' : 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                    borderRadius: '16px',
                                    textAlign: 'center',
                                    minWidth: '120px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                    position: 'relative'
                                }}>
                                    <div style={{ 
                                        fontSize: '1.75rem', 
                                        fontWeight: '800', 
                                        color: isCompleted ? '#059669' : '#0284c7',
                                        marginBottom: '0.25rem',
                                        letterSpacing: '-0.5px'
                                    }}>
                                        {app.timeSlot || app.time || '10:00 AM'}
                                    </div>
                                    <div style={{ 
                                        fontSize: '0.75rem', 
                                        color: isCompleted ? '#047857' : '#0369a1',
                                        textTransform: 'uppercase', 
                                        fontWeight: '700',
                                        letterSpacing: '0.5px'
                                    }}>
                                        {app.date || new Date().toLocaleDateString()}
                                    </div>
                                </div>

                                {/* Patient Info */}
                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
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
                                        position: 'relative'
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
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ 
                                            fontSize: '1.35rem', 
                                            fontWeight: '700', 
                                            margin: 0,
                                            color: '#0f172a',
                                            marginBottom: '0.5rem',
                                            letterSpacing: '-0.3px'
                                        }}>
                                            {app.patient?.name || app.patientName || 'Patient'}
                                        </h3>
                                        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                                            <span style={{ 
                                                fontSize: '0.9rem', 
                                                color: '#64748b', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: '0.5rem',
                                                fontWeight: '500'
                                            }}>
                                                <div style={{ 
                                                    width: '32px', 
                                                    height: '32px', 
                                                    background: '#f1f5f9', 
                                                    borderRadius: '8px', 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    justifyContent: 'center' 
                                                }}>
                                                    <Calendar size={16} color="#7c3aed" />
                                                </div>
                                                Patient ID: #{app.patient?.id || app.patientId || '001'}
                                            </span>
                                            <span style={{ 
                                                fontSize: '0.9rem', 
                                                color: '#64748b', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                gap: '0.5rem',
                                                fontWeight: '500'
                                            }}>
                                                <div style={{ 
                                                    width: '32px', 
                                                    height: '32px', 
                                                    background: '#f1f5f9', 
                                                    borderRadius: '8px', 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    justifyContent: 'center' 
                                                }}>
                                                    {isVideo ? <Video size={16} color="#7c3aed" /> : <MapPin size={16} color="#7c3aed" />}
                                                </div>
                                                {app.consultationType || 'In-person'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Status & Action */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ 
                                            fontSize: '0.75rem', 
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
                                            padding: '0.5rem 1rem',
                                            borderRadius: '12px',
                                            background: isCompleted ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' : 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                            fontWeight: '700', 
                                            fontSize: '0.9rem',
                                            color: isCompleted ? '#047857' : '#0369a1',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                                        }}>
                                            {isCompleted && <Check size={16} strokeWidth={3} />}
                                            {isCompleted ? 'COMPLETED' : 'APPROVED'}
                                        </div>
                                    </div>
                                    {!isCompleted ? (
                                        <Link 
                                            to={`/doctor/consultations/${app.id}`} 
                                            style={{ 
                                                padding: '1rem 2rem', 
                                                textDecoration: 'none',
                                                background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                                color: 'white',
                                                borderRadius: '14px',
                                                fontWeight: '700',
                                                fontSize: '0.95rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.75rem',
                                                boxShadow: '0 8px 20px rgba(124, 58, 237, 0.4)',
                                                transition: 'all 0.3s ease',
                                                border: 'none',
                                                letterSpacing: '0.3px'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = 'translateY(-2px)';
                                                e.currentTarget.style.boxShadow = '0 12px 28px rgba(124, 58, 237, 0.5)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = 'translateY(0)';
                                                e.currentTarget.style.boxShadow = '0 8px 20px rgba(124, 58, 237, 0.4)';
                                            }}
                                        >
                                            <Stethoscope size={20} strokeWidth={2.5} />
                                            Start Consultation
                                        </Link>
                                    ) : (
                                        <button 
                                            disabled 
                                            style={{ 
                                                padding: '1rem 2rem', 
                                                background: '#f1f5f9',
                                                color: '#94a3b8', 
                                                borderRadius: '14px',
                                                fontWeight: '700',
                                                fontSize: '0.95rem',
                                                border: '2px solid #e2e8f0',
                                                cursor: 'not-allowed',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.75rem',
                                                letterSpacing: '0.3px'
                                            }}
                                        >
                                            <Check size={20} strokeWidth={2.5} />
                                            Consulted
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default DoctorAppointments;
