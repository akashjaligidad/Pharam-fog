import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AnalysisPage from './pages/AnalysisPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';


function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Try to get the session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        }).catch(err => {
            console.error('Failed to get session:', err);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setLoading(false);
        });

        const timeout = setTimeout(() => {
            if (loading) setLoading(false);
        }, 3000);

        return () => {
            subscription.unsubscribe();
            clearTimeout(timeout);
        };
    }, []);

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #f0fdfa 0%, #f8fafc 50%, #ecfeff 100%)',
                gap: '20px'
            }}>
                <div style={{
                    width: 48,
                    height: 48,
                    border: '4px solid #99f6e4',
                    borderTop: '4px solid #14b8a6',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                }}></div>
                <p style={{ color: '#64748b', fontSize: '14px', fontWeight: 500 }}>Loading Pharma-Fog...</p>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    return (
        <Router>
            <Routes>
                <Route path="/login" element={!session ? <LoginPage /> : <Navigate to="/dashboard" />} />
                <Route path="/register" element={!session ? <RegisterPage /> : <Navigate to="/dashboard" />} />
                <Route path="/dashboard" element={session ? <DashboardPage /> : <Navigate to="/login" />} />
                <Route path="/analysis" element={session ? <AnalysisPage /> : <Navigate to="/login" />} />

                <Route path="/history" element={session ? <HistoryPage /> : <Navigate to="/login" />} />
                <Route path="/settings" element={session ? <SettingsPage /> : <Navigate to="/login" />} />
                <Route path="/" element={<Navigate to={session ? "/dashboard" : "/login"} />} />
            </Routes>
        </Router>
    );
}

export default App;
