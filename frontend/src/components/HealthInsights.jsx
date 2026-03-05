import React, { useState, useEffect } from 'react';
import { Activity, Heart, AlertTriangle, TrendingUp, Shield, Brain } from 'lucide-react';
import api from '../utils/api';

const HealthInsights = () => {
    const [insights, setInsights] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHealthInsights();
    }, []);

    const fetchHealthInsights = async () => {
        try {
            const response = await api.get('/health-insights');
            if (response.data.success) {
                setInsights(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching health insights:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 90) return '#10b981'; // Green
        if (score >= 75) return '#3b82f6'; // Blue
        if (score >= 60) return '#f59e0b'; // Yellow
        if (score >= 40) return '#f97316'; // Orange
        return '#ef4444'; // Red
    };

    const getRiskColor = (level) => {
        switch (level) {
            case 'Low': return '#10b981';
            case 'Moderate': return '#f59e0b';
            case 'High': return '#ef4444';
            default: return '#6b7280';
        }
    };

    if (loading) {
        return (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <Brain size={24} color="#7C3AED" />
                    <span>Analyzing your health data...</span>
                </div>
            </div>
        );
    }

    if (!insights) {
        return (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p>Unable to generate health insights. Please try again later.</p>
            </div>
        );
    }

    return (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
            {/* Health Score */}
            <div className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: `linear-gradient(135deg, ${getScoreColor(insights.healthScore)} 0%, ${getScoreColor(insights.healthScore)}80 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                    }}>
                        <Heart size={24} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Health Score</h3>
                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>AI-powered health assessment</p>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ position: 'relative', width: '80px', height: '80px' }}>
                        <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
                            <circle
                                cx="40"
                                cy="40"
                                r="35"
                                stroke="#e5e7eb"
                                strokeWidth="6"
                                fill="none"
                            />
                            <circle
                                cx="40"
                                cy="40"
                                r="35"
                                stroke={getScoreColor(insights.healthScore)}
                                strokeWidth="6"
                                fill="none"
                                strokeDasharray={`${2 * Math.PI * 35}`}
                                strokeDashoffset={`${2 * Math.PI * 35 * (1 - insights.healthScore / 100)}`}
                                strokeLinecap="round"
                            />
                        </svg>
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            fontSize: '1.25rem',
                            fontWeight: 700,
                            color: getScoreColor(insights.healthScore)
                        }}>
                            {insights.healthScore}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: getScoreColor(insights.healthScore) }}>
                            {insights.healthScoreLevel}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                            Based on your medical history and health patterns
                        </div>
                    </div>
                </div>
            </div>

            {/* Risk Assessment */}
            <div className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <AlertTriangle size={20} color={getRiskColor(insights.riskLevel)} />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Risk Assessment</h3>
                    <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: `${getRiskColor(insights.riskLevel)}20`,
                        color: getRiskColor(insights.riskLevel)
                    }}>
                        {insights.riskLevel} Risk
                    </span>
                </div>

                {insights.riskFactors.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {insights.riskFactors.map((factor, index) => (
                            <span
                                key={index}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#fef3c7',
                                    color: '#92400e',
                                    borderRadius: '20px',
                                    fontSize: '0.85rem',
                                    fontWeight: 500
                                }}
                            >
                                {factor}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p style={{ color: '#10b981', fontSize: '0.9rem', margin: 0 }}>
                        No significant risk factors identified
                    </p>
                )}
            </div>

            {/* Recommendations */}
            <div className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <TrendingUp size={20} color="#3b82f6" />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Personalized Recommendations</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {insights.recommendations.slice(0, 5).map((recommendation, index) => (
                        <div
                            key={index}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.75rem',
                                backgroundColor: '#f8fafc',
                                borderRadius: '8px',
                                borderLeft: '3px solid #3b82f6'
                            }}
                        >
                            <div style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                backgroundColor: '#3b82f6'
                            }} />
                            <span style={{ fontSize: '0.9rem', color: '#374151' }}>
                                {recommendation}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Preventive Care Alerts */}
            {insights.preventiveCareAlerts.length > 0 && (
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <Shield size={20} color="#f59e0b" />
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Preventive Care Alerts</h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {insights.preventiveCareAlerts.map((alert, index) => (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.75rem',
                                    backgroundColor: '#fffbeb',
                                    borderRadius: '8px',
                                    borderLeft: '3px solid #f59e0b'
                                }}
                            >
                                <AlertTriangle size={16} color="#f59e0b" />
                                <span style={{ fontSize: '0.9rem', color: '#92400e' }}>
                                    {alert}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Health Trends */}
            <div className="card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <Activity size={20} color="#8b5cf6" />
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Health Activity Trends</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#8b5cf6' }}>
                            {Object.keys(insights.trends.recentCategories || {}).length}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Active Categories</div>
                    </div>
                    
                    <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#10b981' }}>
                            {insights.medicationInsights?.totalPrescriptions || 0}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Total Prescriptions</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HealthInsights;