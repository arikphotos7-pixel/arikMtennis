import React, { useState, useRef } from 'react';
import { Video, Plus, Trash2, Volume2, VolumeX, Share2, Play, Upload, Sparkles, Music } from 'lucide-react';

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-3 h-3' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

export interface ShotVideo {
  id: string;
  title: string;
  category: 'פורהנד' | 'סרב' | 'בקהנד' | 'וולי' | 'היילייטס';
  videoUrl: string;
  platform: 'Reels' | 'TikTok' | 'Shorts';
  dateAdded: string;
}

const DEFAULT_SHOT_VIDEOS: ShotVideo[] = [
  {
    id: '1',
    title: 'ווינר פורהנד אלכסוני באימון',
    category: 'פורהנד',
    videoUrl: 'https://res.cloudinary.com/dgajzjnvr/video/upload/v1785146479/Ready_to_level_up_%D7%90%D7%99%D7%9E%D7%95%D7%A0%D7%99_%D7%98%D7%A0%D7%99%D7%A1_%D7%90%D7%99%D7%A9%D7%99%D7%99%D7%9D_%D7%A2%D7%9D_%D7%A6%D7%99%D7%9C%D7%95%D7%9D_%D7%95%D7%99%D7%93%D7%90%D7%95_%D7%9E%D7%A7%D7%A6%D7%95%D7%A2%D7%99.%D7%9B%D7%9C_%D7%90%D7%99%D7%9E%D7%95%D7%9F_%D7%94%D7%95%D7%A4%D7%9A_%D7%9C%D7%A1%D7%A8%D7%98%D7%95%D7%9F.%D7%9B%D7%9C_%D7%90%D7%99%D7%9E%D7%95%D7%9F_%D7%9E%D7%A7%D7%93_n8hlg7.mp4',
    platform: 'Reels',
    dateAdded: '2026',
  },
];

export const SocialShotVideos: React.FC = () => {
  const [videos, setVideos] = useState<ShotVideo[]>(() => {
    try {
      const saved = localStorage.getItem('arik_player_social_videos');
      return saved ? JSON.parse(saved) : DEFAULT_SHOT_VIDEOS;
    } catch {
      return DEFAULT_SHOT_VIDEOS;
    }
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ShotVideo['category']>('פורהנד');
  const [newPlatform, setNewPlatform] = useState<ShotVideo['platform']>('Reels');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [mutedVideos, setMutedVideos] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveVideos = (updated: ShotVideo[]) => {
    setVideos(updated);
    try {
      localStorage.setItem('arik_player_social_videos', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save videos to localStorage', e);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setNewVideoUrl(url);
    }
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideoUrl) return;

    const newVideo: ShotVideo = {
      id: Date.now().toString(),
      title: newTitle.trim() || `חבטת ${newCategory} לסושיאל`,
      category: newCategory,
      platform: newPlatform,
      videoUrl: newVideoUrl,
      dateAdded: new Date().toLocaleDateString('he-IL'),
    };

    const updated = [newVideo, ...videos];
    saveVideos(updated);

    // Reset form
    setNewTitle('');
    setNewVideoUrl('');
    setIsAddModalOpen(false);
  };

  const handleDeleteVideo = (id: string) => {
    const updated = videos.filter((v) => v.id !== id);
    saveVideos(updated);
  };

  const toggleMute = (id: string) => {
    setMutedVideos((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleShare = (video: ShotVideo) => {
    if (navigator.share) {
      navigator
        .share({
          title: `סרטון חבטה - ${video.title}`,
          text: `תראו את החבטה שלי: ${video.title} (#${video.category})`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('הקישור הועתק ללוח! מוכן לשיתוף בסושיאל 🚀');
    }
  };

  return (
    <div className="relative bg-white/[0.04] backdrop-blur-2xl border border-white/20 rounded-3xl p-5 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.8)] space-y-6 overflow-hidden">
      {/* Glossy edge highlight */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#CCFF00]/60 to-transparent pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#CCFF00]/20 text-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.3)]">
              <Video className="w-5 h-5" />
            </span>
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <span>סרטוני חבטות ומהלכים לסושיאל</span>
              <span className="text-xs font-bold text-slate-950 bg-[#CCFF00] px-2.5 py-0.5 rounded-full shadow-sm">
                Reels & TikTok
              </span>
            </h3>
          </div>
          <p className="text-xs text-[#8892a4] mt-1">
            העלו סרטונים מהמגרש, הציגו את הטכניקה שלכם ושתפו ברשתות החברתיות 📱
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-5 py-2.5 bg-[#CCFF00] hover:bg-lime-400 text-slate-950 font-black rounded-2xl transition-all duration-300 shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:scale-105 flex items-center justify-center gap-2 cursor-pointer text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>העלה סרטון חבטה חדש</span>
        </button>
      </div>

      {/* Video Grid Showcase */}
      {videos.length === 0 ? (
        <div className="text-center py-10 bg-black/40 rounded-2xl border border-white/10 p-6 space-y-3">
          <span className="text-4xl block">🎬</span>
          <h4 className="text-base font-bold text-white">עדיין לא הועלו סרטוני חבטות</h4>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            זה הזמן להעלות סרטון פורהנד, סרב עוצמתי או מהלך יפה ולהציג אותו בכרטיס השחקן האישי שלך!
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-[#CCFF00] text-slate-950 text-xs font-bold rounded-xl"
          >
            <Upload className="w-4 h-4" />
            <span>העלה סרטון ראשון</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((video) => {
            const isMuted = mutedVideos[video.id] ?? true;
            return (
              <div
                key={video.id}
                className="group relative bg-black/80 rounded-2xl border border-white/20 overflow-hidden shadow-xl flex flex-col justify-between hover:border-[#CCFF00]/60 transition-all duration-300"
              >
                {/* Top Badge */}
                <div className="p-2.5 bg-gradient-to-b from-black/90 to-transparent absolute top-0 inset-x-0 z-20 flex items-center justify-between">
                  <span className="text-[10px] font-black text-[#CCFF00] bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full border border-[#CCFF00]/40 flex items-center gap-1">
                    <span>🎾</span>
                    <span>{video.category}</span>
                  </span>

                  <span className="text-[10px] font-extrabold text-white bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full flex items-center gap-1">
                    {video.platform === 'Reels' && <InstagramIcon className="w-3 h-3 text-pink-400" />}
                    {video.platform === 'TikTok' && <Music className="w-3 h-3 text-cyan-400" />}
                    <span>{video.platform}</span>
                  </span>
                </div>

                {/* Vertical 9:16 Video Player Container */}
                <div className="relative w-full aspect-[9/16] max-h-[380px] bg-slate-950 overflow-hidden flex items-center justify-center">
                  <video
                    src={video.videoUrl}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className="w-full h-full object-cover"
                  />

                  {/* Sound Toggle Overlay */}
                  <button
                    onClick={() => toggleMute(video.id)}
                    className="absolute bottom-3 left-3 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-[#CCFF00] border border-white/20 backdrop-blur-md transition-transform hover:scale-110 cursor-pointer"
                    title={isMuted ? 'הפעל סאונד' : 'השתק'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-[#CCFF00] animate-pulse" />}
                  </button>

                  {/* Share Overlay Button */}
                  <button
                    onClick={() => handleShare(video)}
                    className="absolute bottom-3 right-3 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 backdrop-blur-md transition-transform hover:scale-110 cursor-pointer"
                    title="שתף בסושיאל"
                  >
                    <Share2 className="w-4 h-4 text-[#CCFF00]" />
                  </button>
                </div>

                {/* Video Info Footer */}
                <div className="p-3 bg-slate-900/90 border-t border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1 dir-rtl">
                    <h4 className="text-xs font-black text-white truncate">{video.title}</h4>
                    <p className="text-[10px] text-gray-400">הועלה ב-{video.dateAdded}</p>
                  </div>

                  <button
                    onClick={() => handleDeleteVideo(video.id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
                    title="מחק סרטון"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Video Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in dir-rtl">
          <div className="relative w-full max-w-md bg-slate-900/95 border border-[#CCFF00]/40 rounded-3xl p-6 shadow-[0_0_60px_rgba(0,0,0,0.9)] text-white space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-[#CCFF00]/20 text-[#CCFF00]">
                  <Upload className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-black text-white">העלאת סרטון חבטה חדש</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddVideo} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">
                  כותרת / תיאור החבטה
                </label>
                <input
                  type="text"
                  placeholder="למשל: סרב אס 180 קמ״ש במגרש מרכזי"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#CCFF00] focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    קטגוריית החבטה
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  >
                    <option value="פורהנד">🎾 פורהנד</option>
                    <option value="סרב">⚡ סרב</option>
                    <option value="בקהנד">💥 בקהנד</option>
                    <option value="וולי">🔥 וולי</option>
                    <option value="היילייטס">📱 היילייטס לסושיאל</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    פלטפורמת סושיאל
                  </label>
                  <select
                    value={newPlatform}
                    onChange={(e) => setNewPlatform(e.target.value as any)}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  >
                    <option value="Reels">Instagram Reels</option>
                    <option value="TikTok">TikTok</option>
                    <option value="Shorts">YouTube Shorts</option>
                  </select>
                </div>
              </div>

              {/* Upload File or URL */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-300">
                  קובץ וידאו מהמכשיר או קישור
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold text-[#CCFF00] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>בחר קובץ וידאו (MP4/MOV)</span>
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                <div className="text-center text-[10px] text-gray-400 font-bold">או הדבק כתובת URL סרטון</div>

                <input
                  type="url"
                  placeholder="https://..."
                  value={newVideoUrl}
                  onChange={(e) => setNewVideoUrl(e.target.value)}
                  className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                />
              </div>

              {newVideoUrl && (
                <div className="p-2 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-[11px] text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>וידאו נטען בהצלחה! מוכן לשמירה</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <button
                  type="submit"
                  disabled={!newVideoUrl}
                  className="flex-1 py-3 bg-[#CCFF00] hover:bg-lime-400 disabled:opacity-50 text-slate-950 font-black rounded-xl transition-all text-xs cursor-pointer"
                >
                  שמור סרטון בכרטיס השחקן
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="py-3 px-4 bg-white/10 text-white font-bold rounded-xl text-xs"
                >
                  ביטול
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
