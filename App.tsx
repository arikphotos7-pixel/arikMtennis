
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Profile from './components/Profile';
import ComingSoon from './components/ComingSoon';
import Login from './components/Login';
import HomePage from './components/HomePage';
import Games from './components/Games';
import VideoGenerator from './components/VideoGenerator';
import VirtualTraining from './components/VirtualTraining';
import AdminSettings from './components/AdminSettings';
import TrainingPackages from './components/TrainingPackages';
import PlayersSearch from './components/PlayersSearch';

const ADMIN_PASSWORD = 'arik2025'; // Your secret code
const VIDEO_PASSWORD = '1999'; // Video access code

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('arik_admin_mode') === 'true';
  });
  const [isVideoAuthenticated, setIsVideoAuthenticated] = useState(() => {
    return localStorage.getItem('arik_video_access') === 'true';
  });
  const [activeView, setActiveView] = useState('home');

  useEffect(() => {
    const handleAdminToggle = () => {
      if (isAdmin) {
        if (confirm("האם ברצונך לצאת ממצב מנהל ולנעול את הגישה?")) {
          setIsAdmin(false);
          localStorage.removeItem('arik_admin_mode');
        }
      } else {
        const pass = prompt("נא להזין קוד גישה סודי:");
        if (pass === ADMIN_PASSWORD) {
          setIsAdmin(true);
          localStorage.setItem('arik_admin_mode', 'true');
          alert("מצב מנהל הופעל! אימון וירטואלי זמין כעת.");
        } else if (pass !== null) {
          alert("קוד שגוי.");
        }
      }
    };

    window.addEventListener('toggle-admin-mode', handleAdminToggle);
    return () => window.removeEventListener('toggle-admin-mode', handleAdminToggle);
  }, [isAdmin]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleNavigate = (sectionId: string) => {
    setActiveView(sectionId);
    
    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleSetView = (view: string) => {
    if (view === 'videos' && !isVideoAuthenticated) {
      const pass = prompt("נא להזין קוד גישה לוידאו:");
      if (pass === VIDEO_PASSWORD) {
        setIsVideoAuthenticated(true);
        localStorage.setItem('arik_video_access', 'true');
        setActiveView(view);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (pass !== null) {
        alert("קוד שגוי.");
      }
      return;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    switch (activeView) {
      case 'players-search':
        return <PlayersSearch />;
      case 'profile':
        return <Profile />;
      case 'packages':
        return <TrainingPackages onBackToHome={() => handleSetView('home')} />;
      case 'groups':
        return <ComingSoon pageTitle="קבוצות אימון" />;
      case 'competitions':
        return <ComingSoon pageTitle="תחרויות" />;
      case 'games':
        return <Games />;
      case 'videos':
        return isVideoAuthenticated ? <VideoGenerator /> : <ComingSoon pageTitle="וידאו AI" />;
      case 'virtual-training':
        return <ComingSoon pageTitle="אימון וירטואלי AI" />;
      case 'admin-settings':
        return <AdminSettings onBack={() => handleSetView('home')} />;
      case 'store':
        return <ComingSoon pageTitle="חנות" />;
      
      case 'training-philosophy':
      case 'contact-section':
      case 'booking-section':
      case 'home':
      default:
        return <HomePage onVideoClick={() => handleSetView('videos')} />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-black text-white min-h-screen font-heebo">
      <Header 
        onNavigate={handleNavigate} 
        onSetView={handleSetView} 
        activeView={activeView} 
        isAdmin={isAdmin}
      />
      <main>
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;
