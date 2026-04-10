import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppointments } from '../../context/AppointmentContext';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, User, Calendar, ExternalLink, Activity, Heart, Pill, FileText, Phone, Mail, MapPin, Clock } from 'lucide-react';

const PatientsList = () => {
    const { appointments } = useAppointments();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [filterActive, setFilterActive] = useState(false);

    const doctorId = user?.id;
    const myPatientsSet = new Set();
    const myPatients = appointments
        .filter(app => {
            const appDoctorId = app.doctor?.id || app.doctorId;
            return appDoctorId === doctorId;
        })
        .reduce((acc, app) => {
            const patient = app.patient || { id: app.patientId || app.userId, name: app.patientName };
            const patientId = patient.id;

            if (patientId && !myPatientsSet.has(patientId)) {
                myPatientsSet.add(patientId);
                acc.push({
                    id: patientId,
                    name: patient.name || "Patient " + patientId,
                    age: app.patientAge || "--",
                    gender: app.patientGender || "Other",
                    lastVisit: app.appointmentDate || app.date,
                    condition: app.reason || "In-person consultation",
                    consultationType: app.consultationType || "In-person"
                });
            }
            return acc;
        }, []);

    const filteredPatients = myPatients.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.condition.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPatients = myPatients.length;
    const activePatients = myPatients.filter(p => {
        const lastVisitDate = new Date(p.lastVisit);
        const daysSinceVisit = Math.floor((new Date() - lastVisitDate) / (1000 * 60 * 60 * 24));
        return daysSinceVisit <= 30;
    }).length;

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
                                👥 PATIENT MANAGEMENT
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
                            My Patients
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem', 
                            fontWeight: '500',
                            maxWidth: '600px'
                        }}>
                            View and manage your patient records.
                        </p>
                    </div>

                    {/* Stats */}
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                            padding: '1.5rem 2rem', 
                            borderRadius: '20px',
                            boxShadow: '0 8px 24px rgba(124, 58, 237, 0.3)',
                            minWidth: '140px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Total Patients
                            </div>
                            <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                                {totalPatients}
                            </div>
                        </div>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                            padding: '1.5rem 2rem', 
                            borderRadius: '20px',
                            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)',
                            minWidth: '140px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Active (30d)
                            </div>
                            <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                                {activePatients}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search & Filter Bar */}
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: '300px' }}>
                        <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Search patients by name or condition..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '1rem 1rem 1rem 3rem',
                                borderRadius: '14px',
                                border: '2px solid #e2e8f0',
                                fontSize: '0.95rem',
                                fontWeight: '500',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#7c3aed';
                                e.target.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.15)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e2e8f0';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                    </div>
                    <button 
                        onClick={() => setFilterActive(!filterActive)}
                        style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.75rem',
                            padding: '1rem 1.75rem',
                            borderRadius: '14px',
                            border: filterActive ? 'none' : '2px solid #e2e8f0',
                            background: filterActive ? 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)' : 'white',
                            color: filterActive ? 'white' : '#64748b',
                            fontWeight: '700',
                            fontSize: '0.95rem',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: filterActive ? '0 4px 12px rgba(124, 58, 237, 0.3)' : 'none'
                        }}
                    >
                        <Filter size={20} />
                        Filter
                    </button>
                </div>
            </div>

            {/* Patients Grid */}
            {filteredPatients.length === 0 ? (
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
                        <User size={40} color="#94a3b8" />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem' }}>
                        No Patients Found
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '400px', margin: '0 auto' }}>
                        {searchTerm ? 'Try adjusting your search criteria.' : 'You don\'t have any patients yet.'}
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
                    {filteredPatients.map((patient) => {
                        const isVideo = patient.consultationType?.toLowerCase() === 'video';
                        
                        return (
                            <div 
                                key={patient.id} 
                                style={{ 
                                    background: 'white',
                                    borderRadius: '20px',
                                    padding: '2rem',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                    border: '2px solid #e2e8f0',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                                onClick={() => setSelectedPatient(patient)}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-6px)';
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
                                    width: '150px', 
                                    height: '150px', 
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                                    opacity: 0.05, 
                                    borderRadius: '50%', 
                                    transform: 'translate(40%, -40%)' 
                                }} />

                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', position: 'relative' }}>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <div style={{ 
                                            width: '56px', 
                                            height: '56px', 
                                            borderRadius: '16px', 
                                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'center', 
                                            color: 'white',
                                            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
                                            position: 'relative'
                                        }}>
                                            <User size={28} strokeWidth={2.5} />
                                            {isVideo && (
                                                <div style={{
                                                    position: 'absolute',
                                                    bottom: '-4px',
                                                    right: '-4px',
                                                    width: '20px',
                                                    height: '20px',
                                                    background: '#10b981',
                                                    borderRadius: '50%',
                                                    border: '2px solid white'
                                                }} />
                                            )}
                                        </div>
                                        <div>
                                            <h3 style={{ 
                                                fontSize: '1.2rem', 
                                                fontWeight: '700', 
                                                marginBottom: '0.25rem',
                                                color: '#0f172a',
                                                letterSpacing: '-0.3px'
                                            }}>
                                                {patient.name}
                                            </h3>
                                            <p style={{ 
                                                fontSize: '0.85rem', 
                                                color: '#64748b', 
                                                margin: 0,
                                                fontWeight: '600'
                                            }}>
                                                {patient.age} yrs • {patient.gender}
                                            </p>
                                        </div>
                                    </div>
                                    <div style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '10px',
                                        background: '#f1f5f9',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#7c3aed'
                                    }}>
                                        <ExternalLink size={18} />
                                    </div>
                                </div>

                                <div style={{ 
                                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', 
                                    padding: '1.25rem', 
                                    borderRadius: '14px', 
                                    marginBottom: '1.25rem',
                                    border: '1px solid #e2e8f0'
                                }}>
                                    <div style={{ 
                                        fontSize: '0.7rem', 
                                        color: '#94a3b8', 
                                        textTransform: 'uppercase', 
                                        fontWeight: '700', 
                                        letterSpacing: '0.5px', 
                                        marginBottom: '0.5rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}>
                                        <Activity size={14} />
                                        Primary Condition
                                    </div>
                                    <div style={{ 
                                        fontWeight: '700', 
                                        color: '#0f172a',
                                        fontSize: '0.95rem'
                                    }}>
                                        {patient.condition}
                                    </div>
                                </div>

                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.75rem', 
                                    padding: '1rem',
                                    background: '#f8fafc',
                                    borderRadius: '12px',
                                    border: '1px solid #e2e8f0'
                                }}>
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '8px',
                                        background: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <Calendar size={16} color="#7c3aed" />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '600' }}>Last Visit</div>
                                        <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '700' }}>{patient.lastVisit}</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Patient Detail Modal */}
            {selectedPatient && (
                <div style={{
                    position: 'fixed', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)', 
                    backdropFilter: 'blur(8px)',
                    zIndex: 1000, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    padding: '1rem'
                }} onClick={() => setSelectedPatient(null)}>
                    <div style={{
                        backgroundColor: 'white', 
                        borderRadius: '28px', 
                        width: '100%', 
                        maxWidth: '700px', 
                        padding: '3rem',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        border: '2px solid #e2e8f0',
                        position: 'relative',
                        overflow: 'hidden'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ 
                            position: 'absolute', 
                            top: 0, 
                            right: 0, 
                            width: '300px', 
                            height: '300px', 
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                            opacity: 0.05, 
                            borderRadius: '50%', 
                            transform: 'translate(40%, -40%)' 
                        }} />

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', position: 'relative' }}>
                            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                <div style={{ 
                                    width: '80px', 
                                    height: '80px', 
                                    borderRadius: '20px', 
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center', 
                                    color: 'white',
                                    boxShadow: '0 8px 20px rgba(124, 58, 237, 0.3)'
                                }}>
                                    <User size={40} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h2 style={{ 
                                        fontSize: '2rem', 
                                        fontWeight: '800', 
                                        marginBottom: '0.5rem',
                                        color: '#0f172a',
                                        letterSpacing: '-0.5px'
                                    }}>
                                        {selectedPatient.name}
                                    </h2>
                                    <p style={{ 
                                        color: '#64748b', 
                                        fontSize: '0.95rem',
                                        fontWeight: '600',
                                        margin: 0
                                    }}>
                                        Patient ID: MED-{selectedPatient.id}0429
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedPatient(null)} 
                                style={{ 
                                    background: '#f1f5f9', 
                                    border: 'none', 
                                    padding: '0.75rem 1.25rem', 
                                    borderRadius: '12px', 
                                    cursor: 'pointer',
                                    fontWeight: '700',
                                    fontSize: '0.9rem',
                                    color: '#64748b',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.background = '#e2e8f0';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.background = '#f1f5f9';
                                }}
                            >
                                Close
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
                            <div style={{ 
                                padding: '1.5rem', 
                                border: '2px solid #e2e8f0', 
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                            }}>
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.75rem', 
                                    marginBottom: '1rem' 
                                }}>
                                    <div style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '10px',
                                        background: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <FileText size={18} color="#7c3aed" />
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Medical History
                                    </div>
                                </div>
                                <p style={{ fontSize: '0.9rem', lineHeight: 1.6, margin: 0, color: '#475569', fontWeight: '500' }}>
                                    Diagnosed with {selectedPatient.condition} in 2022. No known allergies. Current lifestyle: Moderate activity.
                                </p>
                            </div>
                            <div style={{ 
                                padding: '1.5rem', 
                                border: '2px solid #e2e8f0', 
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                            }}>
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.75rem', 
                                    marginBottom: '1rem' 
                                }}>
                                    <div style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '10px',
                                        background: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <Pill size={18} color="#7c3aed" />
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Active Prescriptions
                                    </div>
                                </div>
                                <ul style={{ fontSize: '0.9rem', paddingLeft: '1.2rem', margin: 0, color: '#475569', fontWeight: '500', lineHeight: 1.8 }}>
                                    <li>Lisinopril 10mg</li>
                                    <li>Amlodipine 5mg</li>
                                </ul>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <Link 
                                to={`/doctor/consultations/${selectedPatient.id}`} 
                                style={{ 
                                    flex: 1, 
                                    textDecoration: 'none', 
                                    textAlign: 'center',
                                    padding: '1.25rem',
                                    borderRadius: '14px',
                                    border: 'none',
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                    color: 'white',
                                    fontWeight: '700',
                                    fontSize: '0.95rem',
                                    boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
                                    transition: 'all 0.3s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.75rem'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(124, 58, 237, 0.4)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.3)';
                                }}
                            >
                                <Activity size={20} />
                                Start Consultation
                            </Link>
                            <button 
                                style={{ 
                                    flex: 1,
                                    padding: '1.25rem',
                                    borderRadius: '14px',
                                    border: '2px solid #e2e8f0',
                                    background: 'white',
                                    color: '#64748b',
                                    fontWeight: '700',
                                    fontSize: '0.95rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.75rem'
                                }}
                                onClick={() => {
                                    setSelectedPatient(null);
                                    navigate('/doctor/shared-records');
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
                                <FileText size={20} />
                                View All Records
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientsList;
