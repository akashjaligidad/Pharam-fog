import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { supabase } from '../supabaseClient';
import { analysisService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Clock, AlertTriangle, CheckCircle, ChevronRight, Search, Trash2 } from 'lucide-react';

const HistoryPage = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user);
            if (user) fetchHistory(user.id);
        });
    }, []);

    const fetchHistory = async (userId) => {
        try {
            const response = await analysisService.getHistory(userId);
            setHistory(response.data || []);
        } catch (err) {
            console.error('Failed to fetch history:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredHistory = history.filter(item => {
        const drugs = item.drugs?.map(d => d.drug_name).join(', ') || '';
        return drugs.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.prescription_text?.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const getRiskBadge = (item) => {
        const hasInteractions = item.interaction_results && item.interaction_results.length > 0;
        if (!hasInteractions) {
            return (
                <span style={{ color: 'var(--success)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem', background: '#f0fdf4', padding: '0.25rem 0.75rem', borderRadius: '999px', fontWeight: 600 }}>
                    <CheckCircle size={14} /> Safe
                </span>
            );
        }
        return (
            <span style={{ color: 'var(--danger)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem', background: '#fef2f2', padding: '0.25rem 0.75rem', borderRadius: '999px', fontWeight: 600 }}>
                <AlertTriangle size={14} /> {item.interaction_results.length} Conflict{item.interaction_results.length > 1 ? 's' : ''}
            </span>
        );
    };

    return (
        <div className="dashboard-container">
            <Sidebar />
            <main className="main-content">
                <header style={{ marginBottom: '2rem' }}>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={28} color="var(--primary)" /> Analysis History
                    </h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        View all your past prescription analyses
                    </p>
                </header>

                {/* Search */}
                <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search by drug name or prescription text..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem 1rem 0.75rem 2.75rem',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius)',
                            fontSize: '0.95rem',
                            outline: 'none',
                            background: 'var(--bg-card)'
                        }}
                    />
                </div>

                {loading ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ color: 'var(--text-muted)' }}>Loading history...</p>
                    </div>
                ) : filteredHistory.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {filteredHistory.map((item) => (
                            <div
                                key={item.id}
                                className="card"
                                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                                onClick={() => navigate('/analysis', {
                                    state: {
                                        prescription_id: item.id,
                                        extracted_drugs: item.drugs?.map(d => d.drug_name) || []
                                    }
                                })}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>
                                            {item.drugs?.map(d => d.drug_name).join(', ') || 'No drugs detected'}
                                        </p>
                                        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                                            {item.patient_name && <span><strong>Patient:</strong> {item.patient_name}</span>}
                                            {item.patient_age && <span><strong>Age:</strong> {item.patient_age}</span>}
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            {new Date(item.created_at).toLocaleDateString('en-US', {
                                                year: 'numeric', month: 'short', day: 'numeric',
                                                hour: '2-digit', minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        {getRiskBadge(item)}
                                        <ChevronRight size={18} color="var(--text-muted)" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                        <Clock size={48} color="var(--border)" style={{ margin: '0 auto 1rem' }} />
                        <h3 style={{ color: 'var(--text-muted)', fontWeight: 600 }}>No analyses found</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                            {searchTerm ? 'No results match your search.' : 'Start by uploading a prescription on the Dashboard.'}
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default HistoryPage;
