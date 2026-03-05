import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, ArrowRight } from 'lucide-react';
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
        <div className="consultations-list" style={{ padding: '2rem' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    Start of Care
                </h1>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                    Select an approved appointment to begin consultation
                </p>
            </header>

            {activeAppointments.length === 0 ? (
                <div className="card" style={{ 
                    padding: '3rem', 
                    textAlign: 'center',
                    backgroundColor: '#f8fafc',
                    border: '2px dashed #e2e8f0'
                }}>
                    <Calendar size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>
                        No Active Consultations
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                        There are no approved appointments ready for consultation.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {activeAppointments.map((appointment) => (
                        <div 
                            key={appointment.id}
                            className="card"
                            style={{
                                padding: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1.5rem',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                border: '1px solid #e2e8f0'
                            }}
                            onClick={() => startConsultation(appointment.id)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#7C3AED';
                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.15)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#e2e8f0';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            {/* Patient Avatar */}
                            <div style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                flexShrink: 0
                            }}>
                                <User size={32} />
                            </div>

                            {/* Patient Info */}
                            <div style={{ flex: 1 }}>
                                <h3 style={{ 
                                    fontSize: '1.1rem', 
                                    fontWeight: 600, 
                                    marginBottom: '0.5rem',
                                    color: '#0f172a'
                                }}>
                                    {appointment.patient?.name || appointment.patientName}
                                </h3>
                                <div style={{ 
                                    display: 'flex', 
                                    gap: '1.5rem',
                                    fontSize: '0.875rem',
                                    color: '#64748b'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Calendar size={16} />
                                        <span>{appointment.date}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Clock size={16} />
                                        <span>{appointment.timeSlot}</span>
                                    </div>
                                    <div style={{ 
                                        padding: '0.25rem 0.75rem',
                                        backgroundColor: '#dbeafe',
                                        color: '#1e40af',
                                        borderRadius: '12px',
                                        fontSize: '0.75rem',
                                        fontWeight: 600
                                    }}>
                                        {appointment.consultationType}
                                    </div>
                                </div>
                            </div>

                            {/* Action Button */}
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                backgroundColor: '#f1f5f9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#7C3AED',
                                flexShrink: 0
                            }}>
                                <ArrowRight size={20} />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ConsultationsList;
