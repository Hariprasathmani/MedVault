import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppointments } from '../../context/AppointmentContext';
import { useAuth } from '../../context/AuthContext';
import { Search, ChevronDown, MoreVertical, TrendingDown } from 'lucide-react';
import api from '../../utils/api';

const DoctorDashboard = () => {
    const { appointments } = useAppointments();
    const { user } = useAuth();
    const [patients, setPatients] = useState([]);
    const [selectedTab, setSelectedTab] = useState('my');
    const [searchTerm, setSearchTerm] = useState('');

    const doctorId = user?.id;

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                // Get unique patients from appointments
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
                                service: app.consultationType || 'HN',
                                status: app.status || 'Active',
                                assignment: 'Assigned'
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
    const inactiveCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        app.status?.toLowerCase() === 'cancelled'
    ).length;

    const hospitalizedCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        app.status?.toLowerCase() === 'approved'
    ).length;

    const activeCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        (app.status?.toLowerCase() === 'completed' || app.status?.toLowerCase() === 'active')
    ).length;

    const pendingCount = appointments.filter(app => 
        (app.doctor?.id || app.doctorId) === doctorId && 
        app.status?.toLowerCase() === 'pending'
    ).length;

    const stats = [
        { label: 'Inactive', value: inactiveCount, change: '-9.6%', color: '#E8E8E8', textColor: '#666' },
        { label: 'Hospitalized', value: hospitalizedCount, change: '-9.6%', color: '#7C3AED', textColor: '#fff' },
        { label: 'Active', value: activeCount, change: '-9.6%', color: '#10B981', textColor: '#fff' },
        { label: 'Pending', value: pendingCount, change: '-9.6%', color: '#06B6D4', textColor: '#fff' }
    ];

    // Get current month and dates
    const now = new Date();
    const monthName = now.toLocaleString('default', { month: 'long' });
    const currentDate = now.getDate();
    
    // Generate calendar dates
    const getDatesForWeek = () => {
        const dates = [];
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay()); // Start from Sunday
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            dates.push({
                day: date.toLocaleString('default', { weekday: 'short' }),
                date: date.getDate(),
                isToday: date.getDate() === currentDate
            });
        }
        return dates;
    };

    const weekDates = getDatesForWeek();

    // Get today's appointments for calendar
    const todayAppointments = appointments.filter(app => {
        const appDoctorId = app.doctor?.id || app.doctorId;
        const appDate = new Date(app.appointmentDate || app.date);
        return appDoctorId === doctorId && 
               appDate.toDateString() === now.toDateString() &&
               app.status?.toLowerCase() !== 'cancelled';
    });

    // Filter patients based on search
    const filteredPatients = patients.filter(patient =>
        patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.patientNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ padding: '2rem', backgroundColor: '#F5F7FA', minHeight: '100vh' }}>
            {/* Stats Cards */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '1.5rem', 
                marginBottom: '2rem' 
            }}>
                {stats.map((stat, index) => (
                    <div key={index} style={{
                        backgroundColor: stat.color,
                        color: stat.textColor,
                        padding: '1.5rem',
                        borderRadius: '16px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                    }}>
                        <div style={{ 
                            fontSize: '0.875rem', 
                            marginBottom: '0.5rem',
                            opacity: stat.textColor === '#fff' ? 0.9 : 0.7
                        }}>
                            {stat.label}
                        </div>
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between' 
                        }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: '600' }}>
                                {stat.value}
                            </div>
                            <div style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                fontSize: '0.875rem',
                                opacity: 0.8
                            }}>
                                <TrendingDown size={16} style={{ marginRight: '4px' }} />
                                {stat.change}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
                {/* Patient Overview */}
                <div style={{ 
                    backgroundColor: 'white', 
                    borderRadius: '16px', 
                    padding: '1.5rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                }}>
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        marginBottom: '1.5rem' 
                    }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', margin: 0 }}>
                            Patient Overview
                        </h2>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                onClick={() => setSelectedTab('all')}
                                style={{
                                    padding: '0.5rem 1rem',
                                    border: 'none',
                                    backgroundColor: selectedTab === 'all' ? '#F3F4F6' : 'transparent',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '0.875rem',
                                    fontWeight: '500',
                                    color: selectedTab === 'all' ? '#111827' : '#6B7280'
                                }}
                            >
                                All Patients
                            </button>
                            <button
                                onClick={() => setSelectedTab('my')}
                                style={{
                                    padding: '0.5rem 1rem',
                                    border: 'none',
                                    backgroundColor: selectedTab === 'my' ? '#6366F1' : 'transparent',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '0.875rem',
                                    fontWeight: '500',
                                    color: selectedTab === 'my' ? 'white' : '#6B7280'
                                }}
                            >
                                My Patients
                            </button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div style={{ 
                        position: 'relative', 
                        marginBottom: '1.5rem' 
                    }}>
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
                            placeholder="Search patient..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem 1rem 0.75rem 3rem',
                                border: '1px solid #E5E7EB',
                                borderRadius: '8px',
                                fontSize: '0.875rem',
                                outline: 'none'
                            }}
                        />
                    </div>

                    {/* Table */}
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #E5E7EB' }}>
                                    <th style={{ 
                                        padding: '0.75rem', 
                                        textAlign: 'left', 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600', 
                                        color: '#6B7280',
                                        textTransform: 'uppercase'
                                    }}>
                                        Name
                                    </th>
                                    <th style={{ 
                                        padding: '0.75rem', 
                                        textAlign: 'left', 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600', 
                                        color: '#6B7280',
                                        textTransform: 'uppercase'
                                    }}>
                                        Patient #
                                    </th>
                                    <th style={{ 
                                        padding: '0.75rem', 
                                        textAlign: 'left', 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600', 
                                        color: '#6B7280',
                                        textTransform: 'uppercase'
                                    }}>
                                        Service
                                    </th>
                                    <th style={{ 
                                        padding: '0.75rem', 
                                        textAlign: 'left', 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600', 
                                        color: '#6B7280',
                                        textTransform: 'uppercase'
                                    }}>
                                        Status
                                    </th>
                                    <th style={{ 
                                        padding: '0.75rem', 
                                        textAlign: 'left', 
                                        fontSize: '0.75rem', 
                                        fontWeight: '600', 
                                        color: '#6B7280',
                                        textTransform: 'uppercase'
                                    }}>
                                        Assignment
                                    </th>
                                    <th style={{ padding: '0.75rem' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPatients.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" style={{ 
                                            padding: '2rem', 
                                            textAlign: 'center', 
                                            color: '#9CA3AF' 
                                        }}>
                                            No patients found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredPatients.map((patient, index) => (
                                        <tr key={index} style={{ 
                                            borderBottom: '1px solid #F3F4F6',
                                            transition: 'background-color 0.2s'
                                        }}>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <div style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        borderRadius: '50%',
                                                        backgroundColor: index % 2 === 0 ? '#FEE2E2' : '#DBEAFE',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontWeight: '600',
                                                        color: index % 2 === 0 ? '#DC2626' : '#2563EB',
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        {patient.name?.charAt(0) || 'P'}
                                                    </div>
                                                    <span style={{ fontWeight: '500', fontSize: '0.875rem' }}>
                                                        {patient.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#6B7280' }}>
                                                {patient.patientNumber}
                                            </td>
                                            <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#6B7280' }}>
                                                {patient.service}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '12px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '500',
                                                        backgroundColor: patient.status === 'Active' ? '#D1FAE5' : '#FEF3C7',
                                                        color: patient.status === 'Active' ? '#065F46' : '#92400E',
                                                        width: 'fit-content'
                                                    }}>
                                                        {patient.status}
                                                    </span>
                                                    {patient.status === 'Pending' && (
                                                        <span style={{
                                                            display: 'inline-block',
                                                            padding: '0.25rem 0.75rem',
                                                            borderRadius: '12px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: '500',
                                                            backgroundColor: '#FEE2E2',
                                                            color: '#991B1B',
                                                            width: 'fit-content'
                                                        }}>
                                                            Hospitalized
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#6B7280' }}>
                                                {patient.assignment}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <button style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    color: '#9CA3AF'
                                                }}>
                                                    <MoreVertical size={20} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Calendar Widget */}
                <div style={{ 
                    backgroundColor: 'white', 
                    borderRadius: '16px', 
                    padding: '1.5rem',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    height: 'fit-content'
                }}>
                    <h3 style={{ 
                        fontSize: '1.25rem', 
                        fontWeight: '600', 
                        marginBottom: '1.5rem',
                        textAlign: 'center'
                    }}>
                        {monthName}
                    </h3>

                    {/* Week Days */}
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(7, 1fr)', 
                        gap: '0.5rem',
                        marginBottom: '1rem'
                    }}>
                        {weekDates.map((day, index) => (
                            <div key={index} style={{ textAlign: 'center' }}>
                                <div style={{ 
                                    fontSize: '0.75rem', 
                                    color: '#9CA3AF', 
                                    marginBottom: '0.5rem' 
                                }}>
                                    {day.day}
                                </div>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '50%',
                                    backgroundColor: day.isToday ? '#1F2937' : 'transparent',
                                    color: day.isToday ? 'white' : '#374151',
                                    fontWeight: day.isToday ? '600' : '400',
                                    fontSize: '0.875rem',
                                    margin: '0 auto'
                                }}>
                                    {day.date}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Today's Appointments */}
                    <div style={{ marginTop: '2rem' }}>
                        {todayAppointments.length > 0 ? (
                            todayAppointments.map((app, index) => (
                                <div key={index} style={{
                                    backgroundColor: '#10B981',
                                    borderRadius: '12px',
                                    padding: '1rem',
                                    marginBottom: '0.75rem',
                                    color: 'white'
                                }}>
                                    <div style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                                        {app.timeSlot || app.time}
                                    </div>
                                    <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                                        Checkup with {app.patient?.name || app.patientName}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.9, marginTop: '0.25rem' }}>
                                        {app.timeSlot || '07:30 - 08:30'}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ 
                                textAlign: 'center', 
                                color: '#9CA3AF', 
                                padding: '2rem',
                                fontSize: '0.875rem'
                            }}>
                                No appointments today
                            </div>
                        )}
                    </div>

                    {/* Time Marker */}
                    {todayAppointments.length > 0 && (
                        <div style={{ 
                            marginTop: '1.5rem', 
                            paddingTop: '1rem', 
                            borderTop: '1px solid #E5E7EB',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.875rem',
                            color: '#6B7280'
                        }}>
                            <div style={{ 
                                width: '8px', 
                                height: '8px', 
                                backgroundColor: '#EF4444', 
                                borderRadius: '50%' 
                            }}></div>
                            10:23
                            <div style={{ 
                                flex: 1, 
                                height: '1px', 
                                backgroundColor: '#E5E7EB' 
                            }}></div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
