import React, { useState, useEffect } from 'react';
import { Heart, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
            background: isScrolled ? 'rgba(255,255,255,0.95)' : 'transparent',
            backdropFilter: isScrolled ? 'blur(20px)' : 'none',
            borderBottom: isScrolled ? '1px solid rgba(139,92,246,0.15)' : 'none',
            boxShadow: isScrolled ? '0 4px 30px rgba(124,58,237,0.1)' : 'none',
            transition: 'all 0.4s ease',
            height: '80px',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        }}>
            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(236,72,153,0.4)' }}>
                        <Heart size={24} fill="white" color="white" />
                    </div>
                    <span style={{ fontSize: '1.6rem', fontWeight: '900', letterSpacing: '-0.8px', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                        MedVault
                    </span>
                </Link>

                <div className="nav-desktop" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {[['/#features','Features'],['/#how-it-works','How it Works'],['/#security','Security']].map(([href, label]) => (
                        <a key={href} href={href} style={{ padding: '0.625rem 1.25rem', borderRadius: '12px', fontWeight: '700', fontSize: '0.95rem', color: '#475569', textDecoration: 'none', transition: 'all 0.3s ease' }}
                            onMouseEnter={(e) => { e.target.style.background = 'rgba(124,58,237,0.08)'; e.target.style.color = '#7c3aed'; }}
                            onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#475569'; }}>
                            {label}
                        </a>
                    ))}
                </div>

                <div className="nav-desktop" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Link to="/login" style={{ padding: '0.75rem 1.5rem', borderRadius: '14px', fontWeight: '800', fontSize: '0.95rem', color: '#7c3aed', textDecoration: 'none', border: '2px solid rgba(124,58,237,0.3)', transition: 'all 0.3s ease', background: 'white' }}
                        onMouseEnter={(e) => { e.target.style.borderColor = '#7c3aed'; e.target.style.background = 'rgba(124,58,237,0.05)'; }}
                        onMouseLeave={(e) => { e.target.style.borderColor = 'rgba(124,58,237,0.3)'; e.target.style.background = 'white'; }}>
                        Login
                    </Link>
                    <Link to="/register" style={{ padding: '0.75rem 1.5rem', borderRadius: '14px', fontWeight: '800', fontSize: '0.95rem', color: 'white', textDecoration: 'none', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', boxShadow: '0 8px 20px rgba(124,58,237,0.4)', transition: 'all 0.3s ease' }}
                        onMouseEnter={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 12px 28px rgba(124,58,237,0.5)'; }}
                        onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 8px 20px rgba(124,58,237,0.4)'; }}>
                        Register
                    </Link>
                </div>

                <button className="nav-mobile-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'none', padding: '0.5rem', borderRadius: '10px', color: '#475569' }}>
                    {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {mobileMenuOpen && (
                <div style={{ position: 'absolute', top: '80px', left: 0, right: 0, background: 'white', padding: '2rem', borderBottom: '2px solid rgba(139,92,246,0.15)', display: 'flex', flexDirection: 'column', gap: '1rem', boxShadow: '0 20px 60px rgba(0,0,0,0.1)' }}>
                    {[['/#features','Features'],['/#how-it-works','How it Works'],['/#security','Security']].map(([href, label]) => (
                        <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} style={{ padding: '1rem', borderRadius: '12px', fontWeight: '700', color: '#475569', textDecoration: 'none', background: '#f8fafc' }}>{label}</a>
                    ))}
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)} style={{ padding: '1rem', borderRadius: '12px', fontWeight: '800', color: '#7c3aed', textDecoration: 'none', border: '2px solid rgba(124,58,237,0.3)', textAlign: 'center' }}>Login</Link>
                    <Link to="/register" onClick={() => setMobileMenuOpen(false)} style={{ padding: '1rem', borderRadius: '12px', fontWeight: '800', color: 'white', textDecoration: 'none', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', textAlign: 'center' }}>Register</Link>
                </div>
            )}

            <style>{`
                @media (max-width: 768px) {
                    .nav-desktop { display: none !important; }
                    .nav-mobile-btn { display: block !important; }
                }
            `}</style>
        </nav>
    );
};

export default Navbar;
