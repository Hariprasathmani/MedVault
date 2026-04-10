import React, { useState, useEffect } from 'react';
import { useAppointments } from '../../context/AppointmentContext';
import { useAuth } from '../../context/AuthContext';
import { Search, User, Calendar, FileText, Pill, Eye, Filter } from 'lucide-react';

const ConsultationHistory = () => {
    const { appointments } = useAppointments();
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [selectedConsultation, setSelectedConsultation] = useState(null);

    const doctorId = user?.id;

    // Get completed consultations
    const completedConsultations = appointments.filter(app => {
        const appDoctorId = app.doctor?.id || app.doctorId;
        return appDoctorId === doctorId && app.status?.toLowerCase() === 'completed' && app.consultationDataJson;
    }).map(app => {
        try {
            const consultationData = JSON.parse(app.consultationDataJson);
            return {
                ...app,
                consultationData
            };
        } catch (e) {
            return { ...app, consultationData: null };
        }
    }).filter(app => app.consultationData);

    // Filter consultations based on search and category
    const filteredConsultations = completedConsultations.filter(consultation => {
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const patientName = (consultation.patient?.name || consultation.patientName || '').toLowerCase();
            const diagnosis = (consultation.consultationData?.diagnosis || '').toLowerCase();
            const notes = (consultation.consultationData?.notes || '').toLowerCase();
            
            if (!patientName.includes(query) && !diagnosis.includes(query) && !notes.includes(query)) {
                return false;
            }
        }

        // Category filter
        if (filterCategory !== 'All') {
            const consultationType = consultation.consultationType || 'General';
            if (consultationType !== filterCategory) {
                return false;
            }
        }

        return true;
    });

    const categories = ['All', 'General', 'Follow-up', 'Emergency', 'Routine'];

    return (
        <div style={{ padding: '2rem', backgroundColor: '#F5F7FA', minHeight: '100vh' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    Consultation History
                </h1>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                    View all completed consultations with patient details, diagnosis, and prescriptions
                </p>
            </header>

            {/* Search and Filter Bar */}
            <div style={{ 
                backgroundColor: 'white', 
                borderRadius: '16px', 
                padding: '1.5rem',
                marginBottom: '2rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {/* Search Input */}
                    <div style={{ position: 'relative', flex: 1, minWidth: '300px' }}>
                        <Search 
                            size={20} 
                            style={{ 
                                position: 'absolute', 
                                left: '1rem', 
                                top: '50%', 
                                transform: 'translateY(-50%)',
                                color: '#9CA3AF'
                            }} 
                        />
                        <input
                            type="text"
                            placeholder="Search by patient name, diagnosis, or notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem 1rem 0.75rem 3rem',
                                border: '1px solid #E5E7EB',
                                borderRadius: '8px',
                                fontSize: '0.95rem',
                                outline: 'none'
                            }}
                        />
                    </div>

                    {/* Category Filter */}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <Filter size={18} color="#64748b" />
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            style={{
                                padding: '0.75rem 1rem',
                                border: '1px solid #E5E7EB',
                                borderRadius: '8px',
                                fontSize: '0.9rem',
                                outline: 'none',
                                cursor: 'pointer',
                                backgroundColor: 'white'
                            }}
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Results Count */}
                    <div style={{ 
                        padding: '0.75rem 1rem', 
                        backgroundColor: '#F3F4F6', 
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                        fontWeight: 500,
                        color: '#374151'
                    }}>
                        {filteredConsultations.length} Results
                    </div>
                </div>
            </div>

            {/* Consultations Grid */}
            {filteredConsultations.length === 0 ? (
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '3rem',
                    textAlign: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                }}>
                    <FileText size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>
                        No Consultations Found
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                        {searchQuery ? 'Try a different search term' : 'Complete consultations will appear here'}
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.5rem' }}>
                    {filteredConsultations.map((consultation) => {
                        const patientName = consultation.patient?.name || consultation.patientName || 'Unknown Patient';
                        const patientId = consultation.patient?.id || consultation.patientId;
                        const consultationDate = new Date(consultation.appointmentDate || consultation.date);
                        const { diagnosis, notes, prescriptions } = consultation.consultationData;

                        return (
                            <div 
                                key={consultation.id} 
                                style={{
                                    backgroundColor: 'white',
                                    borderRadius: '16px',
                                    padding: '1.5rem',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    cursor: 'pointer',
                                    border: selectedConsultation?.id === consultation.id ? '2px solid #7C3AED' : '2px solid transparent'
                                }}
                                onClick={() => setSelectedConsultation(consultation)}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.12)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                                }}
                            >
                                {/* Patient Info Header */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #E5E7EB' }}>
                                    <div style={{
                                        width: '56px',
                                        height: '56px',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '1.25rem',
                                        fontWeight: 'bold',
                                        flexShrink: 0
                                    }}>
                                        {patientName.charAt(0)}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0, marginBottom: '0.25rem' }}>
                                            {patientName}
                                        </h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#64748b' }}>
                                            <User size={14} />
                                            <span>Patient ID: #{patientId}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Consultation Details */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {/* Date */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#64748b' }}>
                                        <Calendar size={16} />
                                        <span>{consultationDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                    </div>

                                    {/* Diagnosis */}
                                    <div>
                                        <div style={{ 
                                            fontSize: '0.75rem', 
                                            fontWeight: 600, 
                                            color: '#7C3AED', 
                                            textTransform: 'uppercase',
                                            marginBottom: '0.5rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.4rem'
                                        }}>
                                            <FileText size={14} />
                                            Diagnosis
                                        </div>
                                        <div style={{ 
                                            fontSize: '0.95rem', 
                                            fontWeight: 600, 
                                            color: '#1F2937',
                                            padding: '0.75rem',
                                            backgroundColor: '#F9FAFB',
                                            borderRadius: '8px',
                                            borderLeft: '3px solid #7C3AED'
                                        }}>
                                            {diagnosis}
                                        </div>
                                    </div>

                                    {/* Notes Preview */}
                                    {notes && (
                                        <div>
                                            <div style={{ 
                                                fontSize: '0.75rem', 
                                                fontWeight: 600, 
                                                color: '#64748b', 
                                                textTransform: 'uppercase',
                                                marginBottom: '0.5rem'
                                            }}>
                                                Clinical Notes
                                            </div>
                                            <div style={{ 
                                                fontSize: '0.85rem', 
                                                color: '#475569',
                                                padding: '0.75rem',
                                                backgroundColor: '#F8FAFC',
                                                borderRadius: '8px',
                                                fontStyle: 'italic',
                                                maxHeight: '60px',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }}>
                                                {notes.length > 100 ? notes.substring(0, 100) + '...' : notes}
                                            </div>
                                        </div>
                                    )}

                                    {/* Prescriptions Count */}
                                    {prescriptions && prescriptions.length > 0 && (
                                        <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '0.5rem',
                                            padding: '0.75rem',
                                            backgroundColor: '#FEF3C7',
                                            borderRadius: '8px',
                                            fontSize: '0.9rem',
                                            fontWeight: 500,
                                            color: '#92400E'
                                        }}>
                                            <Pill size={16} />
                                            <span>{prescriptions.length} Prescription{prescriptions.length > 1 ? 's' : ''}</span>
                                        </div>
                                    )}
                                </div>

                                {/* View Details Button */}
                                <button
                                    style={{
                                        width: '100%',
                                        marginTop: '1rem',
                                        padding: '0.75rem',
                                        backgroundColor: '#7C3AED',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontSize: '0.9rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.5rem',
                                        transition: 'background-color 0.2s'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6D28D9'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7C3AED'}
                                >
                                    <Eye size={16} />
                                    View Full Details
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Detailed View Modal */}
            {selectedConsultation && (
                <div 
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '2rem'
                    }}
                    onClick={() => setSelectedConsultation(null)}
                >
                    <div 
                        style={{
                            backgroundColor: 'white',
                            borderRadius: '16px',
                            padding: '2rem',
                            maxWidth: '700px',
                            width: '100%',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
                                Consultation Details
                            </h2>
                            <button
                                onClick={() => setSelectedConsultation(null)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: '1.5rem',
                                    cursor: 'pointer',
                                    color: '#64748b',
                                    padding: '0.5rem'
                                }}
                            >
                                ×
                            </button>
                        </div>

                        {/* Patient Info */}
                        <div style={{ 
                            padding: '1.5rem', 
                            backgroundColor: '#F9FAFB', 
                            borderRadius: '12px',
                            marginBottom: '1.5rem'
                        }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>
                                Patient Information
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Name</div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                                        {selectedConsultation.patient?.name || selectedConsultation.patientName}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Patient ID</div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                                        #{selectedConsultation.patient?.id || selectedConsultation.patientId}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Consultation Date</div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                                        {new Date(selectedConsultation.appointmentDate || selectedConsultation.date).toLocaleDateString()}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Type</div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                                        {selectedConsultation.consultationType || 'General'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Diagnosis */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: '#7C3AED' }}>
                                Diagnosis
                            </h3>
                            <div style={{ 
                                padding: '1rem', 
                                backgroundColor: '#F5F3FF', 
                                borderRadius: '8px',
                                borderLeft: '4px solid #7C3AED',
                                fontSize: '0.95rem',
                                fontWeight: 500
                            }}>
                                {selectedConsultation.consultationData.diagnosis}
                            </div>
                        </div>

                        {/* Clinical Notes */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                                Clinical Notes
                            </h3>
                            <div style={{ 
                                padding: '1rem', 
                                backgroundColor: '#F8FAFC', 
                                borderRadius: '8px',
                                fontSize: '0.9rem',
                                lineHeight: '1.6',
                                color: '#475569'
                            }}>
                                {selectedConsultation.consultationData.notes}
                            </div>
                        </div>

                        {/* Prescriptions */}
                        {selectedConsultation.consultationData.prescriptions && selectedConsultation.consultationData.prescriptions.length > 0 && (
                            <div>
                                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                                    Prescriptions
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {selectedConsultation.consultationData.prescriptions.map((prescription, index) => (
                                        <div 
                                            key={index}
                                            style={{
                                                padding: '1rem',
                                                backgroundColor: '#FFFBEB',
                                                borderRadius: '8px',
                                                border: '1px solid #FDE68A'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#92400E' }}>
                                                    {prescription.medicine}
                                                </div>
                                                <div style={{ fontSize: '0.85rem', color: '#78350F' }}>
                                                    {prescription.dosage}
                                                </div>
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#78350F' }}>
                                                <span style={{ fontWeight: 500 }}>Frequency:</span> {prescription.frequency} | 
                                                <span style={{ fontWeight: 500 }}> Duration:</span> {prescription.duration}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConsultationHistory;
