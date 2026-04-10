import { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Trash2, Save, AlertCircle, CheckCircle, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppointments } from '../../context/AppointmentContext';

const AvailabilityManagement = () => {
    const { user } = useAuth();
    const { availability, updateDoctorAvailability } = useAppointments();

    const defaultAvailability = {
        workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        startTime: '09:00',
        endTime: '17:00',
        duration: 30,
        blockedDates: []
    };

    const doctorId = user?.id;
    const currentAvailability = (doctorId && availability[doctorId]) ? {
        ...defaultAvailability,
        ...availability[doctorId],
        workingDays: availability[doctorId].workingDays || defaultAvailability.workingDays,
        blockedDates: availability[doctorId].blockedDates || defaultAvailability.blockedDates
    } : defaultAvailability;

    const [localSchedule, setLocalSchedule] = useState(currentAvailability);
    const [newBlockedDate, setNewBlockedDate] = useState('');
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        if (doctorId && availability[doctorId]) {
            setLocalSchedule({
                ...defaultAvailability,
                ...availability[doctorId],
                workingDays: availability[doctorId].workingDays || defaultAvailability.workingDays,
                blockedDates: availability[doctorId].blockedDates || defaultAvailability.blockedDates
            });
        }
    }, [availability, doctorId]);

    const toggleDay = (day) => {
        const newDays = localSchedule.workingDays.includes(day)
            ? localSchedule.workingDays.filter(d => d !== day)
            : [...localSchedule.workingDays, day];
        setLocalSchedule({ ...localSchedule, workingDays: newDays });
    };

    const handleSave = async () => {
        if (!doctorId) {
            alert('Error: Doctor ID not found. Please log in again.');
            return;
        }
        try {
            await updateDoctorAvailability(doctorId, localSchedule);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (error) {
            alert('Failed to save settings: ' + (error.response?.data?.message || error.message));
        }
    };

    const addBlockedDate = () => {
        if (newBlockedDate && !localSchedule.blockedDates.includes(newBlockedDate)) {
            setLocalSchedule({
                ...localSchedule,
                blockedDates: [...localSchedule.blockedDates, newBlockedDate]
            });
            setNewBlockedDate('');
        }
    };

    const removeBlockedDate = (date) => {
        setLocalSchedule({
            ...localSchedule,
            blockedDates: localSchedule.blockedDates.filter(d => d !== date)
        });
    };

    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const workingDaysCount = localSchedule.workingDays.length;
    const blockedDatesCount = localSchedule.blockedDates.length;
    const hoursPerDay = localSchedule.endTime && localSchedule.startTime 
        ? parseInt(localSchedule.endTime.split(':')[0]) - parseInt(localSchedule.startTime.split(':')[0])
        : 8;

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
                                ⏰ SCHEDULE MANAGEMENT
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
                            Availability Settings
                        </h1>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem', 
                            fontWeight: '500',
                            maxWidth: '600px'
                        }}>
                            Configure your working hours and consultation rules.
                        </p>
                    </div>

                    {/* Stats */}
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                            padding: '1.5rem 2rem', 
                            borderRadius: '20px',
                            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)',
                            minWidth: '140px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Working Days
                            </div>
                            <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                                {workingDaysCount}
                            </div>
                        </div>
                        <div style={{ 
                            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
                            padding: '1.5rem 2rem', 
                            borderRadius: '20px',
                            boxShadow: '0 8px 24px rgba(245, 158, 11, 0.3)',
                            minWidth: '140px',
                            textAlign: 'center'
                        }}>
                            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Hours/Day
                            </div>
                            <div style={{ color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                                {hoursPerDay}h
                            </div>
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <button 
                    onClick={handleSave}
                    style={{ 
                        marginTop: '2rem',
                        padding: '1.25rem 2.5rem',
                        borderRadius: '14px',
                        border: 'none',
                        background: saveSuccess ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                        color: 'white',
                        fontWeight: '700',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        boxShadow: saveSuccess ? '0 8px 20px rgba(16, 185, 129, 0.4)' : '0 8px 20px rgba(124, 58, 237, 0.4)',
                        transition: 'all 0.3s ease',
                        letterSpacing: '0.3px'
                    }}
                    onMouseEnter={(e) => {
                        if (!saveSuccess) {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 12px 28px rgba(124, 58, 237, 0.5)';
                        }
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = saveSuccess ? '0 8px 20px rgba(16, 185, 129, 0.4)' : '0 8px 20px rgba(124, 58, 237, 0.4)';
                    }}
                >
                    {saveSuccess ? <CheckCircle size={22} strokeWidth={2.5} /> : <Save size={22} strokeWidth={2.5} />}
                    {saveSuccess ? 'Saved Successfully!' : 'Save Changes'}
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Working Schedule Card */}
                <div style={{ 
                    background: 'white',
                    borderRadius: '20px',
                    padding: '2rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    border: '2px solid #e2e8f0',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ 
                        position: 'absolute', 
                        top: 0, 
                        right: 0, 
                        width: '200px', 
                        height: '200px', 
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                        opacity: 0.05, 
                        borderRadius: '50%', 
                        transform: 'translate(40%, -40%)' 
                    }} />

                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1rem', 
                        marginBottom: '2rem',
                        position: 'relative'
                    }}>
                        <div style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '16px',
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)'
                        }}>
                            <Calendar size={28} color="white" strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 style={{ 
                                fontSize: '1.5rem', 
                                fontWeight: '800', 
                                margin: 0,
                                color: '#0f172a',
                                letterSpacing: '-0.3px'
                            }}>
                                Working Schedule
                            </h3>
                            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>
                                Set your availability
                            </p>
                        </div>
                    </div>

                    {/* Working Days */}
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ 
                            display: 'block', 
                            marginBottom: '1rem', 
                            fontWeight: '700',
                            fontSize: '0.9rem',
                            color: '#475569',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            Working Days
                        </label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                            {daysOfWeek.map(day => {
                                const isSelected = localSchedule.workingDays.includes(day);
                                return (
                                    <button
                                        key={day}
                                        onClick={() => toggleDay(day)}
                                        style={{
                                            padding: '0.875rem 1.5rem',
                                            borderRadius: '14px',
                                            border: isSelected ? 'none' : '2px solid #e2e8f0',
                                            backgroundColor: isSelected ? '#10b981' : 'white',
                                            color: isSelected ? 'white' : '#64748b',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem',
                                            fontWeight: '700',
                                            transition: 'all 0.3s ease',
                                            boxShadow: isSelected ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!isSelected) {
                                                e.target.style.borderColor = '#cbd5e1';
                                                e.target.style.backgroundColor = '#f8fafc';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isSelected) {
                                                e.target.style.borderColor = '#e2e8f0';
                                                e.target.style.backgroundColor = 'white';
                                            }
                                        }}
                                    >
                                        {day.substring(0, 3)}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Time Settings */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                        <div>
                            <label style={{ 
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                marginBottom: '0.75rem', 
                                fontWeight: '700',
                                fontSize: '0.85rem',
                                color: '#475569',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}>
                                <Sun size={16} color="#f59e0b" />
                                Start Time
                            </label>
                            <input
                                type="time"
                                value={localSchedule.startTime}
                                onChange={(e) => setLocalSchedule({ ...localSchedule, startTime: e.target.value })}
                                style={{ 
                                    width: '100%', 
                                    padding: '1rem', 
                                    borderRadius: '14px', 
                                    border: '2px solid #e2e8f0',
                                    fontSize: '1rem',
                                    fontWeight: '600',
                                    outline: 'none',
                                    transition: 'all 0.3s ease'
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#10b981';
                                    e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.15)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = '#e2e8f0';
                                    e.target.style.boxShadow = 'none';
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ 
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                marginBottom: '0.75rem', 
                                fontWeight: '700',
                                fontSize: '0.85rem',
                                color: '#475569',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}>
                                <Moon size={16} color="#7c3aed" />
                                End Time
                            </label>
                            <input
                                type="time"
                                value={localSchedule.endTime}
                                onChange={(e) => setLocalSchedule({ ...localSchedule, endTime: e.target.value })}
                                style={{ 
                                    width: '100%', 
                                    padding: '1rem', 
                                    borderRadius: '14px', 
                                    border: '2px solid #e2e8f0',
                                    fontSize: '1rem',
                                    fontWeight: '600',
                                    outline: 'none',
                                    transition: 'all 0.3s ease'
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#10b981';
                                    e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.15)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = '#e2e8f0';
                                    e.target.style.boxShadow = 'none';
                                }}
                            />
                        </div>
                    </div>

                    {/* Consultation Duration */}
                    <div>
                        <label style={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            marginBottom: '0.75rem', 
                            fontWeight: '700',
                            fontSize: '0.85rem',
                            color: '#475569',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            <Clock size={16} color="#06b6d4" />
                            Consultation Duration
                        </label>
                        <select
                            value={localSchedule.duration}
                            onChange={(e) => setLocalSchedule({ ...localSchedule, duration: parseInt(e.target.value) })}
                            style={{ 
                                width: '100%', 
                                padding: '1rem', 
                                borderRadius: '14px', 
                                border: '2px solid #e2e8f0',
                                fontSize: '1rem',
                                fontWeight: '600',
                                outline: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                backgroundColor: 'white'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#10b981';
                                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.15)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e2e8f0';
                                e.target.style.boxShadow = 'none';
                            }}
                        >
                            <option value={15}>15 Minutes</option>
                            <option value={30}>30 Minutes</option>
                            <option value={45}>45 Minutes</option>
                            <option value={60}>60 Minutes</option>
                        </select>
                    </div>
                </div>

                {/* Blocked Dates Card */}
                <div style={{ 
                    background: 'white',
                    borderRadius: '20px',
                    padding: '2rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    border: '2px solid #e2e8f0',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ 
                        position: 'absolute', 
                        top: 0, 
                        right: 0, 
                        width: '200px', 
                        height: '200px', 
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', 
                        opacity: 0.05, 
                        borderRadius: '50%', 
                        transform: 'translate(40%, -40%)' 
                    }} />

                    <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1rem', 
                        marginBottom: '2rem',
                        position: 'relative'
                    }}>
                        <div style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '16px',
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 20px rgba(239, 68, 68, 0.3)'
                        }}>
                            <AlertCircle size={28} color="white" strokeWidth={2.5} />
                        </div>
                        <div>
                            <h3 style={{ 
                                fontSize: '1.5rem', 
                                fontWeight: '800', 
                                margin: 0,
                                color: '#0f172a',
                                letterSpacing: '-0.3px'
                            }}>
                                Blocked Dates
                            </h3>
                            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>
                                {blockedDatesCount} dates blocked
                            </p>
                        </div>
                    </div>

                    {/* Add Blocked Date */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
                        <input
                            type="date"
                            value={newBlockedDate}
                            onChange={(e) => setNewBlockedDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            style={{ 
                                flex: 1, 
                                padding: '1rem', 
                                borderRadius: '14px', 
                                border: '2px solid #e2e8f0',
                                fontSize: '0.95rem',
                                fontWeight: '600',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#ef4444';
                                e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.15)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = '#e2e8f0';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                        <button
                            onClick={addBlockedDate}
                            style={{ 
                                padding: '1rem 1.75rem',
                                borderRadius: '14px',
                                border: 'none',
                                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                color: 'white',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontSize: '0.9rem',
                                fontWeight: '700',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                            }}
                        >
                            <Plus size={20} strokeWidth={2.5} />
                            Block
                        </button>
                    </div>

                    {/* Blocked Dates List */}
                    <div style={{ 
                        maxHeight: '400px', 
                        overflowY: 'auto',
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '0.75rem'
                    }}>
                        {localSchedule.blockedDates.length === 0 ? (
                            <div style={{
                                padding: '3rem 2rem',
                                textAlign: 'center',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                borderRadius: '14px',
                                border: '2px dashed #e2e8f0'
                            }}>
                                <Calendar size={40} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
                                <p style={{ color: '#94a3b8', fontStyle: 'italic', margin: 0, fontSize: '0.95rem', fontWeight: '600' }}>
                                    No blocked dates scheduled
                                </p>
                            </div>
                        ) : (
                            localSchedule.blockedDates.map(date => (
                                <div key={date} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '1.25rem 1.5rem',
                                    background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                                    border: '2px solid #fca5a5',
                                    borderRadius: '14px',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.2)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateX(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '10px',
                                            background: 'white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <Calendar size={20} color="#dc2626" />
                                        </div>
                                        <span style={{ fontWeight: '700', color: '#991b1b', fontSize: '0.95rem' }}>
                                            {new Date(date + 'T00:00:00').toLocaleDateString('en-US', { 
                                                weekday: 'short',
                                                year: 'numeric', 
                                                month: 'short', 
                                                day: 'numeric' 
                                            })}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => removeBlockedDate(date)}
                                        style={{ 
                                            border: 'none', 
                                            background: 'white',
                                            color: '#dc2626', 
                                            cursor: 'pointer', 
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '10px',
                                            transition: 'all 0.3s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.background = '#dc2626';
                                            e.target.style.color = 'white';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.background = 'white';
                                            e.target.style.color = '#dc2626';
                                        }}
                                    >
                                        <Trash2 size={18} strokeWidth={2.5} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AvailabilityManagement;
