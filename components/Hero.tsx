
import React, { useState } from 'react';

interface HeroProps {
  onNavigate: () => void;
  onVideoClick: () => void;
}

const DEFAULT_VIDEO = "https://res.cloudinary.com/dgajzjnvr/video/upload/v1784627931/arikMtennis_ker66v.mp4";

const Hero: React.FC<HeroProps> = ({ onNavigate, onVideoClick }) => {
  const [videoSrc] = useState(() => {
    const saved = localStorage.getItem('hero_bg_video');
    if (saved && saved.includes('mixkit')) {
      localStorage.removeItem('hero_bg_video');
      return DEFAULT_VIDEO;
    }
    return saved || DEFAULT_VIDEO;
  });

  return (
    <section className="relative overflow-hidden bg-black h-screen flex items-center justify-center group">
      {/* Background Video Container */}
      <div className="absolute inset-0 z-0">
        <video
          key={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover transition-opacity duration-1000"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
        
        {/* Cinematic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-[#00A9FF]/15"></div>
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]"></div>
      </div>

      {/* Main Content Layer */}
      <div className="relative z-30 container mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
        
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-4 leading-tight">
          <span className="block mb-2">שדרגו את המשחק.</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9EFF00] to-[#00A9FF]">
            שלטו במגרש.
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto mt-6 text-lg md:text-xl text-gray-200 font-medium leading-relaxed drop-shadow-lg">
          אריק מנדלבאום – אימוני טניס מקצועיים שמשלבים טכניקה מדויקת, ניתוח וידאו וליווי אישי. בואו לקחת את המשחק שלכם לרמה הבאה.
        </p>
        
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <button
            onClick={onNavigate}
            className="px-10 py-4 text-lg font-bold text-black bg-[#9EFF00] rounded-full hover:bg-opacity-90 transition-all duration-300 transform hover:scale-105 shadow-[0_0_30px_rgba(158,255,0,0.5)]"
          >
            הזמינו אימון עכשיו
          </button>
          <a
            href="https://wa.me/972549827437?text=%D7%A9%D7%9C%D7%95%D7%9D%20%D7%90%D7%A8%D7%99%D7%A7!%20%D7%90%D7%A9%D7%9E%D7%97%20%D7%9C%D7%A7%D7%91%D7%9C%20%D7%A4%D7%A8%D7%95%D7%98%20%D7%A2%D7%9C%20%D7%90%D7%99%D7%9E%D7%95%D7%A0%D7%99%20%D7%98%D7%A0%D7%99%D7%A1%20%D7%90%D7%99%D7%A9%D7%99%D7%99%D7%9D%20%D7%90%D7%99%D7%AA%D7%9A."
            target="_blank"
            rel="noopener noreferrer"
            className="px-10 py-4 text-lg font-bold text-white border-2 border-white/30 rounded-full hover:bg-white/10 transition-all duration-300 backdrop-blur-md flex items-center justify-center gap-2"
          >
            דברו איתי בווטסאפ
          </a>
        </div>
      </div>

      <style>{`
        @keyframes scale-up-center {
          0% { transform: scale(0.5); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .scale-up-center {
          animation: scale-up-center 0.6s cubic-bezier(0.390, 0.575, 0.565, 1.000) both;
        }
      `}</style>
    </section>
  );
};

export default Hero;
