import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppointments } from '../../context/AppointmentContext';
import { useAuth } from '../../context/AuthContext';
import { 
    Search, Calendar, Clock, Users, Activity, TrendingUp, 
    FileText, User, Video, Stethoscope, ArrowRight, CheckCircle 
} from 'lucide-react';

const DoctorDashboard = () => {
    const { appointments } = useAppointments();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const doctorId = user?.id;

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const uniquePatients = new Map();
                appointments.forEach(app => {
                    const appDoctorId = app.doctor?.id || app.doctorId;
                    if (appDoctorId === doctorId) {
                        const patientId = app.patient?.id || app.patientId;
                        const patientName = app.patient?.name || app.patientName;
                        if (patientId && !uniquePatients.has(patientId)) {
                            uniquePatients.set(patientId, {
                                id: patientId,
                                name: patientName,
                                patientNumber: `#${1100 + patientId}`,
                                service: app.consultationType || 'In-person',
                                status: app.status || 'Active',
                                date: app.date,
                                time: app.timeSlot
                            });
                        }
                    }
                });
                setPatients(Array.from(uniquePatients.values()));
            } catch (error) {
                console.error('Error fetching patients:', error);
            }
        };

        if (doctorId) {
            fetchPatients();
        }
    }, [appointments, doctorId]);

    // Calculate stats
    const cancelledCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        app.status?.toLowerCase() === 'cancelled'
    ).length;

    const approvedCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        (app.status?.toLowerCase() === 'approved' || app.status?.toLowerCase() === 'confirmed')
    ).length;

    const completedCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        app.status?.toLowerCase() === 'completed'
    ).length;

    const pendingCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        app.status?.toLowerCase() === 'pending'
    ).length;

    // Get current date info
    const now = new Date();
    const monthName = now.toLocaleString('default', { month: 'long' });
    const currentDate = now.getDate();
    
    // Get today's appointments
    const todayAppointments = appointments.filter(app => {
        const appDoctorId = app.doctor?.id || app.doctorId;
        const appDate = new Date(app.appointmentDate || app.date);
        return appDoctorId === doctorId && 
               appDate.toDateString() === now.toDateString() &&
               app.status?.toLowerCase() !== 'cancelled';
    });

    // Filter patients
    const filteredPatients = patients.filter(patient =>
        patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.patientNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 5);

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
                                👨‍⚕️ DOCTOR PORTAL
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
                            Welcome Back, Dr. {user?.name || 'Doctor'}
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem', 
                            fontWeight: '500'
                        }}>
                            Here's your practice overview for today
                        </p>
                    </div>

                    <button
                        onClick={() => navigate('/doctor/shared-records')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '1.25rem 2rem',
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '14px',
                            fontSize: '1rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            boxShadow: '0 8px 20px rgba(124, 58, 237, 0.4)',
                            transition: 'all 0.3s ease'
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
                        <FileText size={22} strokeWidth={2.5} />
                        View All Records
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                gap: '1.5rem', 
                marginBottom: '2rem' 
            }}>
                {[
                    { label: 'Cancelled', value: cancelledCount, icon: Activity, gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', shadow: 'rgba(239, 68, 68, 0.3)', path: '/doctor/requests' },
                    { label: 'Approved', value: approvedCount, icon: CheckCircle, gradient: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', shadow: 'rgba(124, 58, 237, 0.3)', path: '/doctor/appointments' },
                    { label: 'Completed', value: completedCount, icon: TrendingUp, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', shadow: 'rgba(16, 185, 129, 0.3)', path: '/doctor/consultations' },
                    { label: 'Pending', value: pendingCount, icon: Clock, gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', shadow: 'rgba(6, 182, 212, 0.3)', path: '/doctor/requests' }
                ].map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} style={{
                            background: 'white',
                            padding: '2rem',
                            borderRadius: '20px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            border: '2px solid #e2e8f0',
                            position: 'relative',
                            overflow: 'hidden',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer'
                        }}
                        onClick={() => navigate(stat.path)}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-4px)';
                            e.currentTarget.style.boxShadow = `0 12px 32px ${stat.shadow}`;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
                        }}
                        >
                            <div style={{ 
                                position: 'absolute', 
                                top: '-20px', 
                                right: '-20px', 
                                width: '100px', 
                                height: '100px', 
                                background: stat.gradient, 
                                opacity: 0.1, 
                                borderRadius: '50%' 
                            }} />
                            
                            <div style={{ position: 'relative' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '16px',
                                    background: stat.gradient,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '1.25rem',
                                    boxShadow: `0 8px 20px ${stat.shadow}`
                                }}>
                                    <Icon size={28} color="white" strokeWidth={2.5} />
                                </div>
                                <div style={{ 
                                    fontSize: '0.9rem', 
                                    color: '#64748b',
                                    fontWeight: '600',
                                    marginBottom: '0.5rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}>
                                    {stat.label}
                                </div>
                                <div style={{ 
                                    fontSize: '2.5rem', 
                                    fontWeight: '800',
                                    color: '#1e293b',
                                    letterSpacing: '-1px'
                                }}>
                                    {stat.value}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
                {/* Recent Patients */}
                <div style={{ 
                    background: 'white', 
                    borderRadius: '20px', 
                    padding: '2rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    border: '2px solid #e2e8f0'
                }}>
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        marginBottom: '1.5rem' 
                    }}>
                        <div>
                            <h2 style={{ 
                                fontSize: '1.5rem', 
                                fontWeight: '800', 
                                margin: 0,
                                color: '#1e293b',
                                marginBottom: '0.5rem',
                                letterSpacing: '-0.3px'
                            }}>
                                Recent Patients
                            </h2>
                            <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0 }}>
                                {filteredPatients.length} patients found
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/doctor/patients')}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
                                border: '2px solid #e2e8f0',
                                borderRadius: '12px',
                                color: '#7c3aed',
                                fontSize: '0.9rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.background = 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)';
                                e.target.style.color = 'white';
                                e.target.style.borderColor = '#7c3aed';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.background = 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)';
                                e.target.style.color = '#7c3aed';
                                e.target.style.borderColor = '#e2e8f0';
                            }}
                        >
                            View All
                        </button>
                    </div>

                    {/* Search Bar */}
                    <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                        <Search size={20} style={{ 
                            position: 'absolute', 
                            left: '1.25rem', 
                            top: '50%', 
                            transform: 'translateY(-50%)',
                            color: '#94a3b8'
                        }} />
                        <input
                            type="text"
                            placeholder="Search patients..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '1rem 1rem 1rem 3.25rem',
                                border: '2px solid #e2e8f0',
                                borderRadius: '14px',
                                fontSize: '0.95rem',
                                fontWeight: '500',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#8b5cf6';
                                e.target.style.boxShadow = '0 0 0 4px rgba(139, 92, 246, 0.1)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e2e8f0';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                    </div>

                    {/* Patients List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {filteredPatients.length === 0 ? (
                            <div style={{ 
                                padding: '3rem', 
                                textAlign: 'center',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                borderRadius: '14px',
                                border: '2px dashed #e2e8f0'
                            }}>
                                <Users size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
                                <p style={{ color: '#94a3b8', fontSize: '0.95rem', margin: 0 }}>
                                    No patients found
                                </p>
                            </div>
                        ) : (
                            filteredPatients.map((patient, index) => (
                                <div key={index} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1.25rem',
                                    padding: '1.25rem',
                                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                    borderRadius: '14px',
                                    border: '2px solid #e2e8f0',
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = '#8b5cf6';
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.15)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                    e.currentTarget.style.transform = 'translateX(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                                >
                                    <div style={{
                                        width: '56px',
                                        height: '56px',
                                        borderRadius: '16px',
                                        background: index % 3 === 0 
                                            ? 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)' 
                                            : index % 3 === 1 
                                            ? 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)'
                                            : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: '700',
                                        fontSize: '1.1rem',
                                        flexShrink: 0,
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                                    }}>
                                        {patient.name?.charAt(0) || 'P'}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ 
                                            fontWeight: '700', 
                                            fontSize: '1rem',
                                            color: '#1e293b',
                                            marginBottom: '0.25rem'
                                        }}>
                                            {patient.name}
                                        </div>
                                        <div style={{ 
                                            fontSize: '0.85rem', 
                                            color: '#64748b',
                                            fontWeight: '600'
                                        }}>
                                            {patient.patientNumber} • {patient.service}
                                        </div>
                                    </div>
                                    <div style={{
                                        padding: '0.5rem 1rem',
                                        borderRadius: '10px',
                                        fontSize: '0.8rem',
                                        fontWeight: '700',
                                        background: patient.status === 'Completed' 
                                            ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' 
                                            : patient.status === 'Pending'
                                            ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
                                            : 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                        color: patient.status === 'Completed' 
                                            ? '#065f46' 
                                            : patient.status === 'Pending'
                                            ? '#92400e'
                                            : '#1e40af',
                                        border: patient.status === 'Completed' 
                                            ? '1px solid #6ee7b7' 
                                            : patient.status === 'Pending'
                                            ? '1px solid #fcd34d'
                                            : '1px solid #93c5fd'
                                    }}>
                                        {patient.status}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Today's Schedule */}
                <div style={{ 
                    background: 'white', 
                    borderRadius: '20px', 
                    padding: '2rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    border: '2px solid #e2e8f0',
                    height: 'fit-content'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        marginBottom: '2rem'
                    }}>
                        <div style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '16px',
                            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 20px rgba(245, 158, 11, 0.3)'
                        }}>
                            <Calendar size={28} color="white" strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 style={{ 
                                fontSize: '1.5rem', 
                                fontWeight: '800', 
                                margin: 0,
                                color: '#1e293b',
                                letterSpacing: '-0.3px'
                            }}>
                                {monthName} {currentDate}
                            </h3>
                            <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0 }}>
                                Today's Schedule
                            </p>
                        </div>
                    </div>

                    {/* Appointments */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {todayAppointments.length > 0 ? (
                            todayAppointments.map((app, index) => (
                                <div key={index} style={{
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    borderRadius: '16px',
                                    padding: '1.5rem',
                                    color: 'white',
                                    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{ 
                                        position: 'absolute', 
                                        top: '-20px', 
                                        right: '-20px', 
                                        width: '100px', 
                                        height: '100px', 
                                        background: 'rgba(255,255,255,0.1)', 
                                        borderRadius: '50%' 
                                    }} />
                                    
                                    <div style={{ position: 'relative' }}>
                                        <div style={{ 
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            fontSize: '0.85rem', 
                                            marginBottom: '0.75rem',
                                            opacity: 0.9,
                                            fontWeight: '600'
                                        }}>
                                            <Clock size={16} />
                                            {app.timeSlot || app.time}
                                        </div>
                                        <div style={{ 
                                            fontWeight: '800', 
                                            fontSize: '1.1rem',
                                            marginBottom: '0.5rem',
                                            letterSpacing: '-0.3px'
                                        }}>
                                            {app.patient?.name || app.patientName}
                                        </div>
                                        <div style={{ 
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            padding: '0.5rem 1rem',
                                            background: 'rgba(255,255,255,0.2)',
                                            borderRadius: '10px',
                                            fontSize: '0.8rem',
                                            fontWeight: '700'
                                        }}>
                                            {app.consultationType === 'Video' ? (
                                                <><Video size={14} /> Video Call</>
                                            ) : (
                                                <><Stethoscope size={14} /> In-person</>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ 
                                textAlign: 'center', 
                                padding: '3rem 2rem',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                borderRadius: '16px',
                                border: '2px dashed #e2e8f0'
                            }}>
                                <Calendar size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
                                <p style={{ 
                                    color: '#94a3b8', 
                                    fontSize: '0.95rem',
                                    margin: 0,
                                    fontWeight: '600'
                                }}>
                                    No appointments today
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div style={{ 
                        marginTop: '2rem',
                        paddingTop: '2rem',
                        borderTop: '2px solid #f1f5f9'
                    }}>
                        <button
                            onClick={() => navigate('/doctor/appointments')}
                            style={{
                                width: '100%',
                                padding: '1.25rem',
                                background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                border: 'none',
                                borderRadius: '14px',
                                color: 'white',
                                fontSize: '1rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.75rem',
                                boxShadow: '0 8px 20px rgba(124, 58, 237, 0.4)',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 12px 28px rgba(124, 58, 237, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 8px 20px rgba(124, 58, 237, 0.4)';
                            }}
                        >
                            View All Appointments
                            <ArrowRight size={20} strokeWidth={2.5} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
