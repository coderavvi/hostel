import React, { useState, useEffect } from 'react';
import { logout, checkSession } from '../services/api';
import PersonnelManager from './PersonnelManager';
import ReportsManager from './ReportsManager';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('personnel');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await checkSession();
        if (res.data.authenticated && res.data.user.role === 'admin') {
          setUser(res.data.user);
        } else {
          window.location.href = '/';
        }
      } catch {
        window.location.href = '/';
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, []);

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-blue-100">
        <div className="text-lg text-gray-500 font-medium">Loading...</div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-blue-100">
      <nav className="flex items-center justify-between bg-white/80 backdrop-blur shadow-lg px-10 py-6 sticky top-0 z-30 rounded-b-2xl border-b border-gray-100">
        <div className="flex items-center gap-4">
          <img src="/abu.jpeg" alt="Logo" className="h-14 w-12 drop-shadow" />
          <span className="font-extrabold text-2xl text-primary tracking-tight drop-shadow-sm">
            Hostel Admin
          </span>
        </div>
        <div className="flex items-center gap-8">
          <span className="text-gray-700 font-medium text-base">
            Hello, {user?.name}
          </span>
          <button
            onClick={handleLogout}
            className="bg-danger hover:bg-red-600 text-white px-6 py-2 rounded-xl font-semibold shadow-lg transition focus:ring-2 focus:ring-danger/30 focus:outline-none"
          >
            Logout
          </button>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto mt-14 px-2 md:px-8 pb-12">
        <div className="flex gap-6 mb-10">
          <button
            className={`flex-1 px-8 py-4 rounded-2xl font-bold shadow-md transition text-lg border-2 focus:outline-none focus:ring-2 focus:ring-primary/20 tracking-wide ${
              activeTab === 'personnel'
                ? 'bg-primary text-white border-primary shadow-xl scale-105'
                : 'bg-white/90 text-primary border-gray-200 hover:border-primary/40 hover:bg-primary/5'
            }`}
            onClick={() => setActiveTab('personnel')}
            aria-current={activeTab === 'personnel'}
          >
            Personnel
          </button>
          <button
            className={`flex-1 px-8 py-4 rounded-2xl font-bold shadow-md transition text-lg border-2 focus:outline-none focus:ring-2 focus:ring-primary/20 tracking-wide ${
              activeTab === 'reports'
                ? 'bg-primary text-white border-primary shadow-xl scale-105'
                : 'bg-white/90 text-primary border-gray-200 hover:border-primary/40 hover:bg-primary/5'
            }`}
            onClick={() => setActiveTab('reports')}
            aria-current={activeTab === 'reports'}
          >
            Reports
          </button>
        </div>
        {activeTab === 'personnel' ? <PersonnelManager /> : <ReportsManager />}
      </main>
    </div>
  );
};

export default AdminDashboard;
