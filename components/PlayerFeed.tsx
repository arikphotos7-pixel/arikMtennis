import React, { useState, useRef } from 'react';
import {
  Video,
  Image as ImageIcon,
  MessageSquare,
  Heart,
  Share2,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
  Upload,
  Sparkles,
  Send,
  CheckCircle2,
  X,
  Play
} from 'lucide-react';

export interface PostComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface PlayerPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  type: 'video' | 'photo' | 'status';
  mediaUrl?: string;
  caption: string;
  tag: string;
  platform?: 'Reels' | 'TikTok' | 'Instagram' | 'CourtFeed';
  likesCount: number;
  isLiked?: boolean;
  comments: PostComment[];
  createdAt: string;
}

const DEFAULT_POSTS: PlayerPost[] = [];

interface PlayerFeedProps {
  playerProfile?: {
    fullName: string;
    profileImage: string;
  };
}

export const PlayerFeed: React.FC<PlayerFeedProps> = ({ playerProfile }) => {
  const authorName = playerProfile?.fullName || 'אריק מנדלבאום';
  const authorAvatar = playerProfile?.profileImage || 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=600&q=80';

  const [posts, setPosts] = useState<PlayerPost[]>(() => {
    try {
      const saved = localStorage.getItem('arik_player_feed_posts');
      if (saved) {
        const parsed: PlayerPost[] = JSON.parse(saved);
        // Filter out old dummy posts if present from previous sessions
        return parsed.filter((p) => !['post-1', 'post-2', 'post-3', 'post-4', 'post-5'].includes(p.id));
      }
      return DEFAULT_POSTS;
    } catch {
      return DEFAULT_POSTS;
    }
  });

  const [selectedPost, setSelectedPost] = useState<PlayerPost | null>(null);

  // Modal State
  const [isNewPostModalOpen, setIsNewPostModalOpen] = useState(false);
  const [postType, setPostType] = useState<'video' | 'photo' | 'status'>('photo');
  const [caption, setCaption] = useState('');
  const [tag, setTag] = useState('אימון');
  const [mediaUrl, setMediaUrl] = useState('');

  // Comment Thread State
  const [newCommentText, setNewCommentText] = useState('');
  const [isModalVideoMuted, setIsModalVideoMuted] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const savePosts = (updated: PlayerPost[]) => {
    setPosts(updated);
    try {
      localStorage.setItem('arik_player_feed_posts', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save feed posts', e);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setMediaUrl(url);
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !mediaUrl) return;

    const newPost: PlayerPost = {
      id: `post-${Date.now()}`,
      authorName,
      authorAvatar,
      type: postType,
      mediaUrl: mediaUrl || (postType === 'photo' ? 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=800&q=80' : undefined),
      caption: caption.trim(),
      tag,
      platform: postType === 'video' ? 'Reels' : 'CourtFeed',
      likesCount: 1,
      isLiked: true,
      comments: [],
      createdAt: 'עכשיו',
    };

    const updated = [newPost, ...posts];
    savePosts(updated);

    // Reset Form
    setCaption('');
    setMediaUrl('');
    setIsNewPostModalOpen(false);
  };

  const handleToggleLike = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return {
          ...p,
          isLiked,
          likesCount: isLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
        };
      }
      return p;
    });
    savePosts(updated);

    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost((prev) =>
        prev
          ? {
              ...prev,
              isLiked: !prev.isLiked,
              likesCount: !prev.isLiked ? prev.likesCount + 1 : Math.max(0, prev.likesCount - 1),
            }
          : null
      );
    }
  };

  const handleDeletePost = (postId: string) => {
    const updated = posts.filter((p) => p.id !== postId);
    savePosts(updated);
    if (selectedPost?.id === postId) {
      setSelectedPost(null);
    }
  };

  const handleAddComment = (postId: string) => {
    if (!newCommentText.trim()) return;

    const newComment: PostComment = {
      id: `c-${Date.now()}`,
      authorName,
      authorAvatar,
      text: newCommentText.trim(),
      createdAt: 'עכשיו',
    };

    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, newComment],
        };
      }
      return p;
    });

    savePosts(updated);

    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost((prev) =>
        prev
          ? {
              ...prev,
              comments: [...prev.comments, newComment],
            }
          : null
      );
    }

    setNewCommentText('');
  };

  return (
    <div className="space-y-4 dir-rtl">
      
      {/* SIMPLE HEADER BAR */}
      <div className="flex items-center justify-between py-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-[#CCFF00] font-black text-sm">📸</span>
          <h3 className="text-sm sm:text-base font-black text-white">
            הפוסטים שלי ({posts.length})
          </h3>
        </div>

        <button
          onClick={() => setIsNewPostModalOpen(true)}
          className="px-3.5 py-1.5 bg-[#CCFF00] hover:bg-lime-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer shadow-[0_0_12px_rgba(204,255,0,0.35)]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>העלה פוסט חדש</span>
        </button>
      </div>

      {/* CLEAN UNIFORM SQUARE GRID (INSTAGRAM / FEED TILES) */}
      {posts.length === 0 ? (
        <div className="py-12 px-4 text-center bg-white/[0.02] border border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2.5">
          <span className="text-3xl">📷</span>
          <p className="text-sm font-bold text-gray-200">עדיין אין פוסטים בפיד</p>
          <p className="text-xs text-[#8892a4] max-w-sm">לחץ על "העלה פוסט חדש" כדי לשתף תמונות, סרטונים וחוויות מאימוני הטניס שלך!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
          {posts.map((post) => (
            <div
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-white/15 hover:border-[#CCFF00] transition-all duration-300 cursor-pointer shadow-md hover:shadow-[0_8px_25px_rgba(204,255,0,0.25)]"
            >
              {/* Tile Thumbnail */}
              {post.type === 'video' && post.mediaUrl ? (
                <div className="relative w-full h-full bg-black">
                  <video
                    src={post.mediaUrl}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-md p-1.5 rounded-full text-[#CCFF00] shadow-md border border-white/10">
                    <Play className="w-3.5 h-3.5 fill-[#CCFF00]" />
                  </div>
                </div>
              ) : post.type === 'photo' && post.mediaUrl ? (
                <img
                  src={post.mediaUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full p-3.5 bg-gradient-to-br from-slate-900 to-black flex flex-col justify-between text-right">
                  <span className="text-xl">📝</span>
                  <p className="text-xs text-white line-clamp-3 font-medium leading-snug">{post.caption}</p>
                  <span className="text-[10px] text-[#CCFF00] font-bold">#{post.tag}</span>
                </div>
              )}

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/65 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3 text-white">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="bg-[#CCFF00] text-slate-950 px-2 py-0.5 rounded-full font-black">
                    #{post.tag}
                  </span>
                  <span className="text-gray-300">{post.createdAt}</span>
                </div>

                <p className="text-xs font-bold line-clamp-2 text-right dir-rtl leading-snug">
                  {post.caption}
                </p>

                <div className="flex items-center justify-center gap-4 text-xs font-black">
                  <div className="flex items-center gap-1 text-rose-400">
                    <Heart className="w-3.5 h-3.5 fill-rose-400" />
                    <span>{post.likesCount}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#CCFF00]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{post.comments.length}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL POST LIGHTBOX MODAL */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl animate-fade-in dir-rtl">
          <div className="relative w-full max-w-3xl bg-slate-900 border border-[#CCFF00]/40 rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.95)] text-white flex flex-col md:flex-row max-h-[90vh]">
            
            {/* Close Modal Button */}
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-3 left-3 z-30 p-2 bg-black/70 hover:bg-black text-white rounded-full border border-white/20 transition-transform hover:scale-110 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Media Column */}
            <div className="w-full md:w-3/5 bg-black flex items-center justify-center relative min-h-[280px] md:min-h-[420px]">
              {selectedPost.type === 'video' && selectedPost.mediaUrl ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <video
                    src={selectedPost.mediaUrl}
                    autoPlay
                    loop
                    muted={isModalVideoMuted}
                    playsInline
                    className="max-h-[75vh] w-full object-contain"
                  />
                  <button
                    onClick={() => setIsModalVideoMuted(!isModalVideoMuted)}
                    className="absolute bottom-3 left-3 p-2 rounded-full bg-black/70 text-[#CCFF00] border border-white/20 cursor-pointer"
                  >
                    {isModalVideoMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-[#CCFF00]" />}
                  </button>
                </div>
              ) : selectedPost.type === 'photo' && selectedPost.mediaUrl ? (
                <img
                  src={selectedPost.mediaUrl}
                  alt={selectedPost.caption}
                  className="max-h-[75vh] w-full object-contain"
                />
              ) : (
                <div className="p-8 text-center space-y-3">
                  <span className="text-5xl">📝</span>
                  <p className="text-sm text-gray-300 font-medium leading-relaxed">{selectedPost.caption}</p>
                </div>
              )}
            </div>

            {/* Details & Comments Column */}
            <div className="w-full md:w-2/5 p-5 flex flex-col justify-between border-t md:border-t-0 md:border-r border-white/10 bg-slate-900/90 overflow-y-auto">
              <div>
                {/* Author Info */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={selectedPost.authorAvatar}
                      alt={selectedPost.authorName}
                      className="w-9 h-9 rounded-full object-cover border border-[#CCFF00]"
                    />
                    <div>
                      <h4 className="text-xs font-black text-white flex items-center gap-1">
                        <span>{selectedPost.authorName}</span>
                        <CheckCircle2 className="w-3 h-3 text-[#CCFF00]" />
                      </h4>
                      <p className="text-[10px] text-[#8892a4]">{selectedPost.createdAt}</p>
                    </div>
                  </div>

                  <span className="text-[10px] font-black text-slate-950 bg-[#CCFF00] px-2.5 py-0.5 rounded-full">
                    #{selectedPost.tag}
                  </span>
                </div>

                {/* Caption */}
                {selectedPost.caption && (
                  <p className="text-xs text-gray-200 my-3 font-medium leading-relaxed">
                    {selectedPost.caption}
                  </p>
                )}

                {/* Comments List */}
                <div className="mt-3 space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  <h5 className="text-[11px] font-black text-[#CCFF00]">
                    תגובות ({selectedPost.comments.length})
                  </h5>
                  {selectedPost.comments.length === 0 ? (
                    <p className="text-[11px] text-gray-500">עדיין אין תגובות. היה הראשון להגיב!</p>
                  ) : (
                    selectedPost.comments.map((c) => (
                      <div key={c.id} className="bg-white/5 p-2 rounded-xl text-xs space-y-1 border border-white/5">
                        <div className="flex items-center justify-between text-[10px] text-gray-400">
                          <span className="font-bold text-white">{c.authorName}</span>
                          <span>{c.createdAt}</span>
                        </div>
                        <p className="text-gray-300 text-[11px]">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="pt-3 mt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleToggleLike(selectedPost.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      selectedPost.isLiked
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-white/5 hover:bg-white/15 text-gray-300'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${selectedPost.isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span>{selectedPost.likesCount} לייקים</span>
                  </button>

                  <button
                    onClick={() => handleDeletePost(selectedPost.id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer"
                    title="מחק פוסט"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Add Comment Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="הוסף תגובה..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment(selectedPost.id)}
                    className="flex-1 bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  />
                  <button
                    onClick={() => handleAddComment(selectedPost.id)}
                    className="px-3 py-2 bg-[#CCFF00] text-slate-950 font-black rounded-xl text-xs cursor-pointer flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>שלח</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* CREATE POST MODAL */}
      {isNewPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in dir-rtl">
          <div className="relative w-full max-w-lg bg-slate-900/95 border border-[#CCFF00]/40 rounded-3xl p-6 shadow-[0_0_60px_rgba(0,0,0,0.9)] text-white space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-[#CCFF00]/20 text-[#CCFF00]">
                  <Sparkles className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-black text-white">פרסום פוסט חדש בפיד</h3>
              </div>
              <button
                onClick={() => setIsNewPostModalOpen(false)}
                className="p-1 text-gray-400 hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="grid grid-cols-3 gap-2 bg-black/60 p-1.5 rounded-2xl border border-white/10">
                {[
                  { key: 'photo', label: '📸 תמונה', icon: ImageIcon },
                  { key: 'video', label: '🎬 סרטון וידאו', icon: Video },
                  { key: 'status', label: '📝 עדכון טקסט', icon: MessageSquare },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setPostType(item.key as any)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      postType === item.key
                        ? 'bg-[#CCFF00] text-slate-950 font-black shadow-md'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">
                  תיאור הפוסט / חוויות מהמגרש
                </label>
                <textarea
                  rows={3}
                  placeholder="למשל: אימון בוקר מטורף! שיפרנו את מהירות הסרב ב-15% 🎾⚡"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full bg-black/60 border border-white/20 rounded-2xl p-3 text-xs sm:text-sm text-white focus:border-[#CCFF00] focus:outline-none resize-none"
                  required={postType === 'status'}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">
                  תגית הפוסט (#Tag)
                </label>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                >
                  <option value="אימון">🎾 אימון מגרש</option>
                  <option value="טכניקה">💥 טכניקה ופורהנד</option>
                  <option value="סרבים">⚡ סרבים ועוצמה</option>
                  <option value="ניצחון">🏆 ניצחון במשחק</option>
                  <option value="ציוד">🎒 ציוד ומחבט</option>
                  <option value="טורניר">🏅 עדכון טורניר</option>
                </select>
              </div>

              {postType !== 'status' && (
                <div className="space-y-2.5 bg-black/40 p-3.5 rounded-2xl border border-white/10">
                  <label className="block text-xs font-bold text-[#CCFF00]">
                    {postType === 'video' ? 'בחר/העלה סרטון וידאו (Reels)' : 'בחר/העלה תמונה מהגלריה'}
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-[#CCFF00]" />
                      <span>בחר קובץ מהמכשיר</span>
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept={postType === 'video' ? 'video/*' : 'image/*'}
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="text-center text-[10px] text-gray-400 font-bold">או הדבק כתובת URL ישירה</div>

                  <input
                    type="url"
                    placeholder="https://..."
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#CCFF00] hover:bg-lime-400 text-slate-950 font-black rounded-2xl transition-all text-xs sm:text-sm cursor-pointer shadow-lg"
                >
                  פרסם פוסט בפיד
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewPostModalOpen(false)}
                  className="py-3 px-5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl text-xs sm:text-sm"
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
