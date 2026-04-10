import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, ArrowRight, Video, Stethoscope, Activity } from 'lucide-react';
import { useAppointments } from '../../context/AppointmentContext';

const ConsultationsList = () => {
    const navigate = useNavigate();
    const { appointments } = useAppointments();

    // Filter appointments that are approved/confirmed and not completed
    const activeAppointments = appointments.filter(
        app => {
            const status = app.status?.toUpperCase();
            return status === 'CONFIRMED' || status === 'APPROVED';
        }
    );

    const startConsultation = (appointmentId) => {
        navigate(`/doctor/consultations/${appointmentId}`);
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
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ 
                            display: 'inline-block', 
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                            padding: '0.5rem 1.25rem', 
                            borderRadius: '12px', 
                            marginBottom: '1rem',
                            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
                        }}>
                            <span style={{ color: 'white', fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.5px' }}>
                                🩺 START OF CARE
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
                            Active Consultations
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem', 
                            fontWeight: '500',
                            maxWidth: '600px'
                        }}>
                            Select an approved appointment to begin consultation
                        </p>
                    </div>

                    {/* Stats Badge */}
                    <div style={{ 
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                        padding: '1.5rem 2rem', 
                        borderRadius: '20px',
                        boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)',
                        minWidth: '140px',
                        textAlign: 'center'
                    }}>
                        <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Ready
                        </div>
                        <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                            {activeAppointments.length}
                        </div>
                    </div>
                </div>
            </div>

            {activeAppointments.length === 0 ? (
                <div style={{
                    background: 'white',
                    borderRadius: '24px',
                    padding: '4rem 2rem',
                    textAlign: 'center',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    border: '2px dashed #e2e8f0',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ 
                        position: 'absolute', 
                        top: '50%', 
                        left: '50%', 
                        transform: 'translate(-50%, -50%)',
                        width: '300px', 
                        height: '300px', 
                        background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                        opacity: 0.03, 
                        borderRadius: '50%'
                    }} />
                    
                    <div style={{ position: 'relative' }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            borderRadius: '24px',
                            background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 2rem',
                            border: '3px solid #e2e8f0'
                        }}>
                            <Calendar size={50} color="#cbd5e1" />
                        </div>
                        <h3 style={{ 
                            fontSize: '1.75rem', 
                            fontWeight: '800', 
                            color: '#475569', 
                            marginBottom: '0.75rem',
                            letterSpacing: '-0.3px'
                        }}>
                            No Active Consultations
                        </h3>
                        <p style={{ 
                            color: '#94a3b8', 
                            fontSize: '1.05rem',
                            maxWidth: '400px',
                            margin: '0 auto',
                            lineHeight: '1.6'
                        }}>
                            There are no approved appointments ready for consultation.
                        </p>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    {activeAppointments.map((appointment) => (
                        <div 
                            key={appointment.id}
                            style={{
                                background: 'white',
                                borderRadius: '20px',
                                padding: '2rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2rem',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                border: '2px solid #e2e8f0',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                            onClick={() => startConsultation(appointment.id)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#8b5cf6';
                                e.currentTarget.style.boxShadow = '0 12px 32px rgba(124, 58, 237, 0.2)';
                                e.currentTarget.style.transform = 'translateY(-4px)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#e2e8f0';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                                e.currentTarget.style.transform = 'translateY(0)';
                            }}
                        >
                            {/* Decorative gradient */}
                            <div style={{ 
                                position: 'absolute', 
                                top: 0, 
                                right: 0, 
                                width: '200px', 
                                height: '200px', 
                                background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                                opacity: 0.03, 
                                borderRadius: '50%', 
                                transform: 'translate(40%, -40%)' 
                            }} />

                            {/* Patient Avatar */}
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '20px',
                                background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                flexShrink: 0,
                                boxShadow: '0 8px 20px rgba(124, 58, 237, 0.3)',
                                position: 'relative'
                            }}>
                                <User size={36} strokeWidth={2.5} />
                                {appointment.consultationType === 'Video' && (
                                    <div style={{
                                        position: 'absolute',
                                        bottom: '-5px',
                                        right: '-5px',
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '8px',
                                        background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '3px solid white',
                                        boxShadow: '0 4px 12px rgba(6, 182, 212, 0.3)'
                                    }}>
                                        <Video size={12} color="white" />
                                    </div>
                                )}
                            </div>

                            {/* Patient Info */}
                            <div style={{ flex: 1, position: 'relative' }}>
                                <h3 style={{ 
                                    fontSize: '1.35rem', 
                                    fontWeight: '800', 
                                    marginBottom: '1rem',
                                    color: '#1e293b',
                                    letterSpacing: '-0.3px'
                                }}>
                                    {appointment.patient?.name || appointment.patientName}
                                </h3>
                                <div style={{ 
                                    display: 'flex', 
                                    gap: '1.5rem',
                                    flexWrap: 'wrap',
                                    alignItems: 'center'
                                }}>
                                    <div style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '0.5rem',
                                        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '10px',
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        <Calendar size={16} color="#7c3aed" />
                                        <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>
                                            {appointment.date}
                                        </span>
                                    </div>
                                    <div style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: '0.5rem',
                                        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '10px',
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        <Clock size={16} color="#f59e0b" />
                                        <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#475569' }}>
                                            {appointment.timeSlot}
                                        </span>
                                    </div>
                                    <div style={{ 
                                        padding: '0.5rem 1rem',
                                        background: appointment.consultationType === 'Video' 
                                            ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)' 
                                            : 'linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%)',
                                        color: appointment.consultationType === 'Video' ? '#1e40af' : '#6b21a8',
                                        borderRadius: '10px',
                                        fontSize: '0.85rem',
                                        fontWeight: '700',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        border: appointment.consultationType === 'Video' 
                                            ? '1px solid #93c5fd' 
                                            : '1px solid #a78bfa'
                                    }}>
                                        {appointment.consultationType === 'Video' ? (
                                            <Video size={14} />
                                        ) : (
                                            <Stethoscope size={14} />
                                        )}
                                        {appointment.consultationType}
                                    </div>
                                </div>
                            </div>

                            {/* Action Button */}
                            <div style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                flexShrink: 0,
                                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
                                transition: 'all 0.3s ease',
                                position: 'relative'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
                            }}
                            >
                                <ArrowRight size={24} strokeWidth={2.5} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* CSS Animations */}
            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.8; }
                }
            `}</style>
        </div>
    );
};

export default ConsultationsList;
