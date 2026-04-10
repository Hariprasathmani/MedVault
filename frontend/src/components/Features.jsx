import React, { useState } from 'react';
import { Shield, Calendar, Share2, Bell, ArrowRight } from 'lucide-react';

const features = [
    {
        icon: Shield,
        emoji: '🔐',
        title: "Secure Medical Record Storage",
        desc: "Store your prescriptions, lab results, and history in a bank-grade encrypted vault only you control.",
        gradient: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
        shadow: 'rgba(124,58,237,0.3)',
        bg: 'rgba(124,58,237,0.08)'
    },
    {
        icon: Calendar,
        emoji: '📅',
        title: "Appointment Booking",
        desc: "Seamlessly book appointments with top doctors and specialists directly through the platform.",
        gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
        shadow: 'rgba(6,182,212,0.3)',
        bg: 'rgba(6,182,212,0.08)'
    },
    {
        icon: Share2,
        emoji: '🤝',
        title: "Consent-Based Sharing",
        desc: "Share your health records securely with doctors for a limited time. You decide who sees what.",
        gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        shadow: 'rgba(16,185,129,0.3)',
        bg: 'rgba(16,185,129,0.08)'
    },
    {
        icon: Bell,
        emoji: '🔔',
        title: "Health Notifications",
        desc: "Get timely reminders for medication, upcoming appointments, and routine check-ups.",
        gradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
        shadow: 'rgba(236,72,153,0.3)',
        bg: 'rgba(236,72,153,0.08)'
    }
];

const Features = () => {
    const [hovered, setHovered] = useState(null);

    return (
        <section id="features" style={{
            padding: '7rem 0',
            background: 'white',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '800px', height: '800px', background: 'radial-gradient(circle, rgba(124,58,237,0.04) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem', position: 'relative', zIndex: 1 }}>
                <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.5rem', borderRadius: '50px', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', marginBottom: '1.5rem', boxShadow: '0 8px 20px rgba(124,58,237,0.35)' }}>
                        <span style={{ fontSize: '1.25rem' }}>✨</span>
                        <span style={{ color: 'white', fontWeight: '800', fontSize: '0.9rem', letterSpacing: '1px' }}>FEATURES</span>
                    </div>
                    <h2 style={{ fontSize: '3rem', fontWeight: '900', color: '#1e293b', letterSpacing: '-1px', marginBottom: '1.25rem', lineHeight: '1.1' }}>
                        Everything you need for<br />
                        <span style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>better health</span>
                    </h2>
                    <p style={{ fontSize: '1.2rem', color: '#64748b', fontWeight: '500', maxWidth: '600px', margin: '0 auto', lineHeight: '1.7' }}>
                        Powerful tools designed to put you in control of your healthcare journey
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                    {features.map((feature, index) => {
                        const Icon = feature.icon;
                        const isHov = hovered === index;
                        return (
                            <div key={index}
                                onMouseEnter={() => setHovered(index)}
                                onMouseLeave={() => setHovered(null)}
                                style={{
                                    background: 'white',
                                    padding: '2.5rem',
                                    borderRadius: '24px',
                                    border: isHov ? '2px solid transparent' : '2px solid #f1f5f9',
                                    boxShadow: isHov ? `0 20px 60px ${feature.shadow}` : '0 4px 20px rgba(0,0,0,0.06)',
                                    transition: 'all 0.4s cubic-bezier(0.4,0,0.2,1)',
                                    transform: isHov ? 'translateY(-10px)' : 'translateY(0)',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    backgroundImage: isHov ? `linear-gradient(white, white), ${feature.gradient}` : 'none',
                                    backgroundOrigin: 'border-box',
                                    backgroundClip: isHov ? 'padding-box, border-box' : 'padding-box'
                                }}>
                                <div style={{ position: 'absolute', top: 0, right: 0, width: '150px', height: '150px', background: feature.gradient, opacity: isHov ? 0.08 : 0.04, borderRadius: '50%', transform: 'translate(40%,-40%)', transition: 'opacity 0.4s ease' }} />

                                <div style={{ width: '70px', height: '70px', borderRadius: '20px', background: isHov ? feature.gradient : feature.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.75rem', boxShadow: isHov ? `0 10px 25px ${feature.shadow}` : 'none', transition: 'all 0.4s ease', position: 'relative', zIndex: 1 }}>
                                    <Icon size={32} color={isHov ? 'white' : feature.gradient.includes('#7c3aed') ? '#7c3aed' : feature.gradient.includes('#06b6d4') ? '#06b6d4' : feature.gradient.includes('#10b981') ? '#10b981' : '#ec4899'} strokeWidth={2.5} />
                                </div>

                                <div style={{ fontSize: '2rem', marginBottom: '1rem', position: 'relative', zIndex: 1 }}>{feature.emoji}</div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '1rem', color: '#1e293b', letterSpacing: '-0.3px', lineHeight: '1.3', position: 'relative', zIndex: 1 }}>{feature.title}</h3>
                                <p style={{ fontSize: '1rem', color: '#64748b', lineHeight: '1.7', fontWeight: '500', position: 'relative', zIndex: 1 }}>{feature.desc}</p>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', color: isHov ? '#7c3aed' : '#94a3b8', fontWeight: '800', fontSize: '0.9rem', transition: 'color 0.3s ease', position: 'relative', zIndex: 1 }}>
                                    Learn more <ArrowRight size={18} style={{ transform: isHov ? 'translateX(4px)' : 'translateX(0)', transition: 'transform 0.3s ease' }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Features;
