import { useState, useEffect } from 'react';
import { FileText, Download, Eye, User, Calendar, Shield, Search, Filter, Activity, Clock, Folder } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const SharedRecords = () => {
    const { user } = useAuth();
    const [sharedRecords, setSharedRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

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

    const filteredRecords = selectedPatient
        ? selectedPatient.records.filter(record => {
            if (activeCategory !== 'All' && record.category !== activeCategory) return false;
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                return record.title?.toLowerCase().includes(query) ||
                       record.notes?.toLowerCase().includes(query) ||
                       record.category?.toLowerCase().includes(query);
            }
            return true;
        })
        : [];

    const totalRecords = sharedRecords.reduce((sum, patient) => sum + (patient.records?.length || 0), 0);
    const totalPatients = sharedRecords.length;

    if (loading) {
        return (
            <div style={{ 
                padding: '2.5rem',
                background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                        width: '60px', 
                        height: '60px', 
                        border: '4px solid #e2e8f0',
                        borderTopColor: '#7c3aed',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 1rem'
                    }} />
                    <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: '600' }}>Loading records...</p>
                </div>
            </div>
        );
    }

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
                                🔒 SHARED MEDICAL RECORDS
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
                            Shared Medical Records
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem', 
                            fontWeight: '500',
                            maxWidth: '600px'
                        }}>
                            View medical records shared by your patients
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
                            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', 
                            padding: '1.5rem 2rem', 
                            borderRadius: '20px',
                            boxShadow: '0 8px 24px rgba(6, 182, 212, 0.3)',
                            minWidth: '140px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Total Records
                            </div>
                            <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                                {totalRecords}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selectedPatient ? '320px 1fr' : '1fr', gap: '2rem', transition: 'all 0.3s ease' }}>
                {/* Patient List */}
                {!selectedPatient && sharedRecords.length > 0 && (
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
                        gap: '1.5rem',
                        gridColumn: '1 / -1'
                    }}>
                        {sharedRecords.map((item, idx) => (
                            <div
                                key={idx}
                                onClick={() => setSelectedPatient(item)}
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

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', position: 'relative' }}>
                                    <div style={{
                                        width: '64px',
                                        height: '64px',
                                        borderRadius: '18px',
                                        background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '1.75rem',
                                        fontWeight: '800',
                                        boxShadow: '0 8px 20px rgba(124, 58, 237, 0.3)'
                                    }}>
                                        {item.patientInfo?.name?.charAt(0) || 'P'}
                                    </div>
                                    <div>
                                        <h4 style={{ 
                                            margin: 0, 
                                            fontSize: '1.25rem', 
                                            fontWeight: '700',
                                            color: '#0f172a',
                                            marginBottom: '0.25rem',
                                            letterSpacing: '-0.3px'
                                        }}>
                                            {item.patientInfo?.name || 'Unknown Patient'}
                                        </h4>
                                        <p style={{ 
                                            margin: 0, 
                                            fontSize: '0.85rem', 
                                            color: '#64748b',
                                            fontWeight: '600'
                                        }}>
                                            ID: #{item.patientInfo?.id}
                                        </p>
                                    </div>
                                </div>

                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.75rem',
                                    padding: '1.25rem',
                                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                    borderRadius: '14px',
                                    border: '1px solid #e2e8f0'
                                }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '10px',
                                        background: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <Folder size={20} color="#7c3aed" />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Shared Records
                                        </div>
                                        <div style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: '800' }}>
                                            {item.records?.length || 0}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {selectedPatient && (
                    <>
                        {/* Patient Sidebar */}
                        <div>
                            <div style={{ 
                                background: 'white',
                                borderRadius: '20px',
                                padding: '2rem',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                border: '2px solid #e2e8f0',
                                position: 'sticky',
                                top: '2rem'
                            }}>
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '0.75rem', 
                                    marginBottom: '1.5rem',
                                    paddingBottom: '1.5rem',
                                    borderBottom: '2px solid #e2e8f0'
                                }}>
                                    <Shield size={20} color="#10b981" strokeWidth={2.5} />
                                    <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: 0, color: '#0f172a' }}>
                                        Patients with Access
                                    </h3>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {sharedRecords.map((item, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => setSelectedPatient(item)}
                                            style={{
                                                padding: '1.25rem',
                                                borderRadius: '14px',
                                                border: selectedPatient === item ? '2px solid #7c3aed' : '2px solid #e2e8f0',
                                                backgroundColor: selectedPatient === item ? '#f5f3ff' : 'white',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (selectedPatient !== item) {
                                                    e.currentTarget.style.borderColor = '#cbd5e1';
                                                    e.currentTarget.style.backgroundColor = '#f8fafc';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (selectedPatient !== item) {
                                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                                    e.currentTarget.style.backgroundColor = 'white';
                                                }
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <div style={{
                                                    width: '48px',
                                                    height: '48px',
                                                    borderRadius: '12px',
                                                    background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: 'white',
                                                    fontWeight: '800',
                                                    fontSize: '1.25rem',
                                                    boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
                                                }}>
                                                    {item.patientInfo?.name?.charAt(0) || 'P'}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>
                                                        {item.patientInfo?.name || 'Unknown Patient'}
                                                    </h4>
                                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>
                                                        {item.records?.length || 0} records
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => setSelectedPatient(null)}
                                    style={{
                                        width: '100%',
                                        marginTop: '1.5rem',
                                        padding: '1rem',
                                        borderRadius: '14px',
                                        border: '2px solid #e2e8f0',
                                        background: 'white',
                                        color: '#64748b',
                                        fontWeight: '700',
                                        fontSize: '0.9rem',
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
                                    ← Back to All Patients
                                </button>
                            </div>
                        </div>

                        {/* Records Display */}
                        <div>
                            {/* Patient Info Header */}
                            <div style={{ 
                                background: 'white',
                                borderRadius: '20px',
                                padding: '2rem',
                                marginBottom: '2rem',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                border: '2px solid #e2e8f0'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <div style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: '20px',
                                        background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '2rem',
                                        fontWeight: '800',
                                        boxShadow: '0 8px 20px rgba(124, 58, 237, 0.3)'
                                    }}>
                                        {selectedPatient.patientInfo?.name?.charAt(0) || 'P'}
                                    </div>
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>
                                            {selectedPatient.patientInfo?.name || 'Unknown Patient'}
                                        </h2>
                                        <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.95rem', fontWeight: '600' }}>
                                            Patient ID: #{selectedPatient.patientInfo?.id}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Search & Filter */}
                            <div style={{ marginBottom: '2rem' }}>
                                <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                                    <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                    <input
                                        type="text"
                                        placeholder="Search by title, notes, or category..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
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
                                
                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                    {categories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setActiveCategory(cat)}
                                            style={{
                                                padding: '0.75rem 1.5rem',
                                                borderRadius: '14px',
                                                border: activeCategory === cat ? 'none' : '2px solid #e2e8f0',
                                                backgroundColor: activeCategory === cat ? '#7c3aed' : 'white',
                                                color: activeCategory === cat ? 'white' : '#64748b',
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                                fontWeight: '700',
                                                fontSize: '0.9rem',
                                                transition: 'all 0.3s ease',
                                                boxShadow: activeCategory === cat ? '0 4px 12px rgba(124, 58, 237, 0.3)' : 'none'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (activeCategory !== cat) {
                                                    e.target.style.borderColor = '#cbd5e1';
                                                    e.target.style.backgroundColor = '#f8fafc';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (activeCategory !== cat) {
                                                    e.target.style.borderColor = '#e2e8f0';
                                                    e.target.style.backgroundColor = 'white';
                                                }
                                            }}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Records Grid */}
                            {filteredRecords.length === 0 ? (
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
                                        <FileText size={40} color="#94a3b8" />
                                    </div>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem' }}>
                                        No Records Found
                                    </h3>
                                    <p style={{ color: '#94a3b8', fontSize: '1rem' }}>
                                        {searchQuery ? 'Try adjusting your search criteria.' : 'No records in this category.'}
                                    </p>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                                    {filteredRecords.map(record => (
                                        <div key={record.id} style={{
                                            background: 'white',
                                            borderRadius: '20px',
                                            padding: '2rem',
                                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                            border: '2px solid #e2e8f0',
                                            display: 'flex',
                                            flexDirection: 'column',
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
                                        }}>
                                            <div style={{
                                                position: 'absolute',
                                                top: 0,
                                                right: 0,
                                                width: '150px',
                                                height: '150px',
                                                background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                                                opacity: 0.05,
                                                borderRadius: '50%',
                                                transform: 'translate(40%, -40%)'
                                            }} />

                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem', marginBottom: '1.5rem', position: 'relative' }}>
                                                <div style={{
                                                    width: '56px',
                                                    height: '56px',
                                                    borderRadius: '14px',
                                                    background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: 'white',
                                                    flexShrink: 0,
                                                    boxShadow: '0 4px 12px rgba(6, 182, 212, 0.3)'
                                                }}>
                                                    <FileText size={28} strokeWidth={2.5} />
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <h4 style={{
                                                        fontSize: '1.15rem',
                                                        marginBottom: '0.75rem',
                                                        fontWeight: '700',
                                                        color: '#0f172a',
                                                        letterSpacing: '-0.3px',
                                                        lineHeight: '1.3'
                                                    }}>
                                                        {record.title}
                                                    </h4>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                        <div style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '0.5rem',
                                                            padding: '0.4rem 0.875rem',
                                                            borderRadius: '10px',
                                                            background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                                                            border: '1px solid #bae6fd',
                                                            width: 'fit-content'
                                                        }}>
                                                            <Activity size={14} color="#0284c7" />
                                                            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0369a1' }}>
                                                                {record.category}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{
                                                display: 'grid',
                                                gridTemplateColumns: '1fr 1fr',
                                                gap: '0.75rem',
                                                marginBottom: '1.25rem'
                                            }}>
                                                <div style={{
                                                    padding: '0.875rem',
                                                    background: '#f8fafc',
                                                    borderRadius: '10px',
                                                    border: '1px solid #e2e8f0'
                                                }}>
                                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '600', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                        Uploaded
                                                    </div>
                                                    <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '700' }}>
                                                        {record.uploadDate ? new Date(record.uploadDate).toLocaleDateString() : 'Unknown'}
                                                    </div>
                                                </div>
                                                {record.documentDate && (
                                                    <div style={{
                                                        padding: '0.875rem',
                                                        background: '#f8fafc',
                                                        borderRadius: '10px',
                                                        border: '1px solid #e2e8f0'
                                                    }}>
                                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '600', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                            Document Date
                                                        </div>
                                                        <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '700' }}>
                                                            {new Date(record.documentDate).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {record.notes && (
                                                <p style={{
                                                    fontSize: '0.9rem',
                                                    color: '#475569',
                                                    marginBottom: '1.5rem',
                                                    padding: '1rem',
                                                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                                    borderRadius: '12px',
                                                    fontStyle: 'italic',
                                                    lineHeight: '1.6',
                                                    border: '1px solid #e2e8f0'
                                                }}>
                                                    "{record.notes}"
                                                </p>
                                            )}

                                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '1.5rem', borderTop: '2px solid #e2e8f0' }}>
                                                <button
                                                    onClick={async () => {
                                                        try {
                                                            const userStr = localStorage.getItem('medvault_user');
                                                            const user = userStr ? JSON.parse(userStr) : null;
                                                            const token = user?.token;
                                                            if (!token) { alert('Please login again'); return; }
                                                            const response = await fetch(`http://localhost:8080/api/records/view/${record.id}`, {
                                                                headers: { 'Authorization': `Bearer ${token}` }
                                                            });
                                                            if (!response.ok) { alert('Failed to view file'); return; }
                                                            const blob = await response.blob();
                                                            const url = window.URL.createObjectURL(blob);
                                                            window.open(url, '_blank');
                                                            setTimeout(() => window.URL.revokeObjectURL(url), 100);
                                                        } catch (error) {
                                                            alert('Failed to view file: ' + error.message);
                                                        }
                                                    }}
                                                    style={{
                                                        flex: 1,
                                                        padding: '1rem',
                                                        color: 'white',
                                                        border: 'none',
                                                        background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                                                        borderRadius: '12px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        fontSize: '0.9rem',
                                                        fontWeight: '700',
                                                        transition: 'all 0.3s ease',
                                                        boxShadow: '0 4px 12px rgba(6, 182, 212, 0.3)'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.transform = 'translateY(-2px)';
                                                        e.target.style.boxShadow = '0 8px 20px rgba(6, 182, 212, 0.4)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.transform = 'translateY(0)';
                                                        e.target.style.boxShadow = '0 4px 12px rgba(6, 182, 212, 0.3)';
                                                    }}
                                                >
                                                    <Eye size={18} strokeWidth={2.5} /> View
                                                </button>
                                                <button
                                                    onClick={async () => {
                                                        try {
                                                            const userStr = localStorage.getItem('medvault_user');
                                                            const user = userStr ? JSON.parse(userStr) : null;
                                                            const token = user?.token;
                                                            if (!token) { alert('Please login again'); return; }
                                                            const response = await fetch(`http://localhost:8080/api/records/download/${record.id}`, {
                                                                headers: { 'Authorization': `Bearer ${token}` }
                                                            });
                                                            if (!response.ok) { alert('Failed to download file'); return; }
                                                            const blob = await response.blob();
                                                            const url = window.URL.createObjectURL(blob);
                                                            const a = document.createElement('a');
                                                            a.href = url;
                                                            a.download = record.fileName || `${record.title}.pdf`;
                                                            document.body.appendChild(a);
                                                            a.click();
                                                            document.body.removeChild(a);
                                                            window.URL.revokeObjectURL(url);
                                                        } catch (error) {
                                                            alert('Failed to download file: ' + error.message);
                                                        }
                                                    }}
                                                    style={{
                                                        flex: 1,
                                                        padding: '1rem',
                                                        color: 'white',
                                                        border: 'none',
                                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                        borderRadius: '12px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        fontSize: '0.9rem',
                                                        fontWeight: '700',
                                                        transition: 'all 0.3s ease',
                                                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.transform = 'translateY(-2px)';
                                                        e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.4)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.transform = 'translateY(0)';
                                                        e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                                                    }}
                                                >
                                                    <Download size={18} strokeWidth={2.5} /> Download
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Empty State */}
                {!selectedPatient && sharedRecords.length === 0 && (
                    <div style={{
                        background: 'white',
                        borderRadius: '24px',
                        padding: '4rem 2rem',
                        textAlign: 'center',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                        border: '2px dashed #e2e8f0',
                        gridColumn: '1 / -1'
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
                            <Shield size={40} color="#94a3b8" />
                        </div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem' }}>
                            No Shared Records Yet
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: '500px', margin: '0 auto' }}>
                            No patients have shared their medical records with you yet. Records will appear here once patients grant you access.
                        </p>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default SharedRecords;
