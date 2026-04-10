import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import api from '../utils/api';

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password, 3: Success
    const [formData, setFormData] = useState({
        email: '',
        otp: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!formData.email) {
            setError('Please enter your email address');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/auth/forgot-password', {
                email: formData.email
            });

            if (response.data.success) {
                setStep(2);
                setError('');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        
        if (!formData.otp || !formData.newPassword || !formData.confirmPassword) {
            setError('Please fill in all fields');
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.newPassword.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/auth/reset-password', {
                email: formData.email,
                otp: formData.otp,
                newPassword: formData.newPassword
            });

            if (response.data.success) {
                setStep(3);
                setError('');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const renderStep1 = () => (
        <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: '#e0f2fe',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem'
                }}>
                    <Mail size={32} color="#0ea5e9" />
                </div>
                <h2 style={{ marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>Forgot Password?</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Enter your email address and we'll send you a code to reset your password.
                </p>
            </div>

            {error && (
                <div style={{
                    backgroundColor: '#fee2e2',
                    color: '#ef4444',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    textAlign: 'center'
                }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label htmlFor="email" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Email Address</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    style={{
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        fontSize: '1rem',
                        width: '100%'
                    }}
                />
            </div>

            <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
                style={{ width: '100%', padding: '0.75rem' }}
            >
                {loading ? 'Sending...' : 'Send Reset Code'}
            </button>

            <div style={{ textAlign: 'center' }}>
                <Link 
                    to="/login" 
                    style={{ 
                        color: 'var(--text-muted)', 
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontSize: '0.9rem'
                    }}
                >
                    <ArrowLeft size={16} />
                    Back to Login
                </Link>
            </div>
        </form>
    );

    const renderStep2 = () => (
        <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: '#fef3c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem'
                }}>
                    <Lock size={32} color="#f59e0b" />
                </div>
                <h2 style={{ marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>Reset Password</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Enter the code sent to <strong>{formData.email}</strong> and your new password.
                </p>
            </div>

            {error && (
                <div style={{
                    backgroundColor: '#fee2e2',
                    color: '#ef4444',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    textAlign: 'center'
                }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label htmlFor="otp" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Verification Code</label>
                <input
                    type="text"
                    id="otp"
                    name="otp"
                    required
                    value={formData.otp}
                    onChange={handleChange}
                    placeholder="Enter 4-digit code"
                    maxLength="4"
                    style={{
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        fontSize: '1rem',
                        width: '100%',
                        textAlign: 'center',
                        letterSpacing: '0.5rem'
                    }}
                />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label htmlFor="newPassword" style={{ fontWeight: 600, fontSize: '0.9rem' }}>New Password</label>
                <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    required
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Enter new password"
                    style={{
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        fontSize: '1rem',
                        width: '100%'
                    }}
                />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label htmlFor="confirmPassword" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Confirm New Password</label>
                <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm new password"
                    style={{
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        fontSize: '1rem',
                        width: '100%'
                    }}
                />
            </div>

            <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
                style={{ width: '100%', padding: '0.75rem' }}
            >
                {loading ? 'Resetting...' : 'Reset Password'}
            </button>

            <div style={{ textAlign: 'center' }}>
                <button
                    type="button"
                    onClick={() => setStep(1)}
                    style={{ 
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)', 
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        margin: '0 auto'
                    }}
                >
                    <ArrowLeft size={16} />
                    Back to Email
                </button>
            </div>
        </form>
    );

    const renderStep3 = () => (
        <div style={{ textAlign: 'center' }}>
            <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#dcfce7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem'
            }}>
                <CheckCircle size={32} color="#16a34a" />
            </div>
            
            <h2 style={{ marginBottom: '0.5rem', color: 'var(--primary-dark)' }}>Password Reset Successful!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '2rem' }}>
                Your password has been successfully reset. You can now login with your new password.
            </p>

            <button 
                onClick={() => navigate('/login')}
                className="btn btn-primary" 
                style={{ width: '100%', padding: '0.75rem' }}
            >
                Continue to Login
            </button>
        </div>
    );

    return (
        <div className="section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="container" style={{ maxWidth: '450px' }}>
                <div style={{
                    backgroundColor: 'var(--bg-card)',
                    padding: '2.5rem',
                    borderRadius: 'var(--radius)',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid var(--border-color)'
                }}>
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;