import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, History, Settings, LogOut, Activity } from 'lucide-react';
import { supabase } from '../supabaseClient';

const Sidebar = () => {
    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    return (
        <div className="sidebar">
            <div className="sidebar-logo">
                <Activity size={32} />
                <span>Pharma-Fog</span>
            </div>
            <nav className="nav-links">
                <NavLink to="/dashboard" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </NavLink>

                <NavLink to="/history" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                    <History size={20} />
                    <span>History</span>
                </NavLink>
                <NavLink to="/settings" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                    <Settings size={20} />
                    <span>Settings</span>
                </NavLink>
            </nav>
            <div style={{ marginTop: 'auto' }}>
                <button onClick={handleLogout} className="nav-item" style={{ border: 'none', background: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}>
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
