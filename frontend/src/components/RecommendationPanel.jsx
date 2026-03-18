import React from 'react';
import { Lightbulb, CheckCircle2 } from 'lucide-react';

const RecommendationPanel = ({ recommendation }) => {
    return (
        <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
                <Lightbulb size={24} />
                AI Recommendation
            </h3>
            <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                {recommendation || "Our AI suggests consulting with a healthcare professional before combining these medications."}
            </p>
            <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: 'var(--radius)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <CheckCircle2 size={18} color="var(--primary)" style={{ marginTop: '0.2rem' }} />
                    <span style={{ fontSize: '0.9rem' }}>Verify all dosages with your primary care provider.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <CheckCircle2 size={18} color="var(--primary)" style={{ marginTop: '0.2rem' }} />
                    <span style={{ fontSize: '0.9rem' }}>Report any unusual side effects immediately.</span>
                </div>
            </div>
        </div>
    );
};

export default RecommendationPanel;
