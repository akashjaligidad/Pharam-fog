import React from 'react';

const RiskIndicator = ({ riskLevel }) => {
    const getColors = () => {
        switch (riskLevel) {
            case 'High': return { bg: '#fee2e2', text: '#ef4444', border: '#fca5a5' };
            case 'Moderate': return { bg: '#fef3c7', text: '#f59e0b', border: '#fcd34d' };
            default: return { bg: '#dcfce7', text: '#10b981', border: '#86efac' };
        }
    };

    const colors = getColors();

    return (
        <div className="card" style={{
            background: colors.bg,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem'
        }}>
            <h4 style={{ color: colors.text, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Overall Risk Status</h4>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: colors.text }}>{riskLevel}</div>
        </div>
    );
};

export default RiskIndicator;
