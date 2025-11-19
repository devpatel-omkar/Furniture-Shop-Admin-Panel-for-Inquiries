
import React, { useState } from 'react';
import { AppProvider, useDB } from './services/db';
import { ViewState } from './types';
import { LayoutDashboard, PlusCircle, Clock, CheckCircle, Archive, Bell, LogOut, Hammer, IndianRupee, Menu, X, FileText } from 'lucide-react';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddInquiry from './pages/AddInquiry';
import PendingInquiries from './pages/PendingInquiries';
import ConfirmedInquiries from './pages/ConfirmedInquiries';
import CompletedProjects from './pages/CompletedProjects';
import Reports from './pages/Reports';

const SidebarItem = ({ icon, label, active, onClick, count }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-4 py-3 mb-1 rounded-lg transition-all duration-200 group ${
      active 
        ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-black font-bold shadow-[0_0_15px_rgba(230,167,21,0.3)]' 
        : 'text-gold-400 hover:bg-metallic-800 hover:text-gold-200'
    }`}
  >
    <div className="flex items-center gap-3">
      {React.cloneElement(icon, { size: 20, className: active ? 'text-black' : 'text-gold-500' })}
      <span>{label}</span>
    </div>
    {count !== undefined && count > 0 && (
      <span className={`text-xs px-2 py-0.5 rounded-full ${active ? 'bg-black/20 text-black' : 'bg-gold-900 text-gold-200'}`}>
        {count}
      </span>
    )}
  </button>
);

const MainLayout = () => {
  const { logout, notifications, inquiries } = useDB();
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;
  const pendingCount = inquiries.filter(i => i.status === 'Pending').length;
  const confirmedCount = inquiries.filter(i => i.status === 'Confirmed').length;

  const handleNavClick = (view: ViewState) => {
    setCurrentView(view);
    setIsSidebarOpen(false);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD': return <Dashboard onChangeView={handleNavClick} />;
      case 'ADD_INQUIRY': return <AddInquiry onViewChange={handleNavClick} />;
      case 'PENDING_INQUIRIES': return <PendingInquiries />;
      case 'CONFIRMED_INQUIRIES': return <ConfirmedInquiries />;
      case 'COMPLETED_PROJECTS': return <CompletedProjects />;
      case 'REPORTS': return <Reports />;
      default: return <Dashboard onChangeView={handleNavClick} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-metallic-900 text-gold-100 font-sans">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-black border-r border-gold-900/30 flex flex-col transition-transform duration-300 transform
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static shadow-2xl lg:shadow-none
      `}>
        <div className="p-6 border-b border-gold-900/30 flex flex-col items-center relative">
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gold-500 hover:text-white absolute right-4 top-4">
            <X size={24} />
          </button>

          {/* Logo Area */}
          <div className="mb-3 relative group cursor-pointer transform hover:scale-105 transition-transform">
             <div className="w-24 h-24 bg-gradient-to-br from-metallic-800 to-black rounded-xl flex items-center justify-center border border-gold-500/30 shadow-[0_0_20px_rgba(230,167,21,0.2)] p-2">
                <img src="https://i.imgur.com/1wJ5M5r.jpeg" alt="Omkar Logo" className="w-full h-full object-cover rounded-lg" onError={(e) => (e.currentTarget.style.display = 'none')} />
                <Hammer className="text-gold-500 absolute -z-10 opacity-50" size={40} />
             </div>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300 text-center">
            OMKAR
          </h1>
          <p className="text-[10px] text-gold-600 tracking-[0.2em] uppercase mt-1 text-center">PVC & Wooden Furniture</p>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <p className="text-xs font-bold text-gold-800 uppercase mb-3 ml-2 tracking-widest">Menu</p>
          
          <SidebarItem 
            icon={<LayoutDashboard />} 
            label="Dashboard" 
            active={currentView === 'DASHBOARD'} 
            onClick={() => handleNavClick('DASHBOARD')} 
          />
          <SidebarItem 
            icon={<PlusCircle />} 
            label="New Inquiry" 
            active={currentView === 'ADD_INQUIRY'} 
            onClick={() => handleNavClick('ADD_INQUIRY')} 
          />
          <SidebarItem 
            icon={<Clock />} 
            label="Pending" 
            count={pendingCount}
            active={currentView === 'PENDING_INQUIRIES'} 
            onClick={() => handleNavClick('PENDING_INQUIRIES')} 
          />
          <SidebarItem 
            icon={<CheckCircle />} 
            label="Active Projects" 
            count={confirmedCount}
            active={currentView === 'CONFIRMED_INQUIRIES'} 
            onClick={() => handleNavClick('CONFIRMED_INQUIRIES')} 
          />
          <SidebarItem 
            icon={<Archive />} 
            label="Completed" 
            active={currentView === 'COMPLETED_PROJECTS'} 
            onClick={() => handleNavClick('COMPLETED_PROJECTS')} 
          />
           <SidebarItem 
            icon={<FileText />} 
            label="Reports & Invoice" 
            active={currentView === 'REPORTS'} 
            onClick={() => handleNavClick('REPORTS')} 
          />
        </nav>

        <div className="p-4 border-t border-gold-900/30">
          <button onClick={logout} className="flex items-center gap-3 text-red-400 hover:text-red-300 px-4 py-2 w-full transition-colors rounded-lg hover:bg-red-900/10">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
        {/* Top Bar */}
        <header className="h-16 bg-metallic-900/80 backdrop-blur-md border-b border-gold-900/30 flex justify-between items-center px-4 lg:px-8 z-10 sticky top-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="lg:hidden text-gold-500 hover:bg-gold-500/10 p-2 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg lg:text-xl font-serif text-gold-200 tracking-wide truncate">
              {currentView.replace('_', ' ')}
            </h2>
          </div>
          
          <div className="flex items-center gap-4 lg:gap-6">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 hover:bg-gold-500/10 rounded-full transition-colors text-gold-400"
              >
                <Bell size={22} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 lg:w-80 bg-metallic-800 border border-gold-600/30 rounded-lg shadow-2xl shadow-black z-50 max-h-96 overflow-y-auto">
                  <div className="p-3 border-b border-gold-600/20 flex justify-between items-center">
                    <span className="font-bold text-gold-400">Notifications</span>
                    <span className="text-xs text-gold-600">{unreadCount} new</span>
                  </div>
                  {notifications.length === 0 ? (
                     <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`p-3 border-b border-white/5 hover:bg-white/5 ${!n.read ? 'bg-gold-900/10' : ''}`}>
                         <p className="text-sm font-bold text-gold-200">{n.title}</p>
                         <p className="text-xs text-gray-400 mt-1">{n.description}</p>
                         <p className="text-[10px] text-gray-600 mt-2 text-right">{new Date(n.timestamp).toLocaleTimeString()}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            
            <div className="hidden lg:flex w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-700 border border-gold-300 items-center justify-center text-black font-bold text-sm">
              A
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

const App = () => {
  const { isAuthenticated } = useDB();
  return isAuthenticated ? <MainLayout /> : <Login />;
};

export default function Root() {
  return (
    <AppProvider>
      <App />
    </AppProvider>
  );
}
