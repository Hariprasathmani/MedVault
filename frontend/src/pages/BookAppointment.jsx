import { useState, useEffect } from 'react';
import DoctorCard from '../components/Dashboard/DoctorCard';
import { Search, Calendar as CalendarIcon, Clock, Video, User, Stethoscope, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppointments } from '../context/AppointmentContext';
import { useAuth } from '../context/AuthContext';

const BookAppointment = () => {
    const { user } = useAuth();
    const { doctors, bookAppointment, fetchDoctorSlots } = useAppointments();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [bookingDate, setBookingDate] = useState('');
    const [bookingTime, setBookingTime] = useState('');
    const [consultationType, setConsultationType] = useState('In-person');
    const [activeSpecialty, setActiveSpecialty] = useState('All');
    const [availableSlots, setAvailableSlots] = useState([]);
    const navigate = useNavigate();

    const specialties = ['All', ...new Set(doctors.map(doc => doc.specialty))];

    const filteredDoctors = doctors.filter(doc => {
        const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doc.specialty.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSpecialty = activeSpecialty === 'All' || doc.specialty === activeSpecialty;
        return matchesSearch && matchesSpecialty;
    });

    useEffect(() => {
        const fetchSlotsForDate = async () => {
            if (selectedDoctor && bookingDate) {
                const slots = await fetchDoctorSlots(selectedDoctor.id, bookingDate);
                setAvailableSlots(slots);
            }
        };

        fetchSlotsForDate();
    }, [selectedDoctor, bookingDate, fetchDoctorSlots]);

    const handleBookClick = (doctor) => {
        setSelectedDoctor(doctor);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setBookingDate(tomorrow.toISOString().split('T')[0]);
        setBookingTime('');
    };

    const confirmBooking = async (e) => {
        e.preventDefault();
        if (!bookingTime) {
            alert('Please select a time slot.');
            return;
        }

        try {
            await bookAppointment({
                doctorId: selectedDoctor.id,
                doctorName: selectedDoctor.name,
                specialty: selectedDoctor.specialty,
                patientId: user?.id || 'patient-1',
                patientName: user?.name || 'User',
                date: bookingDate,
                timeSlot: bookingTime,
                consultationType,
                status: 'Pending'
            });

            alert(`Appointment request sent to ${selectedDoctor.name}. Status: Pending`);
            navigate('/appointments');
        } catch (error) {
            alert('Failed to book appointment. Please try again.');
        }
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
                left: '5%',
                width: '300px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'float 8s ease-in-out infinite',
                pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute',
                bottom: '10%',
                right: '5%',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
                borderRadius: '50%',
                filter: 'blur(60px)',
                animation: 'float 10s ease-in-out infinite reverse',
                pointerEvents: 'none'
            }} />

            {/* Hero Header */}
            <div style={{ 
                background: 'white', 
                borderRadius: '28px', 
                padding: '3rem',
                marginBottom: '2.5rem',
                boxShadow: '0 25px 70px rgba(124, 58, 237, 0.15)',
                border: '2px solid rgba(139, 92, 246, 0.2)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Decorative Pattern */}
                <div style={{ 
                    position: 'absolute', 
                    top: 0, 
                    right: 0, 
                    width: '500px', 
                    height: '500px', 
                    background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                    opacity: 0.06, 
                    borderRadius: '50%', 
                    transform: 'translate(35%, -35%)' 
                }} />
                <div style={{ 
                    position: 'absolute', 
                    bottom: 0, 
                    left: 0, 
                    width: '350px', 
                    height: '350px', 
                    background: 'linear-gradient(135deg, #a78bfa 0%, #c4b5fd 100%)', 
                    opacity: 0.06, 
                    borderRadius: '50%', 
                    transform: 'translate(-35%, 35%)' 
                }} />
                
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ 
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', 
                        padding: '0.75rem 1.5rem', 
                        borderRadius: '16px', 
                        marginBottom: '1.5rem',
                        boxShadow: '0 8px 20px rgba(124, 58, 237, 0.35)'
                    }}>
                        <span style={{ fontSize: '1.5rem' }}>🩺</span>
                        <span style={{ color: 'white', fontSize: '0.9rem', fontWeight: '800', letterSpacing: '1px' }}>
                            BOOK APPOINTMENT
                        </span>
                    </div>
                    <h1 style={{ 
                        fontSize: '3rem', 
                        fontWeight: '900', 
                        color: '#1e293b',
                        marginBottom: '1rem',
                        lineHeight: '1.1',
                        letterSpacing: '-1px',
                        background: 'linear-gradient(135deg, #1e293b 0%, #7c3aed 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                    }}>
                        Find Your Perfect Doctor
                    </h1>
                    <p style={{ 
                        color: '#64748b', 
                        fontSize: '1.2rem', 
                        fontWeight: '500',
                        maxWidth: '700px',
                        lineHeight: '1.6'
                    }}>
                        Connect with experienced healthcare professionals and book your consultation instantly. 
                        Your health journey starts here. 🌟
                    </p>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div style={{ 
                background: 'white',
                borderRadius: '24px',
                padding: '2.5rem',
                marginBottom: '2.5rem',
                boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                border: '2px solid rgba(226, 232, 240, 0.8)'
            }}>
                <div style={{ position: 'relative', marginBottom: '2rem' }}>
                    <Search size={24} style={{ 
                        position: 'absolute', 
                        left: '1.5rem', 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        color: '#94a3b8',
                        zIndex: 1
                    }} />
                    <input
                        type="text"
                        placeholder="🔍 Search doctors by name or specialty..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '1.5rem 1.5rem 1.5rem 4rem',
                            border: '3px solid #e2e8f0',
                            borderRadius: '20px',
                            fontSize: '1.05rem',
                            fontWeight: '600',
                            outline: 'none',
                            transition: 'all 0.3s ease',
                            background: '#fafafa'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = '#8b5cf6';
                            e.target.style.boxShadow = '0 0 0 6px rgba(139, 92, 246, 0.12)';
                            e.target.style.background = 'white';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = '#e2e8f0';
                            e.target.style.boxShadow = 'none';
                            e.target.style.background = '#fafafa';
                        }}
                    />
                </div>

                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem', 
                    flexWrap: 'wrap'
                }}>
                    <div style={{ 
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.625rem',
                        color: '#475569',
                        fontWeight: '800',
                        fontSize: '1rem',
                        marginRight: '0.5rem',
                        padding: '0.75rem 1.25rem',
                        background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
                        borderRadius: '16px'
                    }}>
                        <Stethoscope size={20} strokeWidth={2.5} />
                        Specialties
                    </div>
                    {specialties.map(spec => (
                        <button
                            key={spec}
                            onClick={() => setActiveSpecialty(spec)}
                            style={{
                                padding: '0.875rem 1.75rem',
                                borderRadius: '16px',
                                fontSize: '0.95rem',
                                fontWeight: '800',
                                cursor: 'pointer',
                                border: 'none',
                                background: activeSpecialty === spec 
                                    ? 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)' 
                                    : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                color: activeSpecialty === spec ? 'white' : '#64748b',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                boxShadow: activeSpecialty === spec 
                                    ? '0 8px 20px rgba(124, 58, 237, 0.4)' 
                                    : '0 2px 8px rgba(0, 0, 0, 0.05)',
                                transform: activeSpecialty === spec ? 'translateY(-2px)' : 'translateY(0)',
                                letterSpacing: '0.3px'
                            }}
                            onMouseEnter={(e) => {
                                if (activeSpecialty !== spec) {
                                    e.target.style.background = 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)';
                                    e.target.style.color = '#7c3aed';
                                    e.target.style.transform = 'translateY(-2px)';
                                    e.target.style.boxShadow = '0 6px 16px rgba(124, 58, 237, 0.2)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (activeSpecialty !== spec) {
                                    e.target.style.background = 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)';
                                    e.target.style.color = '#64748b';
                                    e.target.style.transform = 'translateY(0)';
                                    e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
                                }
                            }}
                        >
                            {spec}
                        </button>
                    ))}
                </div>
            </div>

            {/* Doctors Grid */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', 
                gap: '2rem',
                marginBottom: '2rem'
            }}>
                {filteredDoctors.map(doctor => (
                    <DoctorCard key={doctor.id} doctor={doctor} onBook={handleBookClick} />
                ))}
            </div>

            {filteredDoctors.length === 0 && (
                <div style={{
                    background: 'white',
                    borderRadius: '28px',
                    padding: '5rem 3rem',
                    textAlign: 'center',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                    border: '3px dashed #e0e7ff',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '400px',
                        height: '400px',
                        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
                        borderRadius: '50%',
                        pointerEvents: 'none'
                    }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{
                            width: '120px',
                            height: '120px',
                            margin: '0 auto 2rem',
                            background: 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)',
                            borderRadius: '30px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 10px 30px rgba(124, 58, 237, 0.2)'
                        }}>
                            <Stethoscope size={60} color="#7c3aed" strokeWidth={2} />
                        </div>
                        <h3 style={{ 
                            fontSize: '2rem', 
                            fontWeight: '800', 
                            color: '#1e293b', 
                            marginBottom: '1rem',
                            letterSpacing: '-0.5px'
                        }}>
                            No Doctors Found
                        </h3>
                        <p style={{ 
                            color: '#64748b', 
                            fontSize: '1.1rem',
                            fontWeight: '500',
                            maxWidth: '400px',
                            margin: '0 auto'
                        }}>
                            Try adjusting your search or filter criteria to find the perfect doctor for you
                        </p>
                    </div>
                </div>
            )}

            {selectedDoctor && (
                <div style={{
                    position: 'fixed', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    zIndex: 1000, 
                    padding: '1rem',
                    animation: 'fadeIn 0.3s ease'
                }} onClick={() => setSelectedDoctor(null)}>
                    <div style={{
                        backgroundColor: 'white', 
                        borderRadius: '24px', 
                        padding: '2.5rem',
                        width: '100%', 
                        maxWidth: '600px', 
                        boxShadow: '0 30px 90px rgba(0, 0, 0, 0.3)',
                        border: '2px solid #e2e8f0',
                        position: 'relative',
                        animation: 'slideUp 0.3s ease'
                    }} onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setSelectedDoctor(null)}
                            style={{
                                position: 'absolute',
                                top: '1.5rem',
                                right: '1.5rem',
                                width: '40px',
                                height: '40px',
                                borderRadius: '12px',
                                border: 'none',
                                background: '#f8fafc',
                                color: '#64748b',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.5rem',
                                fontWeight: '700',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.background = '#fee2e2';
                                e.target.style.color = '#dc2626';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.background = '#f8fafc';
                                e.target.style.color = '#64748b';
                            }}
                        >
                            ×
                        </button>

                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '1.5rem', 
                            marginBottom: '2rem',
                            paddingBottom: '2rem',
                            borderBottom: '2px solid #f1f5f9'
                        }}>
                            <div style={{ position: 'relative' }}>
                                <img 
                                    src={selectedDoctor.image} 
                                    alt={selectedDoctor.name} 
                                    style={{ 
                                        width: '80px', 
                                        height: '80px', 
                                        borderRadius: '20px', 
                                        objectFit: 'cover',
                                        border: '3px solid #e0e7ff',
                                        boxShadow: '0 8px 20px rgba(124, 58, 237, 0.2)'
                                    }} 
                                />
                                <div style={{
                                    position: 'absolute',
                                    bottom: '-5px',
                                    right: '-5px',
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '10px',
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '3px solid white',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                                }}>
                                    <Star size={14} color="white" fill="white" />
                                </div>
                            </div>
                            <div style={{ flex: 1 }}>
                                <h2 style={{ 
                                    fontSize: '1.5rem', 
                                    fontWeight: '800', 
                                    margin: 0,
                                    color: '#1e293b',
                                    marginBottom: '0.5rem'
                                }}>
                                    {selectedDoctor.name}
                                </h2>
                                <div style={{ 
                                    display: 'inline-block',
                                    background: 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '10px',
                                    fontSize: '0.9rem',
                                    fontWeight: '700',
                                    color: '#7c3aed'
                                }}>
                                    {selectedDoctor.specialty}
                                </div>
                            </div>
                        </div>

                        <form onSubmit={confirmBooking} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ 
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        marginBottom: '0.75rem', 
                                        fontWeight: '700',
                                        fontSize: '0.9rem',
                                        color: '#475569'
                                    }}>
                                        <CalendarIcon size={18} color="#7c3aed" />
                                        Select Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                        value={bookingDate}
                                        onChange={(e) => setBookingDate(e.target.value)}
                                        style={{ 
                                            width: '100%', 
                                            padding: '1rem', 
                                            borderRadius: '14px', 
                                            border: '2px solid #e2e8f0',
                                            fontSize: '0.95rem',
                                            fontWeight: '600',
                                            outline: 'none',
                                            transition: 'all 0.3s ease'
                                        }}
                                        onFocus={(e) => {
                                            e.target.style.borderColor = '#8b5cf6';
                                            e.target.style.boxShadow = '0 0 0 4px rgba(139, 92, 246, 0.1)';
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
                                        fontSize: '0.9rem',
                                        color: '#475569'
                                    }}>
                                        <Video size={18} color="#06b6d4" />
                                        Consultation Type
                                    </label>
                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                        <button
                                            type="button"
                                            onClick={() => setConsultationType('In-person')}
                                            style={{
                                                flex: 1, 
                                                padding: '1rem', 
                                                borderRadius: '14px', 
                                                border: 'none',
                                                background: consultationType === 'In-person' 
                                                    ? 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' 
                                                    : '#f8fafc',
                                                color: consultationType === 'In-person' ? 'white' : '#64748b',
                                                cursor: 'pointer', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center', 
                                                gap: '0.5rem',
                                                fontSize: '0.9rem',
                                                fontWeight: '700',
                                                transition: 'all 0.3s ease',
                                                boxShadow: consultationType === 'In-person' 
                                                    ? '0 4px 12px rgba(6, 182, 212, 0.3)' 
                                                    : 'none'
                                            }}
                                        >
                                            <User size={18} />
                                            In-person
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConsultationType('Video')}
                                            style={{
                                                flex: 1, 
                                                padding: '1rem', 
                                                borderRadius: '14px', 
                                                border: 'none',
                                                background: consultationType === 'Video' 
                                                    ? 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' 
                                                    : '#f8fafc',
                                                color: consultationType === 'Video' ? 'white' : '#64748b',
                                                cursor: 'pointer', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center', 
                                                gap: '0.5rem',
                                                fontSize: '0.9rem',
                                                fontWeight: '700',
                                                transition: 'all 0.3s ease',
                                                boxShadow: consultationType === 'Video' 
                                                    ? '0 4px 12px rgba(6, 182, 212, 0.3)' 
                                                    : 'none'
                                            }}
                                        >
                                            <Video size={18} />
                                            Video
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label style={{ 
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    marginBottom: '1rem', 
                                    fontWeight: '700',
                                    fontSize: '0.9rem',
                                    color: '#475569'
                                }}>
                                    <Clock size={18} color="#f59e0b" />
                                    Available Time Slots
                                </label>
                                {availableSlots.length > 0 ? (
                                    <div style={{ 
                                        display: 'grid', 
                                        gridTemplateColumns: 'repeat(4, 1fr)', 
                                        gap: '0.75rem',
                                        maxHeight: '200px',
                                        overflowY: 'auto',
                                        padding: '0.5rem'
                                    }}>
                                        {availableSlots.map(slot => (
                                            <button
                                                key={slot}
                                                type="button"
                                                onClick={() => setBookingTime(slot)}
                                                style={{
                                                    padding: '0.875rem 0.5rem', 
                                                    borderRadius: '12px', 
                                                    border: 'none',
                                                    background: bookingTime === slot 
                                                        ? 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)' 
                                                        : '#f8fafc',
                                                    color: bookingTime === slot ? 'white' : '#64748b',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '700',
                                                    cursor: 'pointer', 
                                                    transition: 'all 0.3s ease',
                                                    boxShadow: bookingTime === slot 
                                                        ? '0 4px 12px rgba(124, 58, 237, 0.3)' 
                                                        : 'none'
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (bookingTime !== slot) {
                                                        e.target.style.background = '#e0e7ff';
                                                        e.target.style.color = '#7c3aed';
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (bookingTime !== slot) {
                                                        e.target.style.background = '#f8fafc';
                                                        e.target.style.color = '#64748b';
                                                    }
                                                }}
                                            >
                                                {slot}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{
                                        padding: '2rem',
                                        textAlign: 'center',
                                        background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                                        borderRadius: '14px',
                                        border: '2px solid #fca5a5'
                                    }}>
                                        <Clock size={40} color="#dc2626" style={{ margin: '0 auto 1rem' }} />
                                        <p style={{ 
                                            color: '#dc2626', 
                                            fontSize: '0.95rem', 
                                            fontWeight: '700',
                                            margin: 0
                                        }}>
                                            No slots available for this date
                                        </p>
                                        <p style={{ 
                                            color: '#991b1b', 
                                            fontSize: '0.85rem', 
                                            margin: '0.5rem 0 0 0'
                                        }}>
                                            Please select a different date
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setSelectedDoctor(null)}
                                    style={{ 
                                        flex: 1,
                                        padding: '1.25rem',
                                        borderRadius: '14px',
                                        border: '2px solid #e2e8f0',
                                        background: 'white',
                                        color: '#64748b',
                                        fontSize: '1rem',
                                        fontWeight: '700',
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
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!bookingTime}
                                    style={{ 
                                        flex: 1,
                                        padding: '1.25rem',
                                        borderRadius: '14px',
                                        border: 'none',
                                        background: !bookingTime 
                                            ? '#cbd5e1' 
                                            : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: 'white',
                                        fontSize: '1rem',
                                        fontWeight: '700',
                                        cursor: !bookingTime ? 'not-allowed' : 'pointer',
                                        transition: 'all 0.3s ease',
                                        boxShadow: !bookingTime 
                                            ? 'none' 
                                            : '0 8px 20px rgba(16, 185, 129, 0.4)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.75rem'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (bookingTime) {
                                            e.target.style.transform = 'translateY(-2px)';
                                            e.target.style.boxShadow = '0 12px 28px rgba(16, 185, 129, 0.5)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (bookingTime) {
                                            e.target.style.transform = 'translateY(0)';
                                            e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.4)';
                                        }
                                    }}
                                >
                                    <CalendarIcon size={20} />
                                    Confirm Booking
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                
                @keyframes slideUp {
                    from { 
                        opacity: 0;
                        transform: translateY(30px); 
                    }
                    to { 
                        opacity: 1;
                        transform: translateY(0); 
                    }
                }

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

export default BookAppointment;
