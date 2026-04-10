import React, { useState, useEffect, useRef } from 'react';
import { FileText, Download, Trash2, Upload, Eye, Shield, Users, Lock, Unlock } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const MedicalRecords = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('records'); // 'records' or 'consent'
    const [records, setRecords] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All Records');
    const [dragActive, setDragActive] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [documentDate, setDocumentDate] = useState('');
    const fileInputRef = useRef(null);

    // Consent Management State
    const [doctors, setDoctors] = useState([]);
    const [doctorSearchQuery, setDoctorSearchQuery] = useState('');
    const [sharedAccess, setSharedAccess] = useState([]);

    // Handle URL query parameters for category filtering
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const category = params.get('category');
        if (category) {
            setActiveCategory(category);
        }
    }, [location.search]);


    const fetchInitialData = async () => {
        try {
            // Fetch records
            const recordsRes = await api.get('/records/my');
            if (recordsRes.data.success) {
                setRecords(recordsRes.data.data);
            }

            // Fetch doctors for consent sharing
            const docsRes = await api.get('/doctors');
            if (docsRes.data.success) {
                setDoctors(docsRes.data.data);
            }

            // Fetch existing access grants
            console.log("Fetching access grants...");
            const accessRes = await api.get('/records/access/my');
            console.log("Access grants response:", accessRes.data);
            if (accessRes.data.success) {
                console.log("Setting shared access to:", accessRes.data.data);
                setSharedAccess(accessRes.data.data);
            } else {
                console.error("Failed to fetch access grants:", accessRes.data.message);
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const files = e.dataTransfer.files;
        if (files && files[0]) {
            handleUpload(files[0]);
        }
    };

    const handleUpload = async (file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', file.name);
        formData.append('category', activeCategory === 'All Records' ? 'Lab Report' : activeCategory.replace(/s$/, '')); // Use active category
        formData.append('notes', '');
        if (documentDate) {
            formData.append('documentDate', documentDate);
        }

        setIsUploading(true);
        try {
            const response = await api.post('/records', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                }
            });
            if (response.data.success) {
                alert(`File "${file.name}" uploaded and encrypted successfully!`);
                fetchInitialData(); // Refresh the list
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("Failed to upload file");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this record?")) {
            try {
                const response = await api.delete(`/records/${id}`);
                if (response.data.success) {
                    setRecords(records.filter(r => r.id !== id));
                    alert("Record deleted successfully");
                }
            } catch (error) {
                console.error("Delete error:", error);
                alert("Failed to delete record");
            }
        }
    };

    const categories = ['All Records', 'Prescriptions', 'Lab Report', 'Diagnosis'];

    const filteredRecords = records.filter(record => {
        // Category filter - handle both singular and plural forms
        if (activeCategory !== 'All Records') {
            const recordCategory = record.recordType || record.category || '';
            const categoryMatch = 
                recordCategory === activeCategory || 
                recordCategory + 's' === activeCategory ||
                recordCategory === activeCategory.replace(/s$/, ''); // Remove trailing 's'
            
            if (!categoryMatch) {
                return false;
            }
        }
        
        // Enhanced search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesTitle = record.title?.toLowerCase().includes(query);
            const matchesNotes = record.description?.toLowerCase().includes(query) || record.notes?.toLowerCase().includes(query);
            const matchesCategory = (record.recordType || record.category || '').toLowerCase().includes(query);
            const matchesPatient = user?.name?.toLowerCase().includes(query);
            
            if (!matchesTitle && !matchesNotes && !matchesCategory && !matchesPatient) {
                return false;
            }
        }
        
        return true;
    });

    const handleGrantAccess = async (doctorId) => {
        try {
            console.log("Granting access to doctor ID:", doctorId);
            const res = await api.post('/records/access/grant', { doctorId, days: 30 });
            console.log("Grant access response:", res.data);
            if (res.data.success) {
                alert("Access granted successfully");
                // Refresh access grants from server
                try {
                    console.log("Refreshing access grants...");
                    const accessRes = await api.get('/records/access/my');
                    console.log("Refresh access grants response:", accessRes.data);
                    if (accessRes.data.success) {
                        console.log("Setting shared access to:", accessRes.data.data);
                        setSharedAccess(accessRes.data.data);
                    } else {
                        console.error("Failed to refresh access grants:", accessRes.data.message);
                        // Still show success since the grant worked, just refresh failed
                    }
                } catch (refreshError) {
                    console.error("Error refreshing access grants:", refreshError);
                    // Still show success since the grant worked, just refresh failed
                }
            }
        } catch (err) {
            console.error("Grant access error:", err);
            alert("Failed to grant access: " + (err.response?.data?.message || err.message));
        }
    };

    const handleRevokeAccess = async (doctorId) => {
        try {
            const res = await api.post('/records/access/revoke', { doctorId });
            if (res.data.success) {
                alert("Access revoked");
                // Refresh access grants from server
                try {
                    const accessRes = await api.get('/records/access/my');
                    if (accessRes.data.success) {
                        setSharedAccess(accessRes.data.data);
                    } else {
                        console.error("Failed to refresh access grants:", accessRes.data.message);
                    }
                } catch (refreshError) {
                    console.error("Error refreshing access grants:", refreshError);
                }
            }
        } catch (err) {
            console.error("Revoke access error:", err);
            alert("Failed to revoke access: " + (err.response?.data?.message || err.message));
        }
    };

    const hasAccess = (doctorId) => sharedAccess.some(s => s.doctorId === doctorId);

    const filteredDoctors = doctors.filter(d => d.name.toLowerCase().includes(doctorSearchQuery.toLowerCase()) || d.specialty.toLowerCase().includes(doctorSearchQuery.toLowerCase()));

    return (
        <div style={{ padding: '2rem', maxWidth: '1600px', margin: '0 auto', background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)', minHeight: '100vh', borderRadius: '24px' }}>
            <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <FileText size={40} style={{ color: '#667eea' }} />
                        Medical Records
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '500' }}>Securely store and share your medical history with end-to-end encryption</p>
                </div>

                <div style={{ display: 'flex', background: 'white', padding: '0.5rem', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '2px solid #e2e8f0' }}>
                    <button
                        onClick={() => setActiveTab('records')}
                        style={{ padding: '0.875rem 1.5rem', borderRadius: '12px', border: 'none', background: activeTab === 'records' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent', color: activeTab === 'records' ? 'white' : '#64748b', fontWeight: activeTab === 'records' ? 700 : 500, boxShadow: activeTab === 'records' ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.3s ease', fontSize: '0.95rem' }}
                    >
                        <FileText size={18} /> My Records
                    </button>
                    <button
                        onClick={() => setActiveTab('consent')}
                        style={{ padding: '0.875rem 1.5rem', borderRadius: '12px', border: 'none', background: activeTab === 'consent' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'transparent', color: activeTab === 'consent' ? 'white' : '#64748b', fontWeight: activeTab === 'consent' ? 700 : 500, boxShadow: activeTab === 'consent' ? '0 4px 12px rgba(16, 185, 129, 0.4)' : 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.3s ease', fontSize: '0.95rem' }}
                    >
                        <Shield size={18} /> Consent Management
                    </button>
                </div>
            </div>

            {activeTab === 'records' ? (
                <>
                    {/* Upload Area */}
                    <div
                        style={{
                            marginBottom: '2rem',
                            border: dragActive ? '3px dashed #667eea' : '3px dashed #e2e8f0',
                            background: dragActive ? 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)' : 'white',
                            textAlign: 'center',
                            padding: '4rem 3rem',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                            borderRadius: '24px',
                            boxShadow: dragActive ? '0 12px 40px rgba(102, 126, 234, 0.2)' : '0 4px 20px rgba(0,0,0,0.08)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        <div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '200px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 0.05, borderRadius: '50%', transform: 'translate(40%, -40%)' }} />
                        <div
                            onClick={() => fileInputRef.current.click()}
                            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', position: 'relative' }}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={(e) => e.target.files[0] && handleUpload(e.target.files[0])}
                                style={{ display: 'none' }}
                            />
                            <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '24px', color: 'white', boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)' }}>
                                <Upload size={48} />
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: '700', color: '#1e293b' }}>Click to upload or drag and drop</h3>
                                <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: '500' }}>SVG, PNG, JPG or PDF (max. 10MB)</p>
                                <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.5rem' }}>Your files are encrypted with AES-256 encryption</p>
                            </div>
                            <button style={{ padding: '1rem 2.5rem', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', fontSize: '1.05rem', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', gap: '0.75rem' }} type="button" onMouseEnter={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)'; }}><Upload size={20} />Select File</button>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                            type="text"
                            placeholder="Search by title, notes, category, or patient name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ flex: 1, minWidth: '300px', padding: '1rem 1.25rem', borderRadius: '14px', border: '2px solid #e2e8f0', fontSize: '0.95rem', fontWeight: '500', transition: 'all 0.3s ease', outline: 'none', background: 'white' }}
                            onFocus={(e) => e.target.style.borderColor = '#667eea'}
                            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                        />
                        <input
                            type="date"
                            value={documentDate}
                            onChange={(e) => setDocumentDate(e.target.value)}
                            style={{ padding: '1rem 1.25rem', borderRadius: '14px', border: '2px solid #e2e8f0', fontWeight: '500', transition: 'all 0.3s ease', outline: 'none', background: 'white' }}
                            title="Document Date (for new uploads)"
                            placeholder="Document Date"
                            onFocus={(e) => e.target.style.borderColor = '#667eea'}
                            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                style={{ padding: '1rem 1.5rem', borderRadius: '14px', border: '2px solid #e2e8f0', background: 'white', color: '#64748b', cursor: 'pointer', fontSize: '0.95rem', fontWeight: '600', transition: 'all 0.3s ease' }}
                                onMouseEnter={(e) => { e.target.style.background = '#f8fafc'; e.target.style.borderColor = '#cbd5e1'; }}
                                onMouseLeave={(e) => { e.target.style.background = 'white'; e.target.style.borderColor = '#e2e8f0'; }}
                            >
                                Clear Search
                            </button>
                        )}
                    </div>

                    {/* Filters */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                style={{
                                    borderRadius: '16px',
                                    padding: '0.875rem 1.75rem',
                                    border: '2px solid',
                                    borderColor: activeCategory === cat ? '#667eea' : '#e2e8f0',
                                    background: activeCategory === cat ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'white',
                                    color: activeCategory === cat ? 'white' : '#64748b',
                                    whiteSpace: 'nowrap',
                                    cursor: 'pointer',
                                    fontWeight: activeCategory === cat ? 700 : 500,
                                    fontSize: '0.95rem',
                                    transition: 'all 0.3s ease',
                                    boxShadow: activeCategory === cat ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none'
                                }}
                                onMouseEnter={(e) => { if (activeCategory !== cat) { e.target.style.borderColor = '#667eea'; e.target.style.transform = 'translateY(-2px)'; } }}
                                onMouseLeave={(e) => { if (activeCategory !== cat) { e.target.style.borderColor = '#e2e8f0'; e.target.style.transform = 'translateY(0)'; } }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Records Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                        {filteredRecords.length === 0 ? (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                <FileText size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                                <p>No records found. {searchQuery ? 'Try a different search term.' : 'Upload your first medical record above.'}</p>
                            </div>
                        ) : (
                            filteredRecords.map(record => (
                                <div key={record.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            borderRadius: '10px',
                                            backgroundColor: '#e0f2fe',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#0ea5e9',
                                            flexShrink: 0
                                        }}>
                                            <FileText size={24} />
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: 600 }}>{record.title}</h4>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                    <span style={{ fontWeight: 500, color: '#7C3AED' }}>Patient:</span> {user?.name || 'Unknown'}
                                                </p>
                                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                                                    <span style={{ fontWeight: 500 }}>Category:</span> {record.recordType || record.category || 'Uncategorized'}
                                                </p>
                                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                                                    <span style={{ fontWeight: 500 }}>Uploaded:</span> {record.uploadDate ? new Date(record.uploadDate).toLocaleDateString() : 'Unknown'}
                                                </p>
                                                {record.documentDate && (
                                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                                                        <span style={{ fontWeight: 500 }}>Document Date:</span> {new Date(record.documentDate).toLocaleDateString()}
                                                    </p>
                                                )}
                                                {record.notes && (
                                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.3rem', fontStyle: 'italic' }}>
                                                        "{record.notes}"
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                        <button
                                            onClick={async () => {
                                                try {
                                                    const token = JSON.parse(localStorage.getItem('medvault_user')).token;
                                                    const response = await fetch(`http://localhost:8080/api/records/download/${record.id}`, {
                                                        method: 'GET',
                                                        headers: {
                                                            'Authorization': `Bearer ${token}`
                                                        }
                                                    });
                                                    
                                                    if (!response.ok) {
                                                        const errorData = await response.json();
                                                        throw new Error(errorData.message || 'Failed to fetch file');
                                                    }
                                                    
                                                    const blob = await response.blob();
                                                    const url = window.URL.createObjectURL(blob);
                                                    window.open(url, '_blank');
                                                    setTimeout(() => window.URL.revokeObjectURL(url), 1000);
                                                } catch (error) {
                                                    console.error('View error:', error);
                                                    alert(`Failed to view file: ${error.message}`);
                                                }
                                            }}
                                            className="btn btn-outline"
                                            style={{ flex: 1, padding: '0.6rem', color: '#0ea5e9', border: '1px solid #e0f2fe', background: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.9rem' }}
                                            title="View"
                                        >
                                            <Eye size={16} /> View
                                        </button>
                                        <button
                                            onClick={async () => {
                                                try {
                                                    const token = JSON.parse(localStorage.getItem('medvault_user')).token;
                                                    const response = await fetch(`http://localhost:8080/api/records/download/${record.id}`, {
                                                        method: 'GET',
                                                        headers: {
                                                            'Authorization': `Bearer ${token}`
                                                        }
                                                    });
                                                    
                                                    if (!response.ok) {
                                                        const errorData = await response.json();
                                                        throw new Error(errorData.message || 'Failed to fetch file');
                                                    }
                                                    
                                                    const blob = await response.blob();
                                                    const url = window.URL.createObjectURL(blob);
                                                    const link = document.createElement('a');
                                                    link.href = url;
                                                    link.download = record.title || 'medical-record';
                                                    document.body.appendChild(link);
                                                    link.click();
                                                    document.body.removeChild(link);
                                                    window.URL.revokeObjectURL(url);
                                                } catch (error) {
                                                    console.error('Download error:', error);
                                                    alert(`Failed to download file: ${error.message}`);
                                                }
                                            }}
                                            className="btn btn-outline"
                                            style={{ flex: 1, padding: '0.6rem', color: '#10b981', border: '1px solid #d1fae5', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.9rem' }}
                                            title="Download"
                                        >
                                            <Download size={16} /> Download
                                        </button>
                                        <button
                                            onClick={() => handleDelete(record.id)}
                                            className="btn btn-outline"
                                            style={{ padding: '0.6rem 0.8rem', color: '#ef4444', border: '1px solid #fee2e2', background: '#fef2f2' }}
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: '2rem' }}>

                    {/* Doctors Search for Sharing */}
                    <div>
                        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Users size={20} color="#0ea5e9" /> Share Records with Doctors</h3>
                            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>Search for doctors within the MedVault network to grant them temporary access to your medical history.</p>

                            <input
                                type="text"
                                placeholder="Search by doctor name or specialty..."
                                value={doctorSearchQuery}
                                onChange={(e) => setDoctorSearchQuery(e.target.value)}
                                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}
                            />

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {filteredDoctors.length === 0 ? (
                                    <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1rem' }}>No doctors found.</p>
                                ) : (
                                    filteredDoctors.slice(0, 5).map(doc => (
                                        <div key={doc.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontWeight: 'bold' }}>
                                                    {doc.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 style={{ margin: 0 }}>{doc.name}</h4>
                                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{doc.specialty}</p>
                                                </div>
                                            </div>
                                            <div>
                                                {hasAccess(doc.id) ? (
                                                    <button onClick={() => handleRevokeAccess(doc.id)} style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #ef4444', color: '#ef4444', backgroundColor: '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                                                        <Lock size={14} /> Revoke
                                                    </button>
                                                ) : (
                                                    <button onClick={() => handleGrantAccess(doc.id)} style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #10b981', color: '#10b981', backgroundColor: '#f0fdf4', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                                                        <Unlock size={14} /> Grant (30 days)
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Active Shared Access Sidebar */}
                    <div>
                        <div className="card" style={{ padding: '1.5rem' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.1rem' }}><Shield size={18} color="#10b981" /> Active Grants</h3>

                            {sharedAccess.length === 0 ? (
                                <p style={{ fontSize: '0.85rem', color: '#94a3b8', textAlign: 'center', padding: '2rem 0' }}>You have not shared your records with any doctor.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {sharedAccess.map(access => (
                                        <div key={access.doctorId} style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', borderLeft: '3px solid #10b981' }}>
                                            <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>{access.doctorName}</p>
                                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>
                                                Expires in {access.daysRemaining} days
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default MedicalRecords;
