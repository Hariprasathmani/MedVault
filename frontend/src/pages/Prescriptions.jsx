import { useState, useEffect } from 'react';
import { Pill, Calendar, CheckCircle, Clock, AlertCircle, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppointments } from '../context/AppointmentContext';

const Prescriptions = () => {
    const { user } = useAuth();
    const { appointments } = useAppointments();
    const [filter, setFilter] = useState('all');
    const [prescriptions, setPrescriptions] = useState([]);

    useEffect(() => {
        if (!user || !appointments) return;
        const extractedPrescriptions = [];
        appointments.forEach(app => {
            const appPatientId = app.patient?.id || app.patientId;
            if (appPatientId === user.id && app.status?.toLowerCase() === 'completed' && app.consultationDataJson) {
                try {
                    const data = JSON.parse(app.consultationDataJson);
                    if (data.prescriptions && Array.isArray(data.prescriptions)) {
                        data.prescriptions.forEach(prescription => {
                            const appointmentDate = new Date(app.appointmentDate);
                            const duration = parseInt(prescription.duration) || 0;
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            appointmentDate.setHours(0, 0, 0, 0);
                            const daysPassed = Math.floor((today - appointmentDate) / (1000 * 60 * 60 * 24));
                            const currentDay = Math.min(Math.max(daysPassed + 1, 1), duration);
                            const daysRemaining = Math.max(duration - daysPassed, 0);
                            const isCompleted = daysPassed >= duration;
                            const progress = Math.min((currentDay / duration) * 100, 100);
                            extractedPrescriptions.push({
                                id: `${app.id}-${prescription.medicine}`,
                                medicine: prescription.medicine,
                                dosage: prescription.dosage,
                                frequency: prescription.frequency,
                                duration: duration,
                                instructions: prescription.instructions || 'Take as prescribed',
                                appointmentDate: app.appointmentDate,
                                doctorName: app.doctor?.name || 'Doctor',
                                currentDay, daysRemaining, isCompleted, progress, daysPassed
                            });
                        });
                    }
                } catch (e) { console.error('Error parsing prescription:', e); }
            }
        });
        setPrescriptions(extractedPrescriptions);
    }, [user, appointments]);

    const filteredPrescriptions = prescriptions.filter(p => {
        if (filter === 'active') return !p.isCompleted;
        if (filter === 'completed') return p.isCompleted;
        return true;
    });

    const activePrescriptions = prescriptions.filter(p => !p.isCompleted).length;
    const completedPrescriptions = prescriptions.filter(p => p.isCompleted).length;

    const renderDayMarkers = (prescription) => {
        const maxDisplayDays = 20;
        const displayDays = Math.min(prescription.duration, maxDisplayDays);
        const markers = [];
        for (let i = 1; i <= displayDays; i++) {
            const isCompleted = i <= prescription.daysPassed;
            const isCurrent = i === prescription.currentDay && !prescription.isCompleted;
            markers.push(<div key={i} style={{ width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '600', background: isCompleted ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : isCurrent ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' : '#f1f5f9', color: isCompleted || isCurrent ? 'white' : '#94a3b8', border: isCurrent ? '2px solid #3b82f6' : 'none', boxShadow: isCompleted ? '0 2px 8px rgba(16, 185, 129, 0.3)' : 'none', transition: 'all 0.3s ease' }}>{isCompleted ? '✓' : i}</div>);
        }
        if (prescription.duration > maxDisplayDays) {
            markers.push(<div key="more" style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600', padding: '0 0.5rem' }}>+{prescription.duration - maxDisplayDays} more</div>);
        }
        return markers;
    };

    return (<div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}><div style={{ marginBottom: '2.5rem' }}><h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Pill size={32} style={{ color: '#10b981' }} />My Prescriptions</h1><p style={{ color: '#64748b', fontSize: '1rem' }}>Track your medication schedule and treatment progress</p></div><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}><div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '20px', padding: '1.75rem', color: 'white', boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)' }}><div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Total Prescriptions</div><div style={{ fontSize: '2.5rem', fontWeight: '700' }}>{prescriptions.length}</div></div><div style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', borderRadius: '20px', padding: '1.75rem', color: 'white', boxShadow: '0 8px 24px rgba(67, 233, 123, 0.3)' }}><div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Active Treatments</div><div style={{ fontSize: '2.5rem', fontWeight: '700' }}>{activePrescriptions}</div></div><div style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '20px', padding: '1.75rem', color: 'white', boxShadow: '0 8px 24px rgba(240, 147, 251, 0.3)' }}><div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Completed</div><div style={{ fontSize: '2.5rem', fontWeight: '700' }}>{completedPrescriptions}</div></div></div><div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: 'white', padding: '0.5rem', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>{[{ id: 'all', label: 'All Prescriptions', count: prescriptions.length }, { id: 'active', label: 'Active', count: activePrescriptions }, { id: 'completed', label: 'Completed', count: completedPrescriptions }].map(tab => (<button key={tab.id} onClick={() => setFilter(tab.id)} style={{ padding: '0.875rem 1.5rem', borderRadius: '12px', border: 'none', background: filter === tab.id ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' : 'transparent', color: filter === tab.id ? 'white' : '#64748b', fontWeight: filter === tab.id ? 600 : 500, cursor: 'pointer', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.3s ease', fontSize: '0.95rem' }}><Filter size={16} />{tab.label}<span style={{ background: filter === tab.id ? 'rgba(255,255,255,0.3)' : '#f1f5f9', padding: '0.25rem 0.625rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700' }}>{tab.count}</span></button>))}</div>{filteredPrescriptions.length === 0 ? (<div style={{ background: 'white', borderRadius: '20px', padding: '4rem 2rem', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}><Pill size={64} style={{ color: '#cbd5e1', marginBottom: '1rem' }} /><h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#64748b', marginBottom: '0.5rem' }}>No Prescriptions Found</h3><p style={{ color: '#94a3b8' }}>{filter === 'active' ? 'You have no active prescriptions at the moment.' : filter === 'completed' ? 'No completed prescriptions yet.' : 'Complete a consultation to receive prescriptions.'}</p></div>) : (<div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>{filteredPrescriptions.map(prescription => (<div key={prescription.id} style={{ background: 'white', borderRadius: '20px', padding: '2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden' }}><div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '200px', background: prescription.isCompleted ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', opacity: 0.05, borderRadius: '50%', transform: 'translate(40%, -40%)' }} /><div style={{ position: 'relative' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}><div style={{ flex: 1 }}><div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}><h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b', margin: 0 }}>{prescription.medicine}</h3><span style={{ padding: '0.375rem 0.875rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '600', background: prescription.isCompleted ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: 'white', boxShadow: prescription.isCompleted ? '0 2px 8px rgba(16, 185, 129, 0.3)' : '0 2px 8px rgba(59, 130, 246, 0.3)' }}>{prescription.isCompleted ? '✓ Completed' : 'Active'}</span></div><div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', color: '#64748b', fontSize: '0.9rem' }}><div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Pill size={16} /><span><strong>Dosage:</strong> {prescription.dosage}</span></div><div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16} /><span><strong>Frequency:</strong> {prescription.frequency}</span></div><div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={16} /><span><strong>Duration:</strong> {prescription.duration} days</span></div></div></div>{prescription.isCompleted && (<div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)' }}><CheckCircle size={48} color="white" /></div>)}</div><div style={{ background: '#f8fafc', padding: '1rem 1.25rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}><div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}><AlertCircle size={18} style={{ color: '#3b82f6', marginTop: '0.125rem', flexShrink: 0 }} /><div><div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '0.25rem', fontSize: '0.9rem' }}>Instructions</div><div style={{ color: '#64748b', fontSize: '0.9rem' }}>{prescription.instructions}</div></div></div></div>{!prescription.isCompleted && (<div style={{ marginBottom: '1.5rem' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}><span style={{ fontSize: '1.1rem', fontWeight: '600', color: '#1e293b' }}>Day {prescription.currentDay} of {prescription.duration}</span><span style={{ fontSize: '0.95rem', fontWeight: '600', color: '#3b82f6', background: '#eff6ff', padding: '0.375rem 0.875rem', borderRadius: '8px' }}>{prescription.daysRemaining} days remaining</span></div><div style={{ width: '100%', height: '12px', background: '#f1f5f9', borderRadius: '12px', overflow: 'hidden', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.06)' }}><div style={{ width: `${prescription.progress}%`, height: '100%', background: 'linear-gradient(90deg, #43e97b 0%, #38f9d7 100%)', borderRadius: '12px', transition: 'width 0.5s ease', boxShadow: '0 2px 8px rgba(67, 233, 123, 0.4)' }} /></div></div>)}<div><div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#64748b', marginBottom: '0.75rem' }}>Treatment Progress</div><div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', padding: '1rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>{renderDayMarkers(prescription)}</div></div><div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', fontSize: '0.85rem' }}><span>Prescribed by <strong style={{ color: '#1e293b' }}>{prescription.doctorName}</strong></span><span>Started on <strong style={{ color: '#1e293b' }}>{new Date(prescription.appointmentDate).toLocaleDateString()}</strong></span></div></div></div>))}</div>)}</div>);
};

export default Prescriptions;
