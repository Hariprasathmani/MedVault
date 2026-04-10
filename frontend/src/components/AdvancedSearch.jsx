import React, { useState } from 'react';
import { Search, Filter, X, Calendar, User, FileText } from 'lucide-react';

const AdvancedSearch = ({ onSearch, type = 'appointments' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [filters, setFilters] = useState({
        searchTerm: '',
        dateFrom: '',
        dateTo: '',
        status: '',
        type: ''
    });

    const handleSearch = () => {
        onSearch(filters);
        setIsOpen(false);
    };

    const clearFilters = () => {
        const emptyFilters = {
            searchTerm: '',
            dateFrom: '',
            dateTo: '',
            status: '',
            type: ''
        };
        setFilters(emptyFilters);
        onSearch(emptyFilters);
    };

    return (
        <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder={`Search ${type}...`}
                        value={filters.searchTerm}
                        onChange={(e) => setFilters({...filters, searchTerm: e.target.value})}
                        style={{
                            width: '100%',
                            padding: '0.75rem 1rem 0.75rem 3rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            fontSize: '0.9rem'
                        }}
                    />
                </div>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="btn btn-outline"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem' }}
                >
                    <Filter size={18} />
                    Filters
                </button>
                <button
                    onClick={handleSearch}
                    className="btn btn-primary"
                    style={{ padding: '0.75rem 1.5rem' }}
                >
                    Search
                </button>
            </div>

            {isOpen && (
                <div className="card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Advanced Filters</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 500 }}>
                                <Calendar size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                                Date From
                            </label>
                            <input
                                type="date"
                                value={filters.dateFrom}
                                onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 500 }}>
                                <Calendar size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                                Date To
                            </label>
                            <input
                                type="date"
                                value={filters.dateTo}
                                onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 500 }}>
                                <FileText size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                                Status
                            </label>
                            <select
                                value={filters.status}
                                onChange={(e) => setFilters({...filters, status: e.target.value})}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                            >
                                <option value="">All Statuses</option>
                                <option value="PENDING">Pending</option>
                                <option value="APPROVED">Approved</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="REJECTED">Rejected</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 500 }}>
                                <User size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                                Type
                            </label>
                            <select
                                value={filters.type}
                                onChange={(e) => setFilters({...filters, type: e.target.value})}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                            >
                                <option value="">All Types</option>
                                <option value="In-person">In-person</option>
                                <option value="Video">Video</option>
                                <option value="Phone">Phone</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                        <button
                            onClick={clearFilters}
                            className="btn btn-outline"
                            style={{ flex: 1 }}
                        >
                            Clear All
                        </button>
                        <button
                            onClick={handleSearch}
                            className="btn btn-primary"
                            style={{ flex: 1 }}
                        >
                            Apply Filters
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdvancedSearch;
