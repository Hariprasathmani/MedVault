import React, { useState } from 'react';
import { UserPlus, UploadCloud, Stethoscope, ArrowRight } from 'lucide-react';

const steps = [
    {
        icon: UserPlus,
        emoji: '👤',
        step: '01',
        title: "Create Account",
        desc: "Sign up for free and verify your identity to create a secure Personal Health ID in minutes.",
        gradient: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)',
        shadow: 'rgba(124,58,237,0.35)',
        bg: 'rgba(124,58,237,0.08)'
    },
    {
        icon: UploadCloud,
        emoji: '📤',
        step: '02',
        title: "Upload Records",
        desc: "Snap photos or upload PDFs of your prescriptions, lab reports, and medical history securely.",
        gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
        shadow: 'rgba(6,182,212,0.35)',
        bg: 'rgba(6,182,212,0.08)'
    },
    {
        icon: Stethoscope,
        emoji: '🩺',
        step: '03',
        title: "Share & Book",
        desc: "Securely share records with doctors via a link and book appointments instantly with one click.",
        gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        shadow: 'rgba(16,185,129,0.35)',
        bg: 'rgba(16,185,129,0.08)'
    }
];

const HowItWorks = () => {
    const [hovered, setHovered] = useState(null);

    return (
        <section id="how-it-works" style={{
            padding: '7rem 0',
            background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 50%, #e9d5ff 100%)',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div style={{ position: 'absolute', top: '20%', right: '5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(60px)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '20%', left: '5%', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(60px)', pointerEvents: 'none' }} />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem', position: 'relative', zIndex: 1 }}>
                <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.5rem', borderRadius: '50px', background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', marginBottom: '1.5rem', boxShadow: '0 8px 20px rgba(6,182,212,0.35)' }}>
                        <span style={{ fontSize: '1.25rem' }}>⚡</span>
                        <span style={{ color: 'white', fontWeight: '800', fontSize: '0.9rem', letterSpacing: '1px' }}>HOW IT WORKS</span>
                    </div>
                    <h2 style={{ fontSize: '3rem', fontWeight: '900', color: '#1e293b', letterSpacing: '-1px', marginBottom: '1.25rem', lineHeight: '1.1' }}>
                        Get started in<br />
                        <span style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #7c3aed 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>3 simple steps</span>
                    </h2>
                    <p style={{ fontSize: '1.2rem', color: '#64748b', fontWeight: '500', maxWidth: '550px', margin: '0 auto', lineHeight: '1.7' }}>
                        From signup to your first consultation — it takes less than 5 minutes
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2.5rem', position: 'relative' }} className="steps-grid">
                    {/* Connector Line */}
                    <div style={{ position: 'absolute', top: '60px', left: '22%', right: '22%', height: '3px', background: 'linear-gradient(90deg, #7c3aed 0%, #06b6d4 50%, #10b981 100%)', zIndex: 0, opacity: 0.3, borderRadius: '4px' }} className="connector" />

                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        const isHov = hovered === index;
                        return (
                            <div key={index}
                                onMouseEnter={() => setHovered(index)}
                                onMouseLeave={() => setHovered(null)}
                                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative', zIndex: 2 }}>

                                {/* Step Number */}
                                <div style={{ position: 'absolute', top: '-12px', right: '20%', background: step.gradient, color: 'white', fontWeight: '900', fontSize: '0.75rem', padding: '0.35rem 0.75rem', borderRadius: '10px', letterSpacing: '0.5px', boxShadow: `0 4px 12px ${step.shadow}`, zIndex: 3 }}>
                                    STEP {step.step}
                                </div>

                                <div style={{ width: '120px', height: '120px', borderRadius: '30px', background: isHov ? step.gradient : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem', boxShadow: isHov ? `0 20px 50px ${step.shadow}` : '0 10px 40px rgba(0,0,0,0.1)', transition: 'all 0.4s cubic-bezier(0.4,0,0.2,1)', transform: isHov ? 'translateY(-8px) scale(1.05)' : 'translateY(0) scale(1)', border: isHov ? 'none' : '3px solid rgba(255,255,255,0.8)', cursor: 'pointer' }}>
                                    <Icon size={52} color={isHov ? 'white' : step.gradient.includes('#7c3aed') ? '#7c3aed' : step.gradient.includes('#06b6d4') ? '#06b6d4' : '#10b981'} strokeWidth={2} />
                                </div>

                                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{step.emoji}</div>

                                <div style={{ background: 'white', padding: '2rem', borderRadius: '20px', boxShadow: isHov ? `0 15px 40px ${step.shadow}` : '0 4px 20px rgba(0,0,0,0.06)', border: isHov ? `2px solid transparent` : '2px solid rgba(226,232,240,0.8)', transition: 'all 0.4s ease', width: '100%' }}>
                                    <h3 style={{ fontSize: '1.4rem', fontWeight: '900', marginBottom: '1rem', color: '#1e293b', letterSpacing: '-0.3px' }}>{step.title}</h3>
                                    <p style={{ color: '#64748b', lineHeight: '1.7', fontWeight: '500', fontSize: '1rem', margin: 0 }}>{step.desc}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .steps-grid { grid-template-columns: 1fr !important; }
                    .connector { display: none !important; }
                }
            `}</style>
        </section>
    );
};

export default HowItWorks;
