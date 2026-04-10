import React from 'react';
import { Heart, Shield, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer style={{
            background: '#0f172a',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            padding: '4rem 0 2rem'
        }}>
            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '3rem', marginBottom: '3rem' }} className="footer-grid">

                    {/* Brand */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(236,72,153,0.4)' }}>
                                <Heart size={24} fill="white" color="white" />
                            </div>
                            <span style={{ fontSize: '1.6rem', fontWeight: '900', letterSpacing: '-0.8px', background: 'linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                                MedVault
                            </span>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: '1.7', fontSize: '0.95rem', fontWeight: '500', maxWidth: '300px', marginBottom: '1.5rem' }}>
                            Your trusted healthcare companion. Secure, reliable, and always accessible.
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            {['🐦', '💼', '📘', '📸'].map((icon, i) => (
                                <div key={i} style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.3s ease', fontSize: '1.1rem', border: '1px solid rgba(255,255,255,0.08)' }}
                                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(124,58,237,0.3)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                                    {icon}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Product */}
                    <div>
                        <h4 style={{ color: 'white', fontWeight: '800', fontSize: '0.95rem', marginBottom: '1.25rem', letterSpacing: '0.5px' }}>PRODUCT</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                            {[['/#features', 'Features'], ['/#how-it-works', 'How It Works'], ['/#security', 'Security'], ['/login', 'Login'], ['/register', 'Register']].map(([href, label]) => (
                                <a key={href} href={href} style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600', transition: 'color 0.3s ease' }}
                                    onMouseEnter={(e) => { e.target.style.color = '#8b5cf6'; }}
                                    onMouseLeave={(e) => { e.target.style.color = 'rgba(255,255,255,0.5)'; }}>
                                    {label}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 style={{ color: 'white', fontWeight: '800', fontSize: '0.95rem', marginBottom: '1.25rem', letterSpacing: '0.5px' }}>LEGAL</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                            {['Privacy Policy', 'Terms of Service', 'HIPAA Notice', 'Cookie Policy'].map((item) => (
                                <a key={item} href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600', transition: 'color 0.3s ease' }}
                                    onMouseEnter={(e) => { e.target.style.color = '#8b5cf6'; }}
                                    onMouseLeave={(e) => { e.target.style.color = 'rgba(255,255,255,0.5)'; }}>
                                    {item}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 style={{ color: 'white', fontWeight: '800', fontSize: '0.95rem', marginBottom: '1.25rem', letterSpacing: '0.5px' }}>CONTACT</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {[
                                { icon: Mail, text: 'support@medvault.io' },
                                { icon: Phone, text: '+1 (800) MED-VAULT' },
                                { icon: MapPin, text: 'San Francisco, CA' }
                            ].map(({ icon: Icon, text }, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Icon size={16} color='#8b5cf6' strokeWidth={2.5} style={{ flexShrink: 0 }} />
                                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', fontWeight: '600' }}>{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div style={{ paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                    <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.875rem', fontWeight: '600' }}>
                        © 2026 MedVault. All rights reserved.
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Shield size={14} color='#10b981' strokeWidth={2.5} />
                        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.875rem', fontWeight: '600' }}>HIPAA Compliant & Secure</span>
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .footer-grid { grid-template-columns: 1fr 1fr !important; }
                }
                @media (max-width: 600px) {
                    .footer-grid { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </footer>
    );
};

export default Footer;
