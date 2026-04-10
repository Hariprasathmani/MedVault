import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Activity, Database, Lock, Star, Users, Award } from 'lucide-react';

const Hero = () => {
    const navigate = useNavigate();

    const scrollToFeatures = () => {
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section style={{
            paddingTop: '120px',
            paddingBottom: '6rem',
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 40%, #e9d5ff 100%)',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        }}>
            {/* Animated Background Orbs */}
            <div style={{ position: 'absolute', top: '10%', right: '5%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)', filter: 'blur(60px)', animation: 'floatOrb 8s ease-in-out infinite', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '10%', left: '5%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)', filter: 'blur(60px)', animation: 'floatOrb 10s ease-in-out infinite reverse', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)', filter: 'blur(60px)', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5rem', alignItems: 'center', position: 'relative', zIndex: 1 }} className="hero-grid">

                {/* Left: Text Content */}
                <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.5rem', borderRadius: '50px', background: 'white', border: '2px solid rgba(124,58,237,0.2)', marginBottom: '2rem', boxShadow: '0 8px 24px rgba(124,58,237,0.15)' }}>
                        <ShieldCheck size={20} color="#7c3aed" strokeWidth={2.5} />
                        <span style={{ fontWeight: '800', fontSize: '0.9rem', color: '#7c3aed', letterSpacing: '0.3px' }}>Secure Health Platform</span>
                    </div>

                    <h1 style={{ fontSize: '3.75rem', fontWeight: '900', lineHeight: '1.1', letterSpacing: '-2px', marginBottom: '1.5rem', color: '#1e293b' }}>
                        Secure Your<br />
                        <span style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 50%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                            Medical Records
                        </span><br />
                        <span style={{ fontSize: '3rem', color: '#ec4899' }}>Anytime, Anywhere</span>
                    </h1>

                    <p style={{ fontSize: '1.2rem', color: '#64748b', lineHeight: '1.7', maxWidth: '520px', fontWeight: '500', marginBottom: '2.5rem' }}>
                        MedVault helps patients store, manage, and share medical records securely with doctors.
                        Experience peace of mind with our consent-based medical data protection.
                    </p>

                    <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
                        <button onClick={() => navigate('/register')} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1.25rem 2.5rem', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', border: 'none', borderRadius: '18px', color: 'white', fontSize: '1.1rem', fontWeight: '800', cursor: 'pointer', boxShadow: '0 12px 30px rgba(124,58,237,0.45)', transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
                            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 18px 40px rgba(124,58,237,0.55)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(124,58,237,0.45)'; }}>
                            Get Started <ArrowRight size={22} strokeWidth={2.5} />
                        </button>
                        <button onClick={scrollToFeatures} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1.25rem 2rem', background: 'white', border: '2px solid rgba(124,58,237,0.25)', borderRadius: '18px', color: '#7c3aed', fontSize: '1.05rem', fontWeight: '800', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}
                            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#7c3aed'; e.currentTarget.style.background = 'rgba(124,58,237,0.05)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.25)'; e.currentTarget.style.background = 'white'; }}>
                            Learn more ↓
                        </button>
                    </div>

                    {/* Trust Badges */}
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                        {[
                            { icon: '⭐', value: '4.9/5', label: 'Rating' },
                            { icon: '👥', value: '10K+', label: 'Patients' },
                            { icon: '🏥', value: '500+', label: 'Doctors' }
                        ].map((badge, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span style={{ fontSize: '1.75rem' }}>{badge.icon}</span>
                                <div>
                                    <div style={{ fontWeight: '900', fontSize: '1.1rem', color: '#1e293b', letterSpacing: '-0.5px' }}>{badge.value}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>{badge.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Visual Card */}
                <div style={{ position: 'relative' }} className="hero-visual">
                    <div style={{ background: 'white', borderRadius: '28px', padding: '2.5rem', boxShadow: '0 30px 80px rgba(124,58,237,0.2)', border: '2px solid rgba(139,92,246,0.15)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '200px', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', opacity: 0.06, borderRadius: '50%', transform: 'translate(40%,-40%)' }} />

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(124,58,237,0.3)' }}>
                                    <Database size={26} color="white" strokeWidth={2.5} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: '800', fontSize: '1rem', color: '#1e293b' }}>Health Records</div>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>3 records secured</div>
                                </div>
                            </div>
                            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(16,185,129,0.3)' }}>
                                <Activity size={22} color="white" strokeWidth={2.5} />
                            </div>
                        </div>

                        {[
                            { label: 'Blood Test Report', date: 'Mar 10, 2026', color: '#7c3aed' },
                            { label: 'X-Ray Scan', date: 'Feb 28, 2026', color: '#06b6d4' },
                            { label: 'Prescription', date: 'Feb 15, 2026', color: '#ec4899' }
                        ].map((record, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem', borderRadius: '16px', border: '2px solid #f1f5f9', marginBottom: '0.875rem', background: '#fafafa', transition: 'all 0.3s ease', cursor: 'pointer' }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = record.color; e.currentTarget.style.background = 'white'; e.currentTarget.style.boxShadow = `0 6px 20px ${record.color}20`; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#f1f5f9'; e.currentTarget.style.background = '#fafafa'; e.currentTarget.style.boxShadow = 'none'; }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${record.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Database size={22} color={record.color} strokeWidth={2.5} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#1e293b', marginBottom: '0.25rem' }}>{record.label}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>{record.date}</div>
                                </div>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${record.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Lock size={16} color={record.color} strokeWidth={2.5} />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Floating Badge */}
                    <div style={{ position: 'absolute', top: '-20px', right: '-20px', background: 'white', padding: '1rem 1.5rem', borderRadius: '18px', boxShadow: '0 15px 40px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '0.75rem', border: '2px solid rgba(16,185,129,0.2)', animation: 'floatBadge 6s ease-in-out infinite' }}>
                        <div style={{ width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 0 4px rgba(16,185,129,0.2)' }} />
                        <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#1e293b' }}>Dr. HARI Approved</span>
                    </div>

                    {/* Floating Stats */}
                    <div style={{ position: 'absolute', bottom: '-20px', left: '-20px', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', padding: '1.25rem 1.75rem', borderRadius: '18px', boxShadow: '0 15px 40px rgba(124,58,237,0.4)', animation: 'floatBadge 8s ease-in-out infinite reverse' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: '900', color: 'white', letterSpacing: '-0.5px' }}>256-bit</div>
                        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.85)', fontWeight: '700' }}>AES Encryption</div>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes floatOrb {
                    0%, 100% { transform: translateY(0) translateX(0); }
                    33% { transform: translateY(-30px) translateX(15px); }
                    66% { transform: translateY(-15px) translateX(-10px); }
                }
                @keyframes floatBadge {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-12px); }
                }
                @media (max-width: 968px) {
                    .hero-grid { grid-template-columns: 1fr !important; gap: 3rem !important; }
                    .hero-visual { display: none; }
                }
            `}</style>
        </section>
    );
};

export default Hero;
