import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Volume2, VolumeX } from 'lucide-react';

export interface TrainingPackagesProps {
  onBackToHome?: () => void;
}

type CategoryType = 'personal' | 'doubles' | 'group';

const samplePhotos = [
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2802-2_xdwf1y.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2808-2_czvuju.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628815/IMG_2797-2_e2tafx.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628815/IMG_2794-2_jqv8jm.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2796-2_rnp9lp.jpg"
];

export const TrainingPackages: React.FC<TrainingPackagesProps> = ({ onBackToHome }) => {
  const [activeCategory, setActiveCategory] = useState<CategoryType>('personal');
  const [showBonusPreview, setShowBonusPreview] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!showBonusPreview) return;
    const interval = setInterval(() => {
      setActivePhotoIndex((prev) => (prev + 1) % samplePhotos.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [showBonusPreview]);

  const toggleVideoSound = () => {
    if (videoRef.current) {
      const nextMuted = !isVideoMuted;
      videoRef.current.muted = nextMuted;
      setIsVideoMuted(nextMuted);
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };
  const [selectedPackageForModal, setSelectedPackageForModal] = useState<{
    title: string;
    price: string;
    category: string;
  } | null>(null);

  const phoneFormatted = "054-9827437";
  const phoneWa = "972549827437";

  const handleBooking = (pkgTitle: string, price: string, categoryName: string) => {
    const text = `שלום אריק! 🎾 אני מעוניין/ת ב${categoryName} - ${pkgTitle} (${price}). אשמח לשמוע פרטים ולתאם אימון.`;
    window.open(`https://wa.me/${phoneWa}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white font-sans py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden" dir="rtl">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#CCFF00]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-10 w-[350px] h-[350px] bg-lime-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 space-y-10">

        {/* Header Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto animate-fade-in">

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight">
            חבילות האימון של <span className="text-[#CCFF00] drop-shadow-[0_0_25px_rgba(204,255,0,0.4)]">אריק</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-gray-300 font-medium max-w-xl mx-auto leading-relaxed">
            אימון מקצועי — טכניקה, כושר, מנטליות ואסטרטגיית מגרש ברמה הגבוהה ביותר.
          </p>
        </div>

        {/* Coach Profile Photo Section */}
        <div className="flex flex-col items-center justify-center text-center space-y-2.5 animate-fade-in my-4 mx-auto">
          <div className="relative inline-flex items-center justify-center">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#CCFF00] via-lime-400 to-[#CCFF00] opacity-75 blur-md animate-pulse pointer-events-none" />
            <img
              src="https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2804-2_ite5oz.jpg"
              alt="אריק מנדלבאום - מאמן טניס מוסמך"
              className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover object-center border-2 sm:border-3 border-[#CCFF00] shadow-[0_0_30px_rgba(204,255,0,0.5)] transition-transform duration-300 hover:scale-105"
            />
          </div>
          <div className="text-center pt-1">
            <h2 className="text-base sm:text-lg font-black text-white tracking-wide">אריק מנדלבאום</h2>
            <p className="text-xs sm:text-sm text-gray-300 font-medium">מאמן טניס מוסמך</p>
          </div>
        </div>

        {/* Exclusive Social Media Content Bonus Banner */}
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-lime-950/40 via-[#0d160d] to-emerald-950/40 border border-[#CCFF00]/50 rounded-3xl p-5 sm:p-6 backdrop-blur-2xl shadow-[0_0_35px_rgba(204,255,0,0.15)] transition-all duration-300 hover:border-[#CCFF00]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#CCFF00]/10 border border-[#CCFF00]/40 flex items-center justify-center text-3xl shrink-0 shadow-[0_0_20px_rgba(204,255,0,0.25)]">
                📸
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 bg-[#CCFF00] text-slate-950 text-[11px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider mb-1 shadow-sm">
                  <span>🎁</span>
                  <span>בונוס בלעדי במתנה בכל החבילות</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                  תמונות מעוצבות מהאימונים + סרטון קאט איכותי לסושיאל!
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 mt-1 leading-relaxed">
                  מזמינים חבילה ומקבלים צילומים מקצועיים ממהלך האימון, תמונות מעוצבות ברזולוציה גבוהה וסרטון Reels / TikTok מגניב ברמה הגבוהה ביותר.
                </p>
              </div>
            </div>
            <div className="shrink-0 flex flex-col items-center sm:items-end gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#CCFF00] bg-black/60 px-4 py-2.5 rounded-2xl border border-[#CCFF00]/40 shadow-inner">
                <span>🎬</span>
                <span>כלול חינם בחבילות</span>
              </span>
            </div>
          </div>

          {/* Toggle Arrow Button */}
          <div className="mt-4 pt-3 border-t border-[#CCFF00]/20 flex flex-col items-center justify-center">
            <button
              onClick={() => setShowBonusPreview(!showBonusPreview)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-black text-[#CCFF00] hover:text-white bg-black/50 hover:bg-[#CCFF00]/20 px-5 py-2.5 rounded-full border border-[#CCFF00]/40 transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:scale-105"
            >
              <span>{showBonusPreview ? 'הסתר דוגמאות' : 'לחצו לצפייה בדוגמאות מהסרטון והתמונות'}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showBonusPreview ? 'rotate-180' : 'animate-bounce'}`} />
            </button>
          </div>

          {/* Expandable Preview Showcase */}
          {showBonusPreview && (
            <div className="mt-5 pt-5 border-t border-[#CCFF00]/20 animate-fade-in space-y-4">
              <div className="text-center">
                <span className="inline-block text-xs font-bold text-[#CCFF00] bg-black/60 px-3 py-1 rounded-full border border-[#CCFF00]/30 mb-2">
                  ✨ דוגמאות אמיתיות מאימונים
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-6 items-center justify-center max-w-4xl mx-auto">
                {/* Auto-looping Vertical Video Player (1080x1920 - 9:16 Ratio) */}
                <div className="w-full max-w-[300px] sm:max-w-[320px] shrink-0 relative rounded-2xl overflow-hidden border border-[#CCFF00]/50 shadow-[0_0_30px_rgba(204,255,0,0.25)] bg-black flex flex-col justify-between group">
                  <div className="bg-[#CCFF00]/10 border-b border-[#CCFF00]/30 p-2 text-center text-[11px] font-black text-[#CCFF00] flex items-center justify-center gap-1.5 z-10">
                    <span>🎬</span>
                    <span>סרטון Reels / TikTok</span>
                  </div>
                  <div className="relative w-full aspect-[9/16] bg-black overflow-hidden flex items-center justify-center">
                    <video
                      ref={videoRef}
                      src="https://res.cloudinary.com/dgajzjnvr/video/upload/v1785146479/Ready_to_level_up_%D7%90%D7%99%D7%9E%D7%95%D7%A0%D7%99_%D7%98%D7%A0%D7%99%D7%A1_%D7%90%D7%99%D7%A9%D7%99%D7%99%D7%9D_%D7%A2%D7%9D_%D7%A6%D7%99%D7%9C%D7%95%D7%9D_%D7%95%D7%99%D7%93%D7%90%D7%95_%D7%9E%D7%A7%D7%A6%D7%95%D7%A2%D7%99.%D7%9B%D7%9C_%D7%90%D7%99%D7%9E%D7%95%D7%9F_%D7%94%D7%95%D7%A4%D7%9A_%D7%9C%D7%A1%D7%A8%D7%98%D7%95%D7%9F.%D7%9B%D7%9C_%D7%90%D7%99%D7%9E%D7%95%D7%9F_%D7%9E%D7%A7%D7%93_n8hlg7.mp4"
                      autoPlay
                      loop
                      muted={isVideoMuted}
                      playsInline
                      preload="auto"
                      className="w-full h-full object-cover pointer-events-none"
                    />

                    {/* Custom Audio Toggle Overlay Button */}
                    <button
                      onClick={toggleVideoSound}
                      className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 bg-black/80 hover:bg-black text-[#CCFF00] text-xs font-bold px-3 py-1.5 rounded-full border border-[#CCFF00]/40 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer"
                    >
                      {isVideoMuted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-gray-400" />
                          <span>לחץ לסאונד 🎵</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-[#CCFF00] animate-pulse" />
                          <span>מוזיקה מופעלת 🔊</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Wide Landscape Photos Carousel (16:9 Ratio) */}
                <div className="w-full md:flex-1 relative rounded-2xl overflow-hidden border border-[#CCFF00]/50 shadow-[0_0_30px_rgba(204,255,0,0.25)] bg-black flex flex-col justify-between group">
                  <div className="bg-[#CCFF00]/10 border-b border-[#CCFF00]/30 p-2 text-center text-[11px] font-black text-[#CCFF00] flex items-center justify-center gap-1.5 z-10">
                    <span>📸</span>
                    <span>תמונות מקצועיות</span>
                  </div>
                  <div className="relative w-full aspect-[16/9] overflow-hidden bg-slate-950">
                    {samplePhotos.map((photo, index) => (
                      <img
                        key={photo + index}
                        src={photo}
                        alt={`תמונה מעוצבת מהאימון ${index + 1}`}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out ${
                          index === activePhotoIndex ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 scale-105'
                        }`}
                      />
                    ))}

                    {/* Dot indicators */}
                    <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center gap-2">
                      {samplePhotos.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === activePhotoIndex ? 'w-8 bg-[#CCFF00] shadow-[0_0_10px_#CCFF00]' : 'w-2.5 bg-white/60 hover:bg-white'
                          }`}
                          aria-label={`עבור לתמונה ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3 Categories Tabs Bar (Liquid Glass Style) */}
        <div className="flex justify-center">
          <div className="inline-flex p-1.5 rounded-full bg-[#0a0a0a]/80 border border-white/15 backdrop-blur-xl shadow-2xl space-x-1 space-x-reverse">
            
            <button
              onClick={() => setActiveCategory('personal')}
              className={`px-6 py-3 rounded-full text-sm font-black transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                activeCategory === 'personal'
                  ? 'bg-[#CCFF00] text-slate-950 shadow-[0_0_25px_rgba(204,255,0,0.5)] scale-102'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>👤</span>
              <span>אימון אישי</span>
            </button>

            <button
              onClick={() => setActiveCategory('doubles')}
              className={`px-6 py-3 rounded-full text-sm font-black transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                activeCategory === 'doubles'
                  ? 'bg-[#CCFF00] text-slate-950 shadow-[0_0_25px_rgba(204,255,0,0.5)] scale-102'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>👥</span>
              <span>אימון זוגי</span>
            </button>

            <button
              onClick={() => setActiveCategory('group')}
              className={`px-6 py-3 rounded-full text-sm font-black transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                activeCategory === 'group'
                  ? 'bg-[#CCFF00] text-slate-950 shadow-[0_0_25px_rgba(204,255,0,0.5)] scale-102'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>🎾</span>
              <span>אימון קבוצתי</span>
            </button>

          </div>
        </div>

        {/* ================= CATEGORY 1: PERSONAL TRAINING ================= */}
        {activeCategory === 'personal' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 animate-fade-in">
            
            {/* Single Session Card */}
            <div className="relative group bg-[#0a0a0a]/80 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 hover:border-[#CCFF00]/40 hover:shadow-[0_10px_40px_rgba(204,255,0,0.1)]">
              <div>
                <div className="text-xs font-bold text-[#CCFF00] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <span>☀️</span>
                  <span>שיעור בודד (בוקר)</span>
                </div>
                <h3 className="text-2xl font-black text-white mb-2">אימון אישי בודד</h3>
                <p className="text-xs text-gray-400 mb-5">שיעור אחד של 60 דקות</p>

                <div className="flex flex-col gap-1.5 mb-6 border-b border-white/10 pb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-[#CCFF00]">200 ₪</span>
                    <span className="text-xs text-gray-300 font-bold">/ לשיעור</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#CCFF00] bg-[#CCFF00]/10 border border-[#CCFF00]/30 px-2.5 py-1 rounded-lg">
                      ☀️ מחיר שעות הבוקר
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg">
                      🌙 בשעות הערב המחיר שונה
                    </span>
                  </div>
                </div>

                <ul className="space-y-3 text-xs text-gray-300 mb-8">
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>התאמה אישית מלאה</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>עבודה ממוקדת על חולשות טכניות</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>משוב מיידי בזמן אמת</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleBooking('אימון אישי בודד (שעות הבוקר)', '200 ₪', 'אימון אישי')}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#CCFF00] text-slate-950 font-black text-sm hover:bg-lime-300 transition-all shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:scale-[1.02] cursor-pointer"
              >
                קבע אימון
              </button>
            </div>

            {/* 5 Sessions Card - Popular (Featured) */}
            <div className="relative group bg-gradient-to-b from-[#121808]/90 to-[#0a0a0a]/90 border-2 border-[#CCFF00] rounded-3xl p-6 sm:p-8 backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 shadow-[0_0_50px_rgba(204,255,0,0.2)] hover:shadow-[0_0_70px_rgba(204,255,0,0.3)] md:-translate-y-2">
              
              {/* Popular Badge */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#CCFF00] text-slate-950 text-xs font-black px-4 py-1 rounded-full shadow-lg tracking-wider">
                פופולרי ⭐
              </div>

              <div>
                <div className="text-xs font-bold text-[#CCFF00] uppercase tracking-widest mb-2">כרטיסיית חיסכון</div>
                <h3 className="text-2xl font-black text-white mb-1">חבילת 5 אימונים</h3>
                <p className="text-xs text-gray-300 mb-6">5 אימונים של 60 דקות</p>

                <div className="flex items-baseline gap-3 mb-2 border-b border-white/10 pb-6">
                  <span className="text-4xl font-black text-[#CCFF00]">900 ₪</span>
                  <span className="text-sm text-gray-500 line-through">1,000 ₪</span>
                  <span className="mr-auto text-xs font-black bg-[#CCFF00]/20 text-[#CCFF00] px-2.5 py-1 rounded-lg border border-[#CCFF00]/40">
                    חוסך 100 ₪
                  </span>
                </div>

                <ul className="space-y-3 text-xs text-gray-200 mb-8">
                  <li className="flex items-center gap-2.5 font-bold text-white">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>כל מה שבאימון בודד</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>מעקב התקדמות רציף</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>תוכנית אימון אישית מותאמת</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#CCFF00] font-bold">
                    <span>📸</span>
                    <span>תמונות מעוצבות מהאימונים + סרטון סושיאל איכותי</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleBooking('חבילת 5 אימונים אישיים', '900 ₪', 'אימון אישי')}
                className="w-full py-4 px-6 rounded-2xl bg-[#CCFF00] text-slate-950 font-black text-base hover:bg-lime-300 transition-all shadow-[0_0_30px_rgba(204,255,0,0.5)] hover:scale-105 cursor-pointer"
              >
                בחר חבילה
              </button>
            </div>

            {/* 10 Sessions Card - Best Value */}
            <div className="relative group bg-[#0a0a0a]/80 border border-white/15 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 hover:border-[#CCFF00]/40 hover:shadow-[0_10px_40px_rgba(204,255,0,0.15)]">
              
              {/* Best Value Badge */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 text-xs font-black px-4 py-1 rounded-full shadow-lg tracking-wider">
                הכי משתלם 🏆
              </div>

              <div>
                <div className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2">חבילת פרימיום</div>
                <h3 className="text-2xl font-black text-white mb-1">חבילת 10 אימונים</h3>
                <p className="text-xs text-gray-400 mb-6">10 אימונים של 60 דקות</p>

                <div className="flex items-baseline gap-3 mb-2 border-b border-white/10 pb-6">
                  <span className="text-4xl font-black text-white">1,700 ₪</span>
                  <span className="text-sm text-gray-500 line-through">2,000 ₪</span>
                  <span className="mr-auto text-xs font-black bg-amber-400/20 text-amber-300 px-2.5 py-1 rounded-lg border border-amber-400/40">
                    חוסך 300 ₪
                  </span>
                </div>

                <ul className="space-y-3 text-xs text-gray-300 mb-8">
                  <li className="flex items-center gap-2.5 font-bold text-white">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>כל מה שבחבילת 5 אימונים</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>ניתוח וידאו מפורט של הטכניקה</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>סרטון סיכום והתקדמות חודשי</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>עדיפות ראשונה בתיאום זמנים בלו"ז</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#CCFF00] font-bold">
                    <span>📸</span>
                    <span>תמונות מעוצבות מהאימונים + סרטון סושיאל איכותי ברמה הגבוהה ביותר</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleBooking('חבילת 10 אימונים אישיים', '1,700 ₪', 'אימון אישי')}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#CCFF00] text-slate-950 font-black text-sm hover:bg-lime-300 transition-all shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:scale-[1.02] cursor-pointer"
              >
                בחר חבילה
              </button>
            </div>

          </div>
        )}

        {/* ================= CATEGORY 2: DOUBLES / PAIRS TRAINING ================= */}
        {activeCategory === 'doubles' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 animate-fade-in">
            
            {/* Single Session Card */}
            <div className="relative group bg-[#0a0a0a]/80 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 hover:border-[#CCFF00]/40 hover:shadow-[0_10px_40px_rgba(204,255,0,0.1)]">
              <div>
                <div className="text-xs font-bold text-[#CCFF00] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <span>☀️</span>
                  <span>שיעור זוגי בודד (בוקר)</span>
                </div>
                <h3 className="text-2xl font-black text-white mb-2">אימון זוגי בודד</h3>
                <p className="text-xs text-gray-400 mb-5">שיעור אחד של 60 דקות לשני שחקנים</p>

                <div className="flex flex-col gap-1.5 mb-6 border-b border-white/10 pb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-[#CCFF00]">250 ₪</span>
                    <span className="text-xs text-gray-300 font-bold">/ לזוג (125 ₪ לאדם)</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#CCFF00] bg-[#CCFF00]/10 border border-[#CCFF00]/30 px-2.5 py-1 rounded-lg">
                      ☀️ מחיר שעות הבוקר
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg">
                      🌙 בשעות הערב המחיר שונה
                    </span>
                  </div>
                </div>

                <ul className="space-y-3 text-xs text-gray-300 mb-8">
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>עבודה על משחק כפול ואסטרטגיה</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>תקשורת ומיקומים בזוגות</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>משוב אישי וממוקד לכל שחקן</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleBooking('אימון זוגי בודד (שעות הבוקר)', '250 ₪ לזוג', 'אימון זוגי')}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#CCFF00] text-slate-950 font-black text-sm hover:bg-lime-300 transition-all shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:scale-[1.02] cursor-pointer"
              >
                קבע אימון זוגי
              </button>
            </div>

            {/* 5 Sessions Card - Popular */}
            <div className="relative group bg-gradient-to-b from-[#121808]/90 to-[#0a0a0a]/90 border-2 border-[#CCFF00] rounded-3xl p-6 sm:p-8 backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 shadow-[0_0_50px_rgba(204,255,0,0.2)] hover:shadow-[0_0_70px_rgba(204,255,0,0.3)] md:-translate-y-2">
              
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#CCFF00] text-slate-950 text-xs font-black px-4 py-1 rounded-full shadow-lg tracking-wider">
                חיסכון זוגי ⭐
              </div>

              <div>
                <div className="text-xs font-bold text-[#CCFF00] uppercase tracking-widest mb-2">חבילה זוגית</div>
                <h3 className="text-2xl font-black text-white mb-1">חבילת 5 אימונים</h3>
                <p className="text-xs text-gray-300 mb-6">5 אימונים של 60 דקות לזוג</p>

                <div className="flex items-baseline gap-3 mb-2 border-b border-white/10 pb-6">
                  <span className="text-4xl font-black text-[#CCFF00]">1,100 ₪</span>
                  <span className="text-sm text-gray-500 line-through">1,250 ₪</span>
                  <span className="mr-auto text-xs font-black bg-[#CCFF00]/20 text-[#CCFF00] px-2.5 py-1 rounded-lg border border-[#CCFF00]/40">
                    חוסך 150 ₪
                  </span>
                </div>

                <ul className="space-y-3 text-xs text-gray-200 mb-8">
                  <li className="flex items-center gap-2.5 font-bold text-white">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>כל מה שבאימון זוגי בודד</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>מעקב התקדמות זוגי רציף</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>תוכנית עבודה זוגית מותאמת</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#CCFF00] font-bold">
                    <span>📸</span>
                    <span>תמונות מעוצבות מהאימונים + סרטון זוגי לסושיאל</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleBooking('חבילת 5 אימונים זוגיים', '1,100 ₪ לזוג', 'אימון זוגי')}
                className="w-full py-4 px-6 rounded-2xl bg-[#CCFF00] text-slate-950 font-black text-base hover:bg-lime-300 transition-all shadow-[0_0_30px_rgba(204,255,0,0.5)] hover:scale-105 cursor-pointer"
              >
                בחר חבילה
              </button>
            </div>

            {/* 10 Sessions Card */}
            <div className="relative group bg-[#0a0a0a]/80 border border-white/15 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 hover:border-[#CCFF00]/40 hover:shadow-[0_10px_40px_rgba(204,255,0,0.15)]">
              
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 text-xs font-black px-4 py-1 rounded-full shadow-lg tracking-wider">
                משתלם ביותר 🏆
              </div>

              <div>
                <div className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2">פרימיום זוגות</div>
                <h3 className="text-2xl font-black text-white mb-1">חבילת 10 אימונים</h3>
                <p className="text-xs text-gray-400 mb-6">10 אימונים של 60 דקות לזוג</p>

                <div className="flex items-baseline gap-3 mb-2 border-b border-white/10 pb-6">
                  <span className="text-4xl font-black text-white">2,100 ₪</span>
                  <span className="text-sm text-gray-500 line-through">2,500 ₪</span>
                  <span className="mr-auto text-xs font-black bg-amber-400/20 text-amber-300 px-2.5 py-1 rounded-lg border border-amber-400/40">
                    חוסך 400 ₪
                  </span>
                </div>

                <ul className="space-y-3 text-xs text-gray-300 mb-8">
                  <li className="flex items-center gap-2.5 font-bold text-white">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>כל מה שבחבילת 5 אימונים</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>ניתוח וידאו מפורט לכל שחקן</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00]">✓</span>
                    <span>תוכנית אימון משותפת לטווח ארוך</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#CCFF00] font-bold">
                    <span>📸</span>
                    <span>תמונות מעוצבות מהאימונים + סרטון סושיאל ברמה הגבוהה ביותר</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleBooking('חבילת 10 אימונים זוגיים', '2,100 ₪ לזוג', 'אימון זוגי')}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#CCFF00] text-slate-950 font-black text-sm hover:bg-lime-300 transition-all shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:scale-[1.02] cursor-pointer"
              >
                בחר חבילה
              </button>
            </div>

          </div>
        )}

        {/* ================= CATEGORY 3: GROUP TRAINING ================= */}
        {activeCategory === 'group' && (
          <div className="max-w-md mx-auto animate-fade-in">
            
            {/* Small Group Card */}
            <div className="relative group bg-[#0a0a0a]/80 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 hover:border-[#CCFF00]/40 hover:shadow-[0_10px_40px_rgba(204,255,0,0.15)]">
              <div>
                <div className="text-xs font-bold text-[#CCFF00] uppercase tracking-widest mb-2">אימון קבוצתי</div>
                <h3 className="text-2xl font-black text-white mb-2">אימון קבוצתי (3-4 משתתפים)</h3>
                <p className="text-xs text-gray-400 mb-6">אימון דינמי וממוקד בקבוצה מצומצמת</p>

                <div className="flex items-baseline gap-2 mb-6 border-b border-white/10 pb-6">
                  <span className="text-3xl font-black text-white">לפי הסכמה</span>
                </div>

                <ul className="space-y-3 text-xs text-gray-300 mb-8">
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>דגש אישי ויחס קרוב לכל משתתף</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>תרגולים ומשחקי נקודות בקצב גבוה</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-[#CCFF00] font-bold">✓</span>
                    <span>התקדמות בקצב אחיד עם חברים</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[#CCFF00] font-bold">
                    <span>📸</span>
                    <span>תמונות מעוצבות וסרטון קבוצתי לסושיאל</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleBooking('אימון קבוצתי (3-4 משתתפים)', 'לפי הסכמה', 'אימון קבוצתי')}
                className="w-full py-4 px-6 rounded-2xl bg-[#CCFF00] text-slate-950 font-black text-base hover:bg-lime-300 transition-all shadow-[0_0_25px_rgba(204,255,0,0.4)] hover:scale-102 cursor-pointer"
              >
                צור קשר לפרטים
              </button>
            </div>

          </div>
        )}

        {/* ================= BOTTOM SECTION: WHATSAPP CONTACT BANNER ================= */}
        <div className="mt-12 bg-gradient-to-r from-[#111e11] via-[#0d160d] to-[#0a0a0a] border border-[#25D366]/40 rounded-3xl p-6 sm:p-10 backdrop-blur-2xl shadow-[0_0_50px_rgba(37,211,102,0.15)] text-center relative overflow-hidden">
          
          <div className="max-w-2xl mx-auto space-y-4">
            
            <div className="w-14 h-14 bg-[#25D366]/20 border border-[#25D366] rounded-2xl flex items-center justify-center text-3xl mx-auto shadow-[0_0_20px_rgba(37,211,102,0.3)]">
              💬
            </div>

            <h3 className="text-2xl sm:text-3xl font-black text-white">
              לא בטוח איזו חבילה מתאימה לך?
            </h3>
            <p className="text-sm text-gray-300">
              שלח הודעה ואעזור לך לבחור את החבילה המדויקת לפי הרמה והיעדים שלך!
            </p>

            <div className="pt-2">
              <a
                href={`https://wa.me/${phoneWa}?text=${encodeURIComponent('שלום אריק! 🎾 אשמח להתייעץ לגבי חבילת האימון המתאימה לי.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-8 py-4 bg-[#25D366] text-slate-950 font-black text-lg rounded-full shadow-[0_0_30px_rgba(37,211,102,0.5)] hover:bg-emerald-400 transition-all hover:scale-105 cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                </svg>
                <span>שלח הודעה ב-WhatsApp ({phoneFormatted})</span>
              </a>
            </div>

          </div>

        </div>

        {/* Footer Notes */}
        <div className="border-t border-white/10 pt-6 text-center text-xs text-gray-400 space-y-2">
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8 font-bold">
            <span className="flex items-center gap-1.5">
              <span className="text-[#CCFF00]">🤝</span>
              <span>ניתן לתאם מיקום בהסכמה</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-[#CCFF00]">💳</span>
              <span>התשלום מראש מבטיח את מקומך</span>
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TrainingPackages;
