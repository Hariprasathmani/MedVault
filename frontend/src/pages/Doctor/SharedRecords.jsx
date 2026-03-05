import React, { useState, useEffect } from 'react';
import { FileText, Download, Eye, User, Calendar, Shield } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const SharedRecords = () => {
    const { user } = useAuth();
    const [sharedRecords, setSharedRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPatient, setSelectedPatient] = useState(null);

    useEffect(() => {
        fetchSharedRecords();
    }, []);

    const fetchSharedRecords = async () => {
        try {
            const response = await api.get(`/records/shared/${user.id}`);
            if (response.data.success) {
                setSharedRecords(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching shared records:", error);
        } finally {
            setLoading(false);
        }
    };

    const categories = ['All', 'Prescriptions', 'Lab Report', 'Diagnosis'];
    const [activeCategory, setActiveCategory] = useState('All');

    const filteredRecords = selectedPatient
        ? selectedPatient.records.filter(record =>
            activeCategory === 'All' || record.category === activeCategory
        )
        : [];

    if (loading) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={{ padding: '2rem' }}>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    Shared Medical Records
                </h1>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                    View medical records shared by your patients
                </p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
                {/* Patient List */}
                <div>
                    <div className="card" style={{ padding: '1rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Shield size={18} color="#10b981" />
                            Patients with Access
                        </h3>

                        {sharedRecords.length === 0 ? (
                            <p style={{ fontSize: '0.85rem', color: '#94a3b8', textAlign: 'center', padding: '2rem 0' }}>
                                No patients have shared records with you yet.
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {sharedRecords.map((item, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => setSelectedPatient(item)}
                                        style={{
                                            padding: '1rem',
                                            borderRadius: '8px',
                                            border: selectedPatient === item ? '2px solid #7C3AED' : '1px solid #e2e8f0',
                                            backgroundColor: selectedPatient === item ? '#f5f3ff' : 'white',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '50%',
                                                background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'white',
                                                fontWeight: 'bold'
                                            }}>
                                                {item.patientInfo?.name?.charAt(0) || 'P'}
                                            </div>
                                            <div>
                                                <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>
                                                    {item.patientInfo?.name || 'Unknown Patient'}
                                                </h4>
                                                <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                                                    {item.records?.length || 0} records
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Records Display */}
                <div>
                    {!selectedPatient ? (
                        <div className="card" style={{
                            padding: '3rem',
                            textAlign: 'center',
                            backgroundColor: '#f8fafc',
                            border: '2px dashed #e2e8f0'
                        }}>
                            <User size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>
                                Select a Patient
                            </h3>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                                Choose a patient from the list to view their shared medical records
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Patient Info Header */}
                            <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{
                                        width: '64px',
                                        height: '64px',
                                        borderRadius: '16px',
                                        background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '1.5rem',
                                        fontWeight: 'bold'
                                    }}>
                                        {selectedPatient.patientInfo?.name?.charAt(0) || 'P'}
                                    </div>
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>
                                            {selectedPatient.patientInfo?.name || 'Unknown Patient'}
                                        </h2>
                                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
                                            Patient ID: #{selectedPatient.patientInfo?.id}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Category Filters */}
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', overflowX: 'auto' }}>
                                {categories.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setActiveCategory(cat)}
                                        style={{
                                            padding: '0.5rem 1.25rem',
                                            borderRadius: '20px',
                                            border: activeCategory === cat ? 'none' : '1px solid #e2e8f0',
                                            backgroundColor: activeCategory === cat ? '#7C3AED' : 'white',
                                            color: activeCategory === cat ? 'white' : '#64748b',
                                            cursor: 'pointer',
                                            whiteSpace: 'nowrap',
                                            fontWeight: activeCategory === cat ? 600 : 400,
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            {/* Records Grid */}
                            {filteredRecords.length === 0 ? (
                                <div className="card" style={{
                                    padding: '3rem',
                                    textAlign: 'center',
                                    backgroundColor: '#f8fafc',
                                    border: '2px dashed #e2e8f0'
                                }}>
                                    <FileText size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
                                    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                                        No records found in this category
                                    </p>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                                    {filteredRecords.map(record => (
                                        <div key={record.id} className="card" style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                    <div style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        borderRadius: '8px',
                                                        backgroundColor: '#f1f5f9',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#64748b'
                                                    }}>
                                                        <FileText size={20} />
                                                    </div>
                                                    <div>
                                                        <h4 style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>{record.title}</h4>
                                                        <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                                                            {record.category}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {record.notes && (
                                                <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                                                    {record.notes}
                                                </p>
                                            )}

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '1rem' }}>
                                                <Calendar size={14} />
                                                <span>Uploaded: {record.uploadDate ? new Date(record.uploadDate).toLocaleDateString() : 'Unknown'}</span>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                                                <button
                                                    onClick={() => alert(`Viewing ${record.title}`)}
                                                    style={{ padding: '0.4rem', color: '#64748b', border: 'none', background: '#f8fafc', borderRadius: '6px', cursor: 'pointer' }}
                                                    title="View"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button
                                                    onClick={() => alert(`Downloading ${record.title}`)}
                                                    style={{ padding: '0.4rem', color: '#64748b', border: 'none', background: '#f8fafc', borderRadius: '6px', cursor: 'pointer' }}
                                                    title="Download"
                                                >
                                                    <Download size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SharedRecords;
