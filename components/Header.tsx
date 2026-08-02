
import React, { useState, useRef, useEffect } from 'react';
import Logo from './Logo';

interface HeaderProps {
    onNavigate: (sectionId: string) => void;
    onSetView: (view: string) => void;
    activeView: string;
    isAdmin: boolean;
}

const Header: React.FC<HeaderProps> = ({ onNavigate, onSetView, activeView, isAdmin }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pressTimer = useRef<number | null>(null);
  
  const [points, setPoints] = useState(() => {
    const saved = localStorage.getItem('arik_accumulated_points');
    return saved ? parseInt(saved, 10) : 0;
  });

  useEffect(() => {
    const handlePointsUpdate = (e: any) => {
      if (e.detail && typeof e.detail.newTotal === 'number') {
        setPoints(e.detail.newTotal);
      } else {
        const saved = localStorage.getItem('arik_accumulated_points');
        setPoints(saved ? parseInt(saved, 10) : 0);
      }
    };
    window.addEventListener('arik_points_changed', handlePointsUpdate);
    return () => window.removeEventListener('arik_points_changed', handlePointsUpdate);
  }, []);

  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });
  
  const tabsRef = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  const navItems = [
      { id: 'home', label: 'ראשי', type: 'view' },
      { id: 'players-search', label: 'חיפוש מתאמנים', type: 'view' },
      { id: 'virtual-training', label: 'אימון וירטואלי AI', type: 'view' },
      { id: 'profile', label: 'פרופיל', type: 'view' },
      { id: 'packages', label: 'חבילות אימון', type: 'view' },
      { id: 'games', label: 'פינת משחקים', type: 'view' },
      { id: 'store', label: 'חנות', type: 'view' },
      { id: 'training-philosophy', label: 'פילוסופיית האימון', type: 'scroll' },
      { id: 'contact-section', label: 'צור קשר', type: 'scroll' },
      ...(isAdmin ? [{ id: 'admin-settings', label: '🔧 הגדרות מנהל', type: 'view' }] : [])
  ];

  useEffect(() => {
      const targetId = hoveredTab || activeView;
      const targetElement = tabsRef.current[targetId];

      if (targetElement) {
          const { offsetLeft, offsetWidth } = targetElement;
          setIndicatorStyle({
              left: offsetLeft,
              width: offsetWidth,
              opacity: 1,
          });
      } else {
          const homeElement = tabsRef.current['home'];
          if (activeView === 'home' && homeElement) {
             setIndicatorStyle({
                left: homeElement.offsetLeft,
                width: homeElement.offsetWidth,
                opacity: 1,
            });
          } else {
             setIndicatorStyle((prev) => ({ ...prev, opacity: 0 }));
          }
      }
  }, [activeView, hoveredTab]);

  const handleDesktopClick = (item: typeof navItems[0]) => {
      if (item.type === 'view') {
          onSetView(item.id);
      } else {
          onNavigate(item.id);
      }
  };

  const handleMobileNav = (sectionId: string) => {
    onNavigate(sectionId);
    setIsMenuOpen(false);
  };

  const handleMobileViewChange = (view: string) => {
    onSetView(view);
    setIsMenuOpen(false);
  };
  
  const handleLogoClick = () => {
    onSetView('home');
    setIsMenuOpen(false);
  };

  const startPress = () => {
    pressTimer.current = window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('toggle-admin-mode'));
    }, 3000);
  };

  const endPress = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-lg border-b border-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div 
            className="flex items-center z-20 cursor-pointer"
            onMouseDown={startPress}
            onMouseUp={endPress}
            onMouseLeave={endPress}
            onTouchStart={startPress}
            onTouchEnd={endPress}
          >
            <div onClick={handleLogoClick} className="flex items-center focus:outline-none">
              <Logo className="h-12 sm:h-14 md:h-16 w-auto text-gray-300 transition-all hover:scale-105" />
              <span className="mr-3 text-xl md:text-2xl font-black text-white hidden xl:block tracking-wide">אריק מנדלבאום</span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center relative gap-1 p-1">
             <div
                className="absolute h-9 bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-full transition-all duration-300 ease-out shadow-[0_0_15px_rgba(158,255,0,0.3)]"
                style={{
                    left: indicatorStyle.left,
                    width: indicatorStyle.width,
                    opacity: indicatorStyle.opacity,
                    bottom: '4px'
                }}
             />

             {navItems.map((item) => {
                 const isActive = activeView === item.id;
                 const isHovered = hoveredTab === item.id;
                 const textColorClass = (isActive || isHovered) ? 'text-black font-bold' : 'text-gray-300 font-medium hover:text-white';

                 return (
                     <button
                        key={item.id}
                        // Fix: Using curly braces ensures the callback returns void instead of HTMLButtonElement, satisfying TS requirements for ref callbacks
                        ref={(el) => { tabsRef.current[item.id] = el; }}
                        onClick={() => handleDesktopClick(item)}
                        onMouseEnter={() => setHoveredTab(item.id)}
                        onMouseLeave={() => setHoveredTab(null)}
                        className={`relative z-10 px-4 py-2 text-sm transition-colors duration-200 rounded-full focus:outline-none ${textColorClass}`}
                     >
                         {item.label}
                     </button>
                 );
             })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
             <button
                onClick={() => onSetView('games')}
                className="px-4 py-2 text-xs font-black text-slate-950 bg-[#CCFF00] hover:bg-lime-300 transition-all duration-300 rounded-full shadow-[0_0_15px_rgba(204,255,0,0.3)] flex items-center gap-1.5 cursor-pointer transform hover:scale-105 border border-white/40"
                title="אתגר 1,000 הנקודות - לחץ לצפייה במשחקים"
             >
                <span className="text-sm">🎾</span>
                <span>{points} / 1,000 נק'</span>
                {points >= 1000 && <span className="animate-bounce text-xs">🏆</span>}
             </button>

             <button
                onClick={() => onNavigate('booking-section')}
                className="px-6 py-2 text-sm font-bold text-black bg-white rounded-full hover:bg-gray-200 transition-colors duration-300 shadow-lg"
             >
                הזמינו אימון
             </button>
          </div>
          
          <div className="lg:hidden flex items-center gap-2">
              <button
                 onClick={() => onSetView('games')}
                 className="px-3 py-1.5 text-xs font-black text-slate-950 bg-[#CCFF00] rounded-full shadow-[0_0_10px_rgba(204,255,0,0.3)] flex items-center gap-1 border border-white/30"
              >
                 <span>🎾</span>
                 <span>{points}/1000</span>
                 {points >= 1000 && <span>🏆</span>}
              </button>

              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none">
                  {isMenuOpen ? (
                      <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                  ) : (
                      <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                      </svg>
                  )}
              </button>
          </div>
        </div>
      </div>
      
      <div className={`${isMenuOpen ? 'block' : 'hidden'} lg:hidden bg-gray-900 border-t border-gray-800`} id="mobile-menu">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => item.type === 'view' ? handleMobileViewChange(item.id) : handleMobileNav(item.id)}
                    className={`block w-full text-right px-3 py-2 rounded-md text-base font-medium ${activeView === item.id ? 'bg-gray-800 text-[#9EFF00]' : 'text-gray-300 hover:text-white hover:bg-gray-700'}`}
                >
                    {item.label}
                </button>
            ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
