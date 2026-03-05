import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Menu, Search, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/dashboard.css';

const DashboardLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { user } = useAuth();

    return (
        <div className="dashboard-layout">
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <main className="main-content" style={{ marginLeft: '280px', width: 'calc(100% - 280px)' }}>
                <header className="topbar">
                    <button
                        className="menu-toggle"
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        style={{ display: 'none' }}
                    >
                        <Menu size={24} />
                    </button>

                    <div className="topbar-search">
                        <Search size={20} className="text-muted" />
                        <input type="text" placeholder="Search..." />
                    </div>

                    <div className="topbar-user">
                        <span className="user-name">{user?.name || 'User'}</span>
                        <div className="user-avatar">
                            {user?.avatar ? (
                                <img src={user.avatar} alt="Profile" />
                            ) : (
                                <UserIcon size={24} />
                            )}
                        </div>
                    </div>
                </header>

                <div className="content-area">
                    <Outlet />
                </div>
            </main>

            <style>{`
                @media (max-width: 1024px) {
                    .main-content {
                        margin-left: 0 !important;
                        width: 100% !important;
                    }
                    .menu-toggle {
                        display: block !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default DashboardLayout;
