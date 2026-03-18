import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { supabase } from '../supabaseClient';
import { Settings, User, Bell, Shield, Save, Check } from 'lucide-react';

const SettingsPage = () => {
    const [user, setUser] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [notifications, setNotifications] = useState({
        emailAlerts: true,
        highRiskOnly: false,
    });

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user);
        });
    }, []);

    const handleSave = async () => {
        setSaving(true);
        // Simulate saving
        await new Promise(r => setTimeout(r, 800));
        setSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handlePasswordReset = async () => {
        if (!user?.email) return;
        try {
            await supabase.auth.resetPasswordForEmail(user.email);
            alert('Password reset email sent! Check your inbox.');
        } catch (err) {
            alert('Failed to send reset email.');
        }
    };

    return (
        <div className="dashboard-container">
            <Sidebar />
            <main className="main-content">
                <header style={{ marginBottom: '2rem' }}>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Settings size={28} color="var(--primary)" /> Settings
                    </h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        Manage your account preferences
                    </p>
                </header>

                {/* Profile Section */}
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <User size={20} color="var(--primary)" /> Profile Information
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={user?.email || ''}
                                disabled
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 1rem',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius)',
                                    background: '#f8fafc',
                                    color: 'var(--text-muted)',
                                    fontSize: '0.95rem'
                                }}
                            />
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                Email cannot be changed
                            </p>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                                Account Created
                            </label>
                            <p style={{ fontSize: '0.95rem' }}>
                                {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', {
                                    year: 'numeric', month: 'long', day: 'numeric'
                                }) : '—'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Security Section */}
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <Shield size={20} color="var(--primary)" /> Security
                    </h3>
                    <div>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Reset your password via email
                        </p>
                        <button
                            onClick={handlePasswordReset}
                            className="btn"
                            style={{
                                background: '#fff',
                                border: '1px solid var(--border)',
                                color: 'var(--text-main)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <Shield size={16} /> Send Password Reset Email
                        </button>
                    </div>
                </div>

                {/* Notification Preferences */}
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <Bell size={20} color="var(--primary)" /> Notification Preferences
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                            <div>
                                <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Email Alerts</p>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Receive email notifications for analysis results
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={notifications.emailAlerts}
                                onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                                style={{ width: 20, height: 20, accentColor: 'var(--primary)' }}
                            />
                        </label>
                        <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />
                        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                            <div>
                                <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>High-Risk Alerts Only</p>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Only notify for high-risk drug interactions
                                </p>
                            </div>
                            <input
                                type="checkbox"
                                checked={notifications.highRiskOnly}
                                onChange={(e) => setNotifications({ ...notifications, highRiskOnly: e.target.checked })}
                                style={{ width: 20, height: 20, accentColor: 'var(--primary)' }}
                            />
                        </label>
                    </div>
                </div>

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    className="btn btn-primary"
                    disabled={saving}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.85rem 2rem',
                        fontSize: '1rem'
                    }}
                >
                    {saved ? (
                        <><Check size={18} /> Saved!</>
                    ) : saving ? (
                        'Saving...'
                    ) : (
                        <><Save size={18} /> Save Preferences</>
                    )}
                </button>
            </main>
        </div>
    );
};

export default SettingsPage;
