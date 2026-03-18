import React from 'react';
import { AlertCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

const InteractionTable = ({ interactions }) => {
    if (!interactions || interactions.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '2rem', background: '#f8fafc', borderRadius: 'var(--radius)' }}>
                <ShieldCheck size={48} color="var(--success)" style={{ marginBottom: '1rem' }} />
                <p>No dangerous interactions detected between the selected drugs.</p>
            </div>
        );
    }

    return (
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                    <tr>
                        <th style={{ padding: '1rem' }}>Drug A</th>
                        <th style={{ padding: '1rem' }}>Drug B</th>
                        <th style={{ padding: '1rem' }}>Risk</th>
                        <th style={{ padding: '1rem' }}>Explanation</th>
                    </tr>
                </thead>
                <tbody>
                    {interactions.map((item, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                            <td style={{ padding: '1rem', fontWeight: '600' }}>
                                {item.drug_a}
                            </td>
                            <td style={{ padding: '1rem', fontWeight: '600' }}>
                                {item.drug_b}
                            </td>
                            <td style={{ padding: '1rem' }}>
                                <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '20px',
                                    fontSize: '0.8rem',
                                    fontWeight: '600',
                                    background: item.risk_level === 'High' ? '#fee2e2' : item.risk_level === 'Moderate' ? '#fef3c7' : '#dcfce7',
                                    color: item.risk_level === 'High' ? '#ef4444' : item.risk_level === 'Moderate' ? '#f59e0b' : '#10b981'
                                }}>
                                    {item.risk_level === 'High' ? <AlertCircle size={14} /> : item.risk_level === 'Moderate' ? <AlertTriangle size={14} /> : <ShieldCheck size={14} />}
                                    {item.risk_level}
                                </span>
                            </td>
                            <td style={{ padding: '1rem', color: 'var(--text-muted)', maxWidth: '300px' }}>
                                {item.explanation}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default InteractionTable;
