import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Clipboard, Pill, Save, History, FileText, Plus, Trash2 } from 'lucide-react';
import { useAppointments } from '../../context/AppointmentContext';

const Consultation = () => {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    const { appointments, completeConsultation } = useAppointments();

    const [notes, setNotes] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [prescriptions, setPrescriptions] = useState([{ id: Date.now(), medicine: '', dosage: '', frequency: '', duration: '' }]);

    const appointment = appointments.find(app => app.id === parseInt(appointmentId));

    useEffect(() => {
        if (appointment && appointment.status?.toUpperCase() === 'COMPLETED') {
            // If already completed, maybe redirect or show read-only
            // For now, let's just let them see it if they manually navigate
        }
    }, [appointment]);

    if (!appointment) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Appointment not found.</div>;
    }

    const addPrescription = () => {
        setPrescriptions([...prescriptions, { id: Date.now(), medicine: '', dosage: '', frequency: '', duration: '' }]);
    };

    const removePrescription = (id) => {
        if (prescriptions.length > 1) {
            setPrescriptions(prescriptions.filter(p => p.id !== id));
        }
    };

    const updatePrescription = (id, field, value) => {
        setPrescriptions(prescriptions.map(p => p.id === id ? { ...p, [field]: value } : p));
    };

    const handleComplete = () => {
        if (!diagnosis || !notes) {
            alert('Please provide diagnosis and clinical notes.');
            return;
        }

        const validPrescriptions = prescriptions.filter(p => p.medicine.trim() !== '');

        completeConsultation(appointment.id, {
            diagnosis,
            notes,
            prescriptions: validPrescriptions
        });

        alert(`Consultation for ${appointment.patient?.name || appointment.patientName} completed successfully.`);
        navigate('/doctor/appointments');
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
                top: '10%',
                right: '5%',
                width: '350px',
                height: '350px',
                background: 'radial-gradient(circle, rgba(6, 182, 212, 0.12) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'float 8s ease-in-out infinite',
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '10%',
                left: '5%',
                width: '400px',
                height: '400px',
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
                    padding: '2rem 2.5rem',
                    borderRadius: '24px',
                    boxShadow: '0 10px 40px rgba(6, 182, 212, 0.15)',
                    border: '2px solid rgba(6, 182, 212, 0.2)',
                    flex: 1,
                    minWidth: '300px'
                }}>
                    <div style={{ 
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', 
                        padding: '0.625rem 1.25rem', 
                        borderRadius: '14px', 
                        marginBottom: '1rem',
                        boxShadow: '0 6px 16px rgba(6, 182, 212, 0.35)'
                    }}>
                        <span style={{ fontSize: '1.25rem' }}>🩺</span>
                        <span style={{ color: 'white', fontSize: '0.85rem', fontWeight: '800', letterSpacing: '0.8px' }}>
                            PATIENT CONSULTATION
                        </span>
                    </div>
                    <h1 style={{ 
                        fontSize: '2.25rem', 
                        fontWeight: '900',
                        color: '#1e293b',
                        marginBottom: '0.75rem',
                        lineHeight: '1.2',
                        letterSpacing: '-0.5px'
                    }}>
                        Active Consultation
                    </h1>
                    <p style={{ 
                        color: '#64748b', 
                        fontSize: '1.05rem',
                        fontWeight: '500',
                        margin: 0
                    }}>
                        Currently consulting: <span style={{ 
                            fontWeight: '800', 
                            color: '#06b6d4',
                            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text'
                        }}>
                            {appointment.patient?.name || appointment.patientName}
                        </span>
                    </p>
                </div>
                <button
                    onClick={handleComplete}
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
                    <Save size={22} strokeWidth={2.5} />
                    Complete Consultation
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '2rem', position: 'relative', zIndex: 1 }}>
                {/* Left: Patient Profile */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ 
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '24px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        border: '2px solid rgba(226, 232, 240, 0.8)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: '200px',
                            height: '200px',
                            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                            opacity: 0.05,
                            borderRadius: '50%',
                            transform: 'translate(40%, -40%)'
                        }} />
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', position: 'relative', zIndex: 1 }}>
                            <div style={{ 
                                width: '80px', 
                                height: '80px', 
                                borderRadius: '20px', 
                                background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                color: 'white',
                                boxShadow: '0 10px 30px rgba(6, 182, 212, 0.3)',
                                position: 'relative'
                            }}>
                                <User size={40} strokeWidth={2.5} />
                                <div style={{
                                    position: 'absolute',
                                    bottom: '-5px',
                                    right: '-5px',
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '8px',
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    border: '3px solid white',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
                                }} />
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, color: '#1e293b', letterSpacing: '-0.3px' }}>
                                    {appointment.patient?.name || appointment.patientName}
                                </h3>
                                <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.25rem 0 0 0', fontWeight: '600' }}>
                                    Patient ID: <span style={{ color: '#06b6d4', fontWeight: '800' }}>#{appointment.patient?.id || appointment.patientId}</span>
                                </p>
                            </div>
                        </div>
                        
                        <div style={{ 
                            borderTop: '2px solid #f1f5f9', 
                            paddingTop: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.25rem'
                        }}>
                            <div style={{
                                background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                padding: '1.25rem',
                                borderRadius: '16px',
                                border: '2px solid #93c5fd'
                            }}>
                                <label style={{ 
                                    fontSize: '0.75rem', 
                                    fontWeight: '800', 
                                    color: '#0369a1', 
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.8px',
                                    display: 'block',
                                    marginBottom: '0.625rem'
                                }}>
                                    📅 Visit Context
                                </label>
                                <div style={{ fontSize: '1rem', fontWeight: '700', color: '#075985' }}>
                                    {appointment.consultationType} • {appointment.timeSlot}
                                </div>
                            </div>
                            
                            <div style={{
                                background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                                padding: '1.25rem',
                                borderRadius: '16px',
                                border: '2px solid #fcd34d'
                            }}>
                                <label style={{ 
                                    fontSize: '0.75rem', 
                                    fontWeight: '800', 
                                    color: '#92400e', 
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.8px',
                                    display: 'block',
                                    marginBottom: '0.625rem'
                                }}>
                                    💓 Vitals (Simulated)
                                </label>
                                <div style={{ fontSize: '0.95rem', color: '#78350f', fontWeight: '700' }}>
                                    BP: 120/80 mmHg | Temp: 98.6°F
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={{ 
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '24px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        border: '2px solid rgba(226, 232, 240, 0.8)'
                    }}>
                        <h4 style={{ 
                            fontSize: '1.1rem', 
                            fontWeight: '800', 
                            marginBottom: '1.25rem', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.75rem',
                            color: '#1e293b',
                            letterSpacing: '-0.3px'
                        }}>
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 6px 16px rgba(139, 92, 246, 0.3)'
                            }}>
                                <History size={20} color="white" strokeWidth={2.5} />
                            </div>
                            Clinical Record
                        </h4>
                        <div style={{ 
                            fontSize: '0.9rem', 
                            color: '#64748b', 
                            padding: '1.5rem', 
                            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', 
                            borderRadius: '14px', 
                            border: '2px dashed #cbd5e1', 
                            textAlign: 'center',
                            fontWeight: '600'
                        }}>
                            📋 History will populate from past completed consultations.
                        </div>
                    </div>
                </div>

                {/* Right: Notes & Prescription */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ 
                        background: 'white',
                        padding: '2.5rem',
                        borderRadius: '24px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        border: '2px solid rgba(226, 232, 240, 0.8)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '250px',
                            height: '250px',
                            background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                            opacity: 0.04,
                            borderRadius: '50%',
                            transform: 'translate(-40%, -40%)'
                        }} />
                        
                        <h4 style={{ 
                            fontSize: '1.25rem', 
                            fontWeight: '800', 
                            marginBottom: '1.75rem', 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.875rem',
                            color: '#1e293b',
                            letterSpacing: '-0.3px',
                            position: 'relative',
                            zIndex: 1
                        }}>
                            <div style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 20px rgba(124, 58, 237, 0.35)'
                            }}>
                                <Clipboard size={22} color="white" strokeWidth={2.5} />
                            </div>
                            Diagnosis & Clinical Notes
                        </h4>
                        
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <label style={{ 
                                display: 'block', 
                                fontSize: '0.9rem', 
                                fontWeight: '800', 
                                marginBottom: '0.75rem',
                                color: '#475569',
                                letterSpacing: '0.2px'
                            }}>
                                Primary Diagnosis
                            </label>
                            <input
                                type="text"
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                                placeholder="e.g., Acute Pharyngitis"
                                style={{ 
                                    width: '100%', 
                                    padding: '1.125rem 1.25rem', 
                                    borderRadius: '14px', 
                                    border: '2px solid #e2e8f0', 
                                    marginBottom: '1.5rem',
                                    fontSize: '1rem',
                                    fontWeight: '600',
                                    outline: 'none',
                                    transition: 'all 0.3s ease',
                                    background: '#fafafa'
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#8b5cf6';
                                    e.target.style.boxShadow = '0 0 0 4px rgba(139, 92, 246, 0.1)';
                                    e.target.style.background = 'white';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = '#e2e8f0';
                                    e.target.style.boxShadow = 'none';
                                    e.target.style.background = '#fafafa';
                                }}
                            />
                            
                            <label style={{ 
                                display: 'block', 
                                fontSize: '0.9rem', 
                                fontWeight: '800', 
                                marginBottom: '0.75rem',
                                color: '#475569',
                                letterSpacing: '0.2px'
                            }}>
                                Detailed Notes
                            </label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Observations, patient symptoms, physical exam findings..."
                                style={{ 
                                    width: '100%', 
                                    minHeight: '140px', 
                                    padding: '1.125rem 1.25rem', 
                                    border: '2px solid #e2e8f0', 
                                    borderRadius: '14px', 
                                    resize: 'vertical',
                                    fontSize: '0.95rem',
                                    fontWeight: '500',
                                    lineHeight: '1.6',
                                    outline: 'none',
                                    transition: 'all 0.3s ease',
                                    background: '#fafafa',
                                    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#8b5cf6';
                                    e.target.style.boxShadow = '0 0 0 4px rgba(139, 92, 246, 0.1)';
                                    e.target.style.background = 'white';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = '#e2e8f0';
                                    e.target.style.boxShadow = 'none';
                                    e.target.style.background = '#fafafa';
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ 
                        background: 'white',
                        padding: '2.5rem',
                        borderRadius: '24px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                        border: '2px solid rgba(226, 232, 240, 0.8)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: '250px',
                            height: '250px',
                            background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
                            opacity: 0.04,
                            borderRadius: '50%',
                            transform: 'translate(40%, 40%)'
                        }} />
                        
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center', 
                            marginBottom: '1.75rem',
                            position: 'relative',
                            zIndex: 1
                        }}>
                            <h4 style={{ 
                                fontSize: '1.25rem', 
                                fontWeight: '800', 
                                margin: 0, 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '0.875rem',
                                color: '#1e293b',
                                letterSpacing: '-0.3px'
                            }}>
                                <div style={{
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 8px 20px rgba(236, 72, 153, 0.35)'
                                }}>
                                    <Pill size={22} color="white" strokeWidth={2.5} />
                                </div>
                                Prescriptions (e-Prescription)
                            </h4>
                            <button
                                onClick={addPrescription}
                                style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.625rem', 
                                    border: 'none', 
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                                    color: 'white', 
                                    padding: '0.75rem 1.25rem', 
                                    borderRadius: '14px', 
                                    fontSize: '0.9rem', 
                                    fontWeight: '800', 
                                    cursor: 'pointer',
                                    boxShadow: '0 6px 16px rgba(16, 185, 129, 0.3)',
                                    transition: 'all 0.3s ease',
                                    letterSpacing: '0.2px'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.transform = 'translateY(-2px)';
                                    e.target.style.boxShadow = '0 10px 24px rgba(16, 185, 129, 0.4)';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.transform = 'translateY(0)';
                                    e.target.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.3)';
                                }}
                            >
                                <Plus size={18} strokeWidth={2.5} />
                                Add Medicine
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', zIndex: 1 }}>
                            {prescriptions.map((p, i) => (
                                <div key={p.id} style={{ 
                                    display: 'grid', 
                                    gridTemplateColumns: '2fr 1fr 1.5fr 1fr auto', 
                                    gap: '0.75rem', 
                                    alignItems: 'center', 
                                    padding: '1rem', 
                                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', 
                                    borderRadius: '14px',
                                    border: '2px solid #e2e8f0',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = '#cbd5e1';
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                                >
                                    <input
                                        type="text"
                                        placeholder="💊 Medicine"
                                        value={p.medicine}
                                        onChange={(e) => updatePrescription(p.id, 'medicine', e.target.value)}
                                        style={{ 
                                            padding: '0.75rem 1rem', 
                                            borderRadius: '10px', 
                                            border: '2px solid #e2e8f0', 
                                            fontSize: '0.9rem',
                                            fontWeight: '600',
                                            outline: 'none',
                                            transition: 'all 0.3s ease',
                                            background: 'white'
                                        }}
                                        onFocus={(e) => {
                                            e.target.style.borderColor = '#ec4899';
                                            e.target.style.boxShadow = '0 0 0 3px rgba(236, 72, 153, 0.1)';
                                        }}
                                        onBlur={(e) => {
                                            e.target.style.borderColor = '#e2e8f0';
                                            e.target.style.boxShadow = 'none';
                                        }}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Dose"
                                        value={p.dosage}
                                        onChange={(e) => updatePrescription(p.id, 'dosage', e.target.value)}
                                        style={{ 
                                            padding: '0.75rem 1rem', 
                                            borderRadius: '10px', 
                                            border: '2px solid #e2e8f0', 
                                            fontSize: '0.9rem',
                                            fontWeight: '600',
                                            outline: 'none',
                                            transition: 'all 0.3s ease',
                                            background: 'white'
                                        }}
                                        onFocus={(e) => {
                                            e.target.style.borderColor = '#ec4899';
                                            e.target.style.boxShadow = '0 0 0 3px rgba(236, 72, 153, 0.1)';
                                        }}
                                        onBlur={(e) => {
                                            e.target.style.borderColor = '#e2e8f0';
                                            e.target.style.boxShadow = 'none';
                                        }}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Freq (e.g. 1-0-1)"
                                        value={p.frequency}
                                        onChange={(e) => updatePrescription(p.id, 'frequency', e.target.value)}
                                        style={{ 
                                            padding: '0.75rem 1rem', 
                                            borderRadius: '10px', 
                                            border: '2px solid #e2e8f0', 
                                            fontSize: '0.9rem',
                                            fontWeight: '600',
                                            outline: 'none',
                                            transition: 'all 0.3s ease',
                                            background: 'white'
                                        }}
                                        onFocus={(e) => {
                                            e.target.style.borderColor = '#ec4899';
                                            e.target.style.boxShadow = '0 0 0 3px rgba(236, 72, 153, 0.1)';
                                        }}
                                        onBlur={(e) => {
                                            e.target.style.borderColor = '#e2e8f0';
                                            e.target.style.boxShadow = 'none';
                                        }}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Duration"
                                        value={p.duration}
                                        onChange={(e) => updatePrescription(p.id, 'duration', e.target.value)}
                                        style={{ 
                                            padding: '0.75rem 1rem', 
                                            borderRadius: '10px', 
                                            border: '2px solid #e2e8f0', 
                                            fontSize: '0.9rem',
                                            fontWeight: '600',
                                            outline: 'none',
                                            transition: 'all 0.3s ease',
                                            background: 'white'
                                        }}
                                        onFocus={(e) => {
                                            e.target.style.borderColor = '#ec4899';
                                            e.target.style.boxShadow = '0 0 0 3px rgba(236, 72, 153, 0.1)';
                                        }}
                                        onBlur={(e) => {
                                            e.target.style.borderColor = '#e2e8f0';
                                            e.target.style.boxShadow = 'none';
                                        }}
                                    />
                                    <button
                                        onClick={() => removePrescription(p.id)}
                                        style={{ 
                                            padding: '0.75rem', 
                                            color: '#ef4444', 
                                            background: 'white', 
                                            border: '2px solid #fee2e2', 
                                            cursor: 'pointer',
                                            borderRadius: '10px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            transition: 'all 0.3s ease'
                                        }}
                                        title="Remove"
                                        onMouseEnter={(e) => {
                                            e.target.style.background = '#fee2e2';
                                            e.target.style.borderColor = '#fca5a5';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.background = 'white';
                                            e.target.style.borderColor = '#fee2e2';
                                        }}
                                    >
                                        <Trash2 size={18} strokeWidth={2.5} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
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
            `}</style>
        </div>
    );
};

export default Consultation;
