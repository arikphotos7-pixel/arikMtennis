import React, { useState, useEffect, useRef } from 'react';

interface TrainingVideo {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  category: 'forehand' | 'backhand' | 'serve' | 'footwork' | 'drill';
  duration: string;
  intensity: 'קל' | 'בינוני' | 'גבוה';
}

const DEFAULT_VIDEOS: TrainingVideo[] = [
  {
    id: 'vid1',
    title: 'אימון של שליטה וויסות כוח בחבטה',
    description: `🎾 אימון מלא עם דגש על ויסות כוח, עומק וספין.
באימון עבדנו על אחד הנושאים החשובים ביותר בטניס – להבין מתי לשלוט בכדור עם יותר ספין ומתי לייצר יותר עומק, בהתאם לאזור שאליו אנחנו רוצים לפגוע במגרש.
🔹 פתחנו בחימום עם סולם לשיפור זריזות הרגליים – כי תנועה נכונה היא הבסיס לכל חבטה איכותית.
🔹 המשכנו לחימום פרק כף היד בשילוב תרגיל קשר עין–כדור, שפיתח קואורדינציה, שליטה בכדור והכין את היד ליצירת ספין איכותי.
🔹 לאחר מכן חילקנו את המגרש לאזורים ועבדנו על ויסות הכוח:
באזורים הקרובים לרשת התמקדנו ביצירת הרבה ספין ושליטה, כדי שהכדור יירד מהר ויישאר מדויק.
🔹 בשלב האחרון עברנו לעבודה על עומק – שילוב נכון של עומק וספין, תוך שמירה על מגע ארוך יותר של הכדור על המיתרים, פגיעה לפני הגוף והובלת המחבט קדימה. כך יוצרים כדור עמוק, כבד ואיכותי יותר.
💪 כל תרגיל באימון נבנה בהדרגה כדי לשפר את התחושה, השליטה וקבלת ההחלטות של השחקן במהלך הנקודה.`,
    videoUrl: 'https://res.cloudinary.com/dgajzjnvr/video/upload/v1784662489/v1c044g50000d9ehcgvog65pq480ktdg_tzvrcl.mp4',
    category: 'forehand',
    duration: '0:45',
    intensity: 'גבוה'
  },
  {
    id: 'vid_coordination',
    title: 'תרגילי שיפור קואורדינציה וקשר עין-יד',
    description: `⚡ שיפור קואורדינציה מתחיל בתרגילים הקטנים.
התרגילים האלה נועדו לשפר את הקשר בין העיניים לידיים, לפתח קואורדינציה, מהירות תגובה ושליטה בכדור – יכולות שהן חלק בלתי נפרד ממשחק הטניס.
ככל שהתגובה מהירה יותר והשליטה בכדור טובה יותר, כך יהיה קל יותר להגיע לכדור בזמן, להגיב למצבים משתנים ולבצע חבטות מדויקות תחת לחץ.
אלו תרגילים שאפשר לבצע כמעט בכל מקום, והם מתאימים לכל גיל ולכל רמת משחק.
💪 עכשיו תורכם! נסו את התרגילים בבית וכתבו לי בתגובות או בפרטי איזה תרגיל היה לכם הכי קשה`,
    videoUrl: 'https://res.cloudinary.com/dgajzjnvr/video/upload/v1784992792/%D7%A1%D7%95%D7%A4%D7%99_2_dudlcs.mp4',
    category: 'drill',
    duration: '0:35',
    intensity: 'בינוני'
  }
];

interface VideoCardProps {
  vid: TrainingVideo;
  isAdmin: boolean;
  onSelect: (vid: TrainingVideo) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  getCategoryLabel: (cat: string) => string;
  getIntensityColor: (intensity: string) => string;
}

const VideoCard: React.FC<VideoCardProps> = ({
  vid,
  isAdmin,
  onSelect,
  onDelete,
  getCategoryLabel,
  getIntensityColor
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video && video.duration) {
      setProgress((video.currentTime / video.duration) * 100);
    }
  };

  // Play and pause video using IntersectionObserver when it enters/leaves viewport
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Silently handle any autoplay blocking policy
            });
          } else {
            video.pause();
          }
        });
      },
      {
        threshold: 0.5, // Triggers when at least 50% of the video is visible
      }
    );

    observer.observe(video);

    return () => {
      observer.unobserve(video);
    };
  }, []);

  return (
    <div
      onClick={() => onSelect(vid)}
      className="w-[257px] shrink-0 bg-gray-900/30 border border-gray-800 hover:border-[#9EFF00]/60 rounded-3xl p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(158,255,0,0.06)] group cursor-pointer snap-start relative flex flex-col justify-between h-[610px]"
    >
      <div>
        {/* Video Thumbnail Wrapper - Height: 400px, Width: 225px (9:16 Aspect Ratio) */}
        <div className="relative w-[225px] h-[400px] mx-auto rounded-xl overflow-hidden bg-black border border-gray-800 flex flex-col justify-between">
          <video 
            ref={videoRef}
            src={vid.videoUrl} 
            preload="metadata"
            muted
            loop
            playsInline
            onTimeUpdate={handleTimeUpdate}
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
            style={{ borderRadius: '12px' }}
          />

          {/* Green Progress Bar at the bottom of the video preview */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-950/60 overflow-hidden z-10">
            <div 
              className="h-full bg-[#9EFF00] transition-all duration-100 ease-linear shadow-[0_0_8px_#9EFF00]" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          {/* Translucent overlay with Play Icon */}
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center group-hover:bg-black/10 transition-all pointer-events-none">
            <div className="w-11 h-11 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center group-hover:scale-110 group-hover:bg-[#9EFF00] group-hover:text-black group-hover:border-[#9EFF00] transition-all shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              </svg>
            </div>
          </div>

          {/* Duration Badge on the bottom-left corner */}
          <span className="absolute bottom-3 left-3 bg-black/75 text-white font-mono text-[10px] px-2 py-0.5 rounded-md border border-white/10 z-10 font-bold">
            {vid.duration}
          </span>

          {/* Delete overlay button in Admin mode */}
          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(vid.id, e);
              }}
              className="absolute top-2 right-2 bg-black/80 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white p-2 rounded-full backdrop-blur-md shadow-lg transition-all z-10"
              title="מחק סרטון"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>

        {/* Badges / Tags */}
        <div className="flex items-center gap-2 mt-4 flex-wrap">
          <span className="text-xs font-bold text-gray-400 bg-black/40 px-2.5 py-1 rounded-full border border-gray-800">
            {getCategoryLabel(vid.category)}
          </span>
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${getIntensityColor(vid.intensity)}`}>
             עצימות: {vid.intensity}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-extrabold text-white mt-2 group-hover:text-[#9EFF00] transition-colors leading-tight line-clamp-1">
          {vid.title}
        </h3>

        {/* Description */}
        <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
          {vid.description}
        </p>
      </div>

      {/* Call to action arrow */}
      <div className="flex items-center gap-1.5 text-xs font-bold text-[#00A9FF] group-hover:text-[#9EFF00] transition-colors pt-3 border-t border-gray-800/40 mt-3">
        <span>לחץ לצפייה בסרטון</span>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 transform -rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </div>
    </div>
  );
};

const VideoSlider: React.FC = () => {
  const [videos, setVideos] = useState<TrainingVideo[]>([]);
  const [activeVideo, setActiveVideo] = useState<TrainingVideo | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState<'forehand' | 'backhand' | 'serve' | 'footwork' | 'drill'>('forehand');
  const [newDuration, setNewDuration] = useState('0:30');
  const [newIntensity, setNewIntensity] = useState<'קל' | 'בינוני' | 'גבוה'>('בינוני');

  const scrollRef = useRef<HTMLDivElement>(null);

  // Vertical Full-Screen Modal Interaction States
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [startY, setStartY] = useState<number | null>(null);
  const [dragY, setDragY] = useState(0);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  // Sync state when active video is opened or closed
  useEffect(() => {
    if (activeVideo) {
      setIsPlaying(true);
      setIsDescExpanded(false);
      setDragY(0);
    }
  }, [activeVideo]);

  // Touch handlers for swipe down to close
  const handleTouchStart = (e: React.TouchEvent) => {
    setStartY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startY !== null) {
      const diff = e.touches[0].clientY - startY;
      if (diff > 0) {
        setDragY(diff);
      }
    }
  };

  const handleTouchEnd = () => {
    if (dragY > 120) {
      setActiveVideo(null);
    }
    setStartY(null);
    setDragY(0);
  };

  const handleTogglePlay = () => {
    const video = modalVideoRef.current;
    if (video) {
      if (isPlaying) {
        video.pause();
        setIsPlaying(false);
      } else {
        video.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {});
      }
    }
  };

  // Check admin mode and load videos from localStorage
  useEffect(() => {
    const adminMode = localStorage.getItem('arik_admin_mode') === 'true';
    setIsAdmin(adminMode);

    const savedVideos = localStorage.getItem('arik_custom_videos');
    if (savedVideos) {
      try {
        const parsed = JSON.parse(savedVideos) as TrainingVideo[];
        // Filter out old default mock videos to clean up existing caches
        const filtered = parsed.filter(
          v => v.id !== 'vid2' && v.id !== 'vid3' && v.id !== 'vid4' && v.id !== 'vid5'
        );
        // Force update default videos if cached with old URL or old metadata
        let updated = filtered.map(v => {
          if (v.id === 'vid1') {
            return DEFAULT_VIDEOS[0];
          }
          if (v.id === 'vid_coordination') {
            return DEFAULT_VIDEOS[1];
          }
          return v;
        });

        // Ensure default videos are present
        if (!updated.some(v => v.id === 'vid_coordination')) {
          updated.push(DEFAULT_VIDEOS[1]);
        }

        if (updated.length === 0) {
          setVideos(DEFAULT_VIDEOS);
        } else {
          setVideos(updated);
        }
      } catch (e) {
        setVideos(DEFAULT_VIDEOS);
      }
    } else {
      setVideos(DEFAULT_VIDEOS);
    }

    // Listen for custom admin toggle events if any
    const handleAdminCheck = () => {
      setIsAdmin(localStorage.getItem('arik_admin_mode') === 'true');
    };
    window.addEventListener('toggle-admin-mode', handleAdminCheck);
    return () => window.removeEventListener('toggle-admin-mode', handleAdminCheck);
  }, []);

  const saveVideosList = (updatedList: TrainingVideo[]) => {
    setVideos(updatedList);
    localStorage.setItem('arik_custom_videos', JSON.stringify(updatedList));
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) {
      alert('נא למלא כותרת וכתובת סרטון תקינים.');
      return;
    }

    // Direct Cloudinary URL formatting if needed
    let formattedUrl = newUrl.trim();
    
    const newVid: TrainingVideo = {
      id: `vid-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'סרטון אימון והדרכה מקצועית.',
      videoUrl: formattedUrl,
      category: newCategory,
      duration: newDuration || '0:30',
      intensity: newIntensity
    };

    const newList = [newVid, ...videos];
    saveVideosList(newList);
    
    // Clear form
    setNewTitle('');
    setNewDesc('');
    setNewUrl('');
    setNewCategory('forehand');
    setNewDuration('0:30');
    setNewIntensity('בינוני');
    setShowAddForm(false);
  };

  const handleDeleteVideo = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('האם אתה בטוח שברצונך למחוק את סרטון האימון הזה?')) {
      const newList = videos.filter(v => v.id !== id);
      saveVideosList(newList);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 340; // Card width + gap
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'forehand': return 'פורהנד 🎾';
      case 'backhand': return 'בקהנד 🎾';
      case 'serve': return 'סרב (הגשות) ⚡';
      case 'footwork': return 'עבודת רגליים 🏃‍♂️';
      case 'drill': return 'תרגילים ומצבים 🎯';
      default: return 'אימון';
    }
  };

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'קל': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'בינוני': return 'bg-[#00A9FF]/10 text-[#00A9FF] border-[#00A9FF]/20';
      case 'גבוה': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <section id="training-videos-section" className="py-24 bg-gradient-to-b from-[#0a0a0a] to-black text-white relative overflow-hidden border-t border-gray-900" dir="rtl">
      {/* Background visual accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#9EFF00]/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#00A9FF]/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div className="text-right">
            <span className="text-[#9EFF00] font-mono text-sm tracking-widest uppercase mb-2 block font-bold">★ וידאו וביצועים ★</span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white">אימוני וידאו והדרכות</h2>
            <p className="max-w-xl mt-3 text-base text-gray-400">
              צפה בסרטוני ההדרכה, הדגמות הטכניקה והמהלכים של אריק ישירות מהמגרש כדי להשתפר גם מהבית.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-5 py-2.5 bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] text-black font-extrabold rounded-full hover:scale-105 transition-all text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(158,255,0,0.3)]"
              >
                <span>{showAddForm ? 'ביטול הוספה' : 'הוסף סרטון חדש ➕'}</span>
              </button>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => scroll('right')}
                className="w-10 h-10 rounded-full border border-gray-800 bg-gray-950/80 text-white hover:bg-[#9EFF00] hover:text-black hover:border-[#9EFF00] transition-all flex items-center justify-center shadow-lg"
                aria-label="הבא"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <button
                onClick={() => scroll('left')}
                className="w-10 h-10 rounded-full border border-gray-800 bg-gray-950/80 text-white hover:bg-[#9EFF00] hover:text-black hover:border-[#9EFF00] transition-all flex items-center justify-center shadow-lg"
                aria-label="קודם"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Admin Form to Add Video */}
        {isAdmin && showAddForm && (
          <form onSubmit={handleAddVideo} className="mb-12 p-6 sm:p-8 bg-gray-900/40 border border-[#9EFF00]/20 rounded-3xl space-y-6 max-w-3xl mx-auto animate-fade-in text-right">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="text-[#9EFF00]">🎥</span> הוספת סרטון אימון חדש (מצב מנהל)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400">כותרת הסרטון:</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="לדוגמה: שיפור פורהנד מהיר"
                  className="w-full bg-black border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#9EFF00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400">כתובת הוידאו (MP4 / Cloudinary / Mixkit URL):</label>
                <input
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/.../video.mp4"
                  className="w-full bg-black border border-gray-800 rounded-xl px-4 py-3 text-white text-left focus:outline-none focus:ring-2 focus:ring-[#9EFF00]"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400">קטגוריה:</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full bg-black border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#9EFF00]"
                >
                  <option value="forehand">פורהנד</option>
                  <option value="backhand">בקהנד</option>
                  <option value="serve">סרב (הגשות)</option>
                  <option value="footwork">עבודת רגליים</option>
                  <option value="drill">תרגילים ומצבים</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400">אורך סרטון (לדוגמה 0:30):</label>
                <input
                  type="text"
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  placeholder="0:30"
                  className="w-full bg-black border border-gray-800 rounded-xl px-4 py-3 text-white text-center focus:outline-none focus:ring-2 focus:ring-[#9EFF00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-400">רמת עצימות / קושי:</label>
                <select
                  value={newIntensity}
                  onChange={(e) => setNewIntensity(e.target.value as any)}
                  className="w-full bg-black border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#9EFF00]"
                >
                  <option value="קל">קל</option>
                  <option value="בינוני">בינוני</option>
                  <option value="גבוה">גבוה</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-400">תיאור קצר (יוצג בכרטיסיה):</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="הסבר קצר על מה שרואים בסרטון והדגשים הביומכניים של החבטה..."
                rows={2}
                className="w-full bg-black border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#9EFF00]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#9EFF00] text-black font-black rounded-xl hover:bg-opacity-90 transition-all text-base"
            >
              שמור והוסף לגלריה 💾
            </button>
          </form>
        )}

        {/* Video Horizontal Slider Container */}
        <div 
          ref={scrollRef}
          className="flex overflow-x-auto gap-6 pb-6 scrollbar-none snap-x snap-mandatory px-4 -mx-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {videos.length === 0 ? (
            <div className="w-full text-center py-12 text-gray-500">
               אין סרטוני וידאו כרגע.
            </div>
          ) : (
            videos.map((vid) => (
              <VideoCard
                key={vid.id}
                vid={vid}
                isAdmin={isAdmin}
                onSelect={setActiveVideo}
                onDelete={handleDeleteVideo}
                getCategoryLabel={getCategoryLabel}
                getIntensityColor={getIntensityColor}
              />
            ))
          )}
        </div>

      </div>

      {/* Video Play Modal Overlay */}
      {activeVideo && (
        <div className="fixed inset-0 bg-black/98 z-[9999] flex items-center justify-center backdrop-blur-2xl animate-fade-in text-right" dir="rtl">
          {/* Close Background Click */}
          <div className="absolute inset-0 cursor-pointer" onClick={() => setActiveVideo(null)}></div>

          {/* Premium Immersive Vertical 9:16 Video Player Container */}
          <div 
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ 
              transform: dragY > 0 ? `translateY(${dragY}px)` : 'none',
              transition: dragY === 0 ? 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)' : 'none'
            }}
            className="bg-black w-full h-full sm:w-[410px] sm:h-[90vh] sm:max-h-[800px] sm:rounded-3xl sm:border sm:border-gray-800/80 overflow-hidden relative z-10 shadow-[0_0_65px_rgba(158,255,0,0.25)] flex flex-col justify-between animate-scale-up select-none"
          >
            
            {/* Small Translucent Close Button - Top Right Corner */}
            <button
              onClick={() => setActiveVideo(null)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-black/60 border border-white/10 hover:bg-[#9EFF00] hover:text-black text-white flex items-center justify-center transition-all hover:scale-110 z-40 backdrop-blur-md cursor-pointer"
              title="סגור"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Video viewport taking up full card space with Tap-to-Play/Pause */}
            <div 
              onClick={handleTogglePlay}
              className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden cursor-pointer"
            >
              <video 
                ref={modalVideoRef}
                src={activeVideo.videoUrl} 
                autoPlay 
                loop
                playsInline
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />

              {/* Central Semi-Transparent Pause Indicator */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none animate-fade-in z-30">
                  <div className="w-16 h-16 rounded-full bg-black/60 border border-white/20 text-[#9EFF00] flex items-center justify-center shadow-2xl backdrop-blur-sm scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                </div>
              )}

              {/* Bottom Expandable Details Overlay with Dark Gradient starting at 70% height with 0.6 max opacity */}
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-0 left-0 right-0 p-6 pt-32 z-20 pointer-events-none"
                style={{
                  background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0) 100%)'
                }}
              >
                <div className="pointer-events-auto space-y-3">
                  
                  {/* Badges (Category & Intensity) */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold text-[#9EFF00] bg-black/60 px-2.5 py-1 rounded-full border border-[#9EFF00]/20 uppercase tracking-wider">
                      {getCategoryLabel(activeVideo.category)}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${getIntensityColor(activeVideo.intensity)} bg-black/60`}>
                      עצימות: {activeVideo.intensity}
                    </span>
                  </div>

                  {/* Title (Solid White) */}
                  <h3 
                    className="text-base sm:text-lg font-black text-white leading-tight"
                    style={{ textShadow: '0 2px 4px rgba(0,0,0,0.9), 0 1px 2px rgba(0,0,0,0.7)' }}
                  >
                    {activeVideo.title}
                  </h3>

                  {/* Interactive Expandable Description */}
                  <div 
                    onClick={() => setIsDescExpanded(!isDescExpanded)}
                    className="flex items-start gap-4 cursor-pointer group hover:bg-white/5 p-2 -m-2 rounded-xl transition-all select-none"
                  >
                    <div className="flex-1">
                      <p 
                        className={`text-xs text-gray-300 leading-relaxed transition-all duration-300 ${isDescExpanded ? 'line-clamp-none max-h-[140px] overflow-y-auto pr-1' : 'line-clamp-2'}`}
                        style={{ 
                          opacity: 0.75,
                          textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 1px 1px rgba(0,0,0,0.7)'
                        }}
                      >
                        {activeVideo.description}
                      </p>
                    </div>

                    {/* Up/Down Arrow on the Left */}
                    <div className="shrink-0 text-[#9EFF00] group-hover:scale-110 transition-transform pt-0.5">
                      {isDescExpanded ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
                        </svg>
                      )}
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </div>
        </div>
      )}
    </section>
  );
};

export default VideoSlider;
