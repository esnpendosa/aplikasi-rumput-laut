import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import Dashboard from './pages/Dashboard';
import AddRecord from './pages/AddRecord';
import HarvestHistory from './pages/HarvestHistory';
import Profile from './pages/Profile';
import Growth from './pages/Growth';
import Environment from './pages/Environment';
import Diseases from './pages/Diseases';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Recap from './pages/Recap';
import DetailedReport from './pages/DetailedReport';
import Members from './pages/Members';
import Finance from './pages/Finance';
import ManageLogs from './pages/ManageLogs';
import Settings from './pages/Settings';
import { getUserProfile } from './services/userService';
import { seedDummyData } from './services/dummyDataService';

const Drawer = ({ isOpen, onClose, user }) => {
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    try {
      await signOut(auth);
      onClose();
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/login';
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const menuItems = [
    { label: 'Beranda', icon: 'home', path: '/' },
    { label: 'Profil Saya', icon: 'person', path: '/profile' },
    { label: 'Pantau Hasil', icon: 'analytics', path: '/growth' },
    { label: 'Cuaca', icon: 'cloud', path: '/env' },
    { label: 'Catatan', icon: 'inventory_2', path: '/history' },
    { label: 'Uang & Laba', icon: 'payments', path: '/finance' },
  ];

  const adminMenuItems = [
    { label: 'Kelola Data', icon: 'edit_note', path: '/manage-logs' },
    { label: 'Rekap Koperasi', icon: 'summarize', path: '/recap' },
    { label: 'Laporan Rinci', icon: 'table_view', path: '/detailed-report' },
    { label: 'Manajemen Anggota', icon: 'group', path: '/members' },
    { label: 'Pengaturan', icon: 'settings', path: '/settings' },
  ];

  const finalMenu = user?.role === 'Pengurus' ? [...menuItems, ...adminMenuItems] : menuItems;

  return (
    <>
      <div className={`backdrop ${isOpen ? 'show' : ''}`} onClick={onClose}></div>
      <div className={`drawer ${isOpen ? 'show' : ''}`}>
        <div className="flex flex-col h-full">
          <div className="mb-12">
            <div className="flex gap-4 mb-6">
                <div className="w-14 h-14 bg-white rounded-2xl p-2 border border-gray-100 shadow-sm overflow-hidden">
                    <img src="/logo-upk.png" alt="UPK Logo" className="w-full h-full object-contain" />
                </div>
                <div className="w-14 h-14 bg-white rounded-2xl p-2 border border-gray-100 shadow-sm overflow-hidden">
                    <img src="/logo-koperasi.png" alt="Kop Logo" className="w-full h-full object-contain" />
                </div>
            </div>
            <h2 className="title-large text-[#001e2c]">Budidaya Laut</h2>
            <p className="body-medium text-gray-400">{user?.displayName || 'Petani UPK'}</p>
          </div>
          
          <nav className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar pb-10">
            {finalMenu.map((item) => (
              <button 
                key={item.label}
                onClick={() => { navigate(item.path); onClose(); }}
                className="w-full flex items-center gap-4 py-4 px-4 hover:bg-gray-50 rounded-2xl transition-all group"
              >
                <span className="material-symbols-outlined md-icon text-gray-400 group-hover:text-[#006492]">{item.icon}</span>
                <span className="title-medium text-gray-600 group-hover:text-[#001e2c]">{item.label}</span>
              </button>
            ))}
          </nav>
          
          <div className="pt-8 border-t border-gray-100">
            <button onClick={handleLogout} className="w-full flex items-center gap-4 py-4 px-2 text-red-600 font-bold">
              <span className="material-symbols-outlined md-icon">logout</span>
              <span>Keluar Akun</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

const BottomNav = () => {
  const location = useLocation();
  const navItems = [
    { path: '/', label: 'Beranda', icon: 'grid_view' },
    { path: '/growth', label: 'Analisis', icon: 'auto_graph' },
    { path: '/env', label: 'Cuaca', icon: 'cloud' },
    { path: '/history', label: 'Riwayat', icon: 'inventory_2' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const active = location.pathname === item.path;
        return (
          <Link key={item.path} to={item.path} className={`nav-item ${active ? 'active' : ''}`}>
            <div className="nav-indicator">
              <span className={`material-symbols-outlined md-icon ${active ? 'filled' : ''}`}>
                {item.icon}
              </span>
            </div>
            <span className="nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

const AppContent = ({ user, isDrawerOpen, setIsDrawerOpen }) => {
  const location = useLocation();
  const showFab = user && !['/add', '/login', '/register', '/forgot-password'].includes(location.pathname);

  return (
    <div className="app-container">
      {user && <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} user={user} />}
      
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/" element={user ? <Dashboard onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/login" />} />
        <Route path="/add" element={user ? <AddRecord /> : <Navigate to="/login" />} />
        <Route path="/history" element={user ? <HarvestHistory onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/login" />} />
        <Route path="/profile" element={user ? <Profile user={user} /> : <Navigate to="/login" />} />
        <Route path="/growth" element={user ? <Growth onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/login" />} />
        <Route path="/env" element={user ? <Environment onMenuClick={() => setIsDrawerOpen(true)} /> : <Navigate to="/login" />} />
        <Route path="/diseases" element={user ? <Diseases /> : <Navigate to="/login" />} />
        <Route path="/finance" element={user ? <Finance onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/login" />} />
        <Route path="/recap" element={user?.role === 'Pengurus' ? <Recap onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/" />} />
        <Route path="/detailed-report" element={user?.role === 'Pengurus' ? <DetailedReport onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/" />} />
        <Route path="/members" element={user?.role === 'Pengurus' ? <Members onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/" />} />
        <Route path="/manage-logs" element={user?.role === 'Pengurus' ? <ManageLogs onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/" />} />
        <Route path="/settings" element={user?.role === 'Pengurus' ? <Settings onMenuClick={() => setIsDrawerOpen(true)} user={user} /> : <Navigate to="/" />} />
      </Routes>

      {showFab && (
        <Link to="/add" className="fab">
          <span className="material-symbols-outlined !text-4xl">add</span>
        </Link>
      )}

      {user && <BottomNav />}
    </div>
  );
};

function App() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedDummyData();
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const profile = await getUserProfile(currentUser.uid);
        const resolvedRole = (
          profile?.role === 'Pengurus' || 
          currentUser.email?.toLowerCase().includes('admin') || 
          currentUser.email?.toLowerCase().includes('pengurus') || 
          profile?.displayName?.toLowerCase().includes('admin') || 
          profile?.displayName?.toLowerCase().includes('pengurus')
        ) ? 'Pengurus' : (profile?.role || 'Petani');
        
        setUser({ 
          ...currentUser, 
          ...profile, 
          role: resolvedRole 
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#fdfcff] flex items-center justify-center">
       <div className="w-12 h-12 border-4 border-[#001e2c] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppContent user={user} isDrawerOpen={isDrawerOpen} setIsDrawerOpen={setIsDrawerOpen} />
    </Router>
  );
}

export default App;
