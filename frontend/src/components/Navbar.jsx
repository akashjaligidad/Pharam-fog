import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Activity, LogOut, LayoutDashboard, Search } from 'lucide-react';

const Navbar = ({ user }) => {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    return (
        <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center gap-8">
                        <Link to="/dashboard" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-400 to-cyan-500 flex items-center justify-center text-white shadow-md">
                                💊
                            </div>
                            <span className="font-bold text-xl text-slate-800 tracking-tight">Pharma-Fog</span>
                        </Link>

                        <div className="hidden md:flex items-center gap-6">
                            <Link to="/dashboard" className="text-sm font-semibold text-slate-600 hover:text-teal-600 transition-colors flex items-center gap-2">
                                <LayoutDashboard size={16} /> Dashboard
                            </Link>
                            <Link to="/analysis" className="text-sm font-semibold text-slate-600 hover:text-teal-600 transition-colors flex items-center gap-2">
                                <Activity size={16} /> Analysis
                            </Link>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden sm:flex flex-col items-end mr-2">
                            <span className="text-xs font-bold text-slate-800 uppercase leading-tight">Patient Account</span>
                            <span className="text-[10px] text-slate-400 font-medium">{user?.email}</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                            title="Logout"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
