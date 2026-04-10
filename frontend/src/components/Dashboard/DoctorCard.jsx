import React, { useState } from 'react';
import { Star, Clock, Award, MapPin, Calendar, ArrowRight } from 'lucide-react';

const DoctorCard = ({ doctor, onBook }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div 
            style={{ 
                background: 'white',
                borderRadius: '24px',
                overflow: 'hidden',
                boxShadow: isHovered 
                    ? '0 20px 60px rgba(124, 58, 237, 0.25)' 
                    : '0 8px 24px rgba(0, 0, 0, 0.08)',
                border: isHovered ? '2px solid #8b5cf6' : '2px solid #e2e8f0',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
                cursor: 'pointer',
                position: 'relative'
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Decorative gradient overlay */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '180px',
                background: 'linear-gradient(180deg, transparent 0%, rgba(124, 58, 237, 0.05) 100%)',
                pointerEvents: 'none',
                zIndex: 1
            }} />

            {/* Doctor Image Section */}
            <div style={{ 
                height: '180px', 
                overflow: 'hidden', 
                position: 'relative',
                background: 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)'
            }}>
                <img
                    src={doctor.image}
                    alt={doctor.name}
                    style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        transition: 'transform 0.4s ease',
                        transform: isHovered ? 'scale(1.08)' : 'scale(1)'
                    }}
                />
                
                {/* Rating Badge */}
                <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                    padding: '0.5rem 0.875rem',
                    borderRadius: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.9rem',
                    fontWeight: '800',
                    color: 'white',
                    boxShadow: '0 6px 16px rgba(245, 158, 11, 0.4)',
                    zIndex: 2
                }}>
                    <Star size={16} fill="white" color="white" />
                    {doctor.rating}
                </div>

                {/* Verified Badge */}
                <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '12px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    padding: '0.5rem 0.875rem',
                    borderRadius: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.75rem',
                    fontWeight: '800',
                    color: 'white',
                    boxShadow: '0 6px 16px rgba(16, 185, 129, 0.4)',
                    zIndex: 2
                }}>
                    <Award size={14} />
                    VERIFIED
                </div>
            </div>

            {/* Content Section */}
            <div style={{ 
                padding: '1.75rem', 
                position: 'relative',
                zIndex: 2
            }}>
                {/* Doctor Name */}
                <h3 style={{ 
                    fontSize: '1.35rem', 
                    fontWeight: '800',
                    marginBottom: '0.5rem',
                    color: '#1e293b',
                    letterSpacing: '-0.3px',
                    lineHeight: '1.3'
                }}>
                    {doctor.name}
                </h3>

                {/* Specialty Badge */}
                <div style={{
                    display: 'inline-block',
                    background: 'linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%)',
                    padding: '0.5rem 1rem',
                    borderRadius: '12px',
                    marginBottom: '1.25rem'
                }}>
                    <span style={{ 
                        color: '#7c3aed',
                        fontSize: '0.85rem',
                        fontWeight: '800',
                        letterSpacing: '0.3px'
                    }}>
                        {doctor.specialty}
                    </span>
                </div>

                {/* Info Grid */}
                <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.875rem',
                    marginBottom: '1.5rem'
                }}>
                    {/* Experience */}
                    <div style={{
                        background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                        padding: '0.75rem',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.25rem'
                    }}>
                        <Award size={18} color="#d97706" />
                        <span style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: '800',
                            color: '#92400e',
                            letterSpacing: '0.3px'
                        }}>
                            {doctor.experience || '10+'} Years
                        </span>
                    </div>

                    {/* Patients */}
                    <div style={{
                        background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                        padding: '0.75rem',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.25rem'
                    }}>
                        <MapPin size={18} color="#0369a1" />
                        <span style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: '800',
                            color: '#075985',
                            letterSpacing: '0.3px'
                        }}>
                            {doctor.location || 'City Center'}
                        </span>
                    </div>
                </div>

                {/* Availability Status */}
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.625rem',
                    padding: '0.875rem 1.125rem',
                    background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
                    borderRadius: '14px',
                    marginBottom: '1.5rem'
                }}>
                    <div style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        background: '#10b981',
                        boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.3)',
                        animation: 'pulse 2s infinite'
                    }} />
                    <Clock size={18} color="#059669" strokeWidth={2.5} />
                    <span style={{ 
                        fontSize: '0.9rem',
                        fontWeight: '800',
                        color: '#065f46',
                        letterSpacing: '0.2px'
                    }}>
                        Available Today
                    </span>
                </div>

                {/* Book Button */}
                <button
                    onClick={() => onBook(doctor)}
                    style={{
                        width: '100%',
                        padding: '1.125rem',
                        borderRadius: '16px',
                        border: 'none',
                        background: isHovered 
                            ? 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)'
                            : 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
                        color: 'white',
                        fontSize: '1rem',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.75rem',
                        transition: 'all 0.3s ease',
                        boxShadow: isHovered 
                            ? '0 12px 28px rgba(124, 58, 237, 0.5)'
                            : '0 8px 20px rgba(124, 58, 237, 0.35)',
                        letterSpacing: '0.3px'
                    }}
                >
                    <Calendar size={20} strokeWidth={2.5} />
                    Book Appointment
                    <ArrowRight 
                        size={20} 
                        strokeWidth={2.5}
                        style={{
                            transition: 'transform 0.3s ease',
                            transform: isHovered ? 'translateX(4px)' : 'translateX(0)'
                        }}
                    />
                </button>
            </div>

            <style>{`
                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0.5;
                    }
                }
            `}</style>
        </div>
    );
};

export default DoctorCard;
