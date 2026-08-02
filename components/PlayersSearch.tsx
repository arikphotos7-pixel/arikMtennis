import React, { useState, useEffect } from 'react';
import { Search, UserPlus, UserCheck, MessageCircle, Calendar, MapPin, Trophy, Shield, Filter, Sparkles, CheckCircle, Send, X, ExternalLink, Phone } from 'lucide-react';

export interface PlayerProfileItem {
  id: string;
  name: string;
  avatar: string;
  level: string; // e.g. "NTRP 4.0"
  role: 'מתאמן' | 'שחקן מתקדם' | 'מאמן';
  city: string;
  surface: string;
  racket: string;
  playStyle: string;
  bio: string;
  phone: string;
  isAvailableForMatch: boolean;
  points?: number;
}

const DEFAULT_COMMUNITY_PLAYERS: PlayerProfileItem[] = [];
const DUMMY_USER_IDS = ['p-1', 'p-2', 'p-3', 'p-4', 'p-5', 'p-6'];

export const PlayersSearch: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedPlayerProfile, setSelectedPlayerProfile] = useState<PlayerProfileItem | null>(null);

  // Community Players stored in localStorage
  const [playersList, setPlayersList] = useState<PlayerProfileItem[]>(() => {
    try {
      const saved = localStorage.getItem('arik_community_players');
      let community: PlayerProfileItem[] = saved ? JSON.parse(saved) : [];
      
      // Filter out all dummy mock users
      community = community.filter(p => !DUMMY_USER_IDS.includes(p.id) && !p.id.startsWith('p-'));
      
      // Auto-include current user profile if exists and not already in list
      const savedUserProfile = localStorage.getItem('arik_tennis_user_profile');
      if (savedUserProfile) {
        const u = JSON.parse(savedUserProfile);
        if (u.fullName && !community.some(p => p.id === 'user-profile-me')) {
          const userCard: PlayerProfileItem = {
            id: 'user-profile-me',
            name: u.fullName,
            avatar: u.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
            level: u.ntrpRating ? `NTRP ${u.ntrpRating}` : 'NTRP 4.0',
            role: 'מתאמן',
            city: u.preferredCourts || 'יבנה',
            surface: 'משטח קשה',
            racket: u.racketModel || 'Babolat Pure Drive',
            playStyle: u.playingStyle || 'התקפי קו בסיס',
            bio: u.bio || 'מתאמן במועדון הטניס של אריק מנדלבאום.',
            phone: u.phone || '0549827437',
            isAvailableForMatch: true,
          };
          community = [userCard, ...community];
        }
      }

      // Persist cleaned real user list
      localStorage.setItem('arik_community_players', JSON.stringify(community));
      return community;
    } catch {
      return [];
    }
  });

  // Modal for adding a new player
  const [isAddPlayerModalOpen, setIsAddPlayerModalOpen] = useState(false);
  const [newPlayer, setNewPlayer] = useState({
    name: '',
    role: 'מתאמן' as 'מתאמן' | 'שחקן מתקדם' | 'מאמן',
    level: 'NTRP 3.5',
    city: 'יבנה',
    surface: 'משטח קשה',
    racket: '',
    playStyle: '',
    bio: '',
    phone: '',
    avatar: '',
  });

  // Followed IDs persisted in localStorage
  const [followedIds, setFollowedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('arik_followed_players');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Chat modal state
  const [chatPlayer, setChatPlayer] = useState<PlayerProfileItem | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{ [key: string]: { sender: string; text: string; time: string }[] }>(() => {
    try {
      const saved = localStorage.getItem('arik_player_chats');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Schedule match modal
  const [schedulePlayer, setSchedulePlayer] = useState<PlayerProfileItem | null>(null);
  const [matchDate, setMatchDate] = useState('');
  const [matchTime, setMatchTime] = useState('18:00');
  const [matchCourt, setMatchCourt] = useState('מרכז הטניס יבנה');
  const [scheduleSuccess, setScheduleSuccess] = useState(false);

  useEffect(() => {
    localStorage.setItem('arik_followed_players', JSON.stringify(followedIds));
  }, [followedIds]);

  useEffect(() => {
    localStorage.setItem('arik_player_chats', JSON.stringify(chatHistory));
  }, [chatHistory]);

  const toggleFollow = (id: string) => {
    setFollowedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPlayer || !chatMessage.trim()) return;

    const timeStr = new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
    const userText = chatMessage.trim();

    const newMessage = {
      sender: 'me',
      text: userText,
      time: timeStr,
    };

    setChatHistory((prev) => {
      const current = prev[chatPlayer.id] || [];
      return {
        ...prev,
        [chatPlayer.id]: [...current, newMessage],
      };
    });

    setChatMessage('');

    // Save sent message to User Inbox in localStorage
    try {
      const savedInbox = localStorage.getItem('arik_user_inbox_messages');
      const msgs = savedInbox ? JSON.parse(savedInbox) : [];
      const newInboxMsg = {
        id: `msg-${Date.now()}`,
        senderName: chatPlayer.name,
        senderAvatar: chatPlayer.avatar,
        senderRole: `מתאמן בקהילה (${chatPlayer.level})`,
        senderPhone: chatPlayer.phone,
        title: `הודעה שנשלחה ל-${chatPlayer.name}`,
        content: `שלחת: "${userText}"`,
        timestamp: `היום, ${timeStr}`,
        isRead: true,
        type: 'player_chat',
      };
      localStorage.setItem('arik_user_inbox_messages', JSON.stringify([newInboxMsg, ...msgs]));
      window.dispatchEvent(new Event('arik_inbox_updated'));
    } catch (err) {
      console.error('Failed to sync inbox', err);
    }

    // Simulated response after 1.2s
    setTimeout(() => {
      const replyText = `היי! קיבלתי את ההודעה שלך: "${userText}". אשמח לתאם אימון / משחק במגרש! 🎾`;
      const replyTime = new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

      setChatHistory((prev) => {
        const current = prev[chatPlayer.id] || [];
        return {
          ...prev,
          [chatPlayer.id]: [
            ...current,
            {
              sender: chatPlayer.name,
              text: replyText,
              time: replyTime,
            },
          ],
        };
      });

      // Push reply to User Inbox as Unread
      try {
        const savedInbox = localStorage.getItem('arik_user_inbox_messages');
        const msgs = savedInbox ? JSON.parse(savedInbox) : [];
        const replyInboxMsg = {
          id: `msg-reply-${Date.now()}`,
          senderName: chatPlayer.name,
          senderAvatar: chatPlayer.avatar,
          senderRole: `מתאמן בקהילה (${chatPlayer.level})`,
          senderPhone: chatPlayer.phone,
          title: `תשובה מ-${chatPlayer.name} 🎾`,
          content: replyText,
          timestamp: `היום, ${replyTime}`,
          isRead: false,
          type: 'player_chat',
        };
        localStorage.setItem('arik_user_inbox_messages', JSON.stringify([replyInboxMsg, ...msgs]));
        window.dispatchEvent(new Event('arik_inbox_updated'));
      } catch (err) {
        console.error('Failed to sync reply inbox', err);
      }
    }, 1200);
  };

  const handleScheduleMatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulePlayer) return;

    // Create Scheduled Match entry
    const newMatch = {
      id: `sm-${Date.now()}`,
      opponentId: schedulePlayer.id,
      opponentName: schedulePlayer.name,
      opponentAvatar: schedulePlayer.avatar,
      opponentLevel: schedulePlayer.level,
      opponentPhone: schedulePlayer.phone,
      date: matchDate || '2026-08-01',
      time: matchTime || '18:00',
      court: matchCourt || 'מגרשי הטניס יבנה',
      status: 'scheduled',
      createdAt: new Date().toISOString(),
    };

    try {
      const savedMatches = localStorage.getItem('arik_scheduled_matches');
      const matches = savedMatches ? JSON.parse(savedMatches) : [];
      localStorage.setItem('arik_scheduled_matches', JSON.stringify([newMatch, ...matches]));
      window.dispatchEvent(new Event('arik_matches_updated'));

      // Also create an Inbox message
      const savedInbox = localStorage.getItem('arik_user_inbox_messages');
      const msgs = savedInbox ? JSON.parse(savedInbox) : [];
      const matchInboxMsg = {
        id: `msg-match-${Date.now()}`,
        senderName: schedulePlayer.name,
        senderAvatar: schedulePlayer.avatar,
        senderRole: `תיאום משחק באפליקציה (${schedulePlayer.level})`,
        senderPhone: schedulePlayer.phone,
        title: `נקבע משחק חדש מול ${schedulePlayer.name}! 🎾`,
        content: `המשחק נקבע לתאריך ${newMatch.date} בשעה ${newMatch.time} ב${newMatch.court}. בסיום המשחק, כנס לפרופיל ודווח על המנצח כדי לקבל +50 נקודות לדירוג האישי שלך!`,
        timestamp: `היום, ${new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`,
        isRead: false,
        type: 'match_request',
      };
      localStorage.setItem('arik_user_inbox_messages', JSON.stringify([matchInboxMsg, ...msgs]));
      window.dispatchEvent(new Event('arik_inbox_updated'));
    } catch (err) {
      console.error('Failed to save scheduled match', err);
    }

    setScheduleSuccess(true);
    setTimeout(() => {
      // Send message to whatsapp
      const msg = `שלום ${schedulePlayer.name}! 🎾 תיאמתי משחק/אימון דרך אפליקציית אריק מנדלבאום טניס לתאריך ${matchDate || 'הקרוב'} בשעה ${matchTime} ב${matchCourt}. בסיום המשחק נוכל לדווח באפליקציה על המנצח ולצבור נקודות!`;
      window.open(`https://wa.me/972549827437?text=${encodeURIComponent(msg)}`, '_blank');
      setScheduleSuccess(false);
      setSchedulePlayer(null);
    }, 1500);
  };

  const handleAddPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayer.name.trim()) return;

    const createdPlayer: PlayerProfileItem = {
      id: `player-${Date.now()}`,
      name: newPlayer.name.trim(),
      role: newPlayer.role,
      level: newPlayer.level,
      city: newPlayer.city.trim() || 'יבנה',
      surface: newPlayer.surface || 'משטח קשה',
      racket: newPlayer.racket.trim() || 'Babolat Pure Drive',
      playStyle: newPlayer.playStyle.trim() || 'התקפי קו בסיס',
      bio: newPlayer.bio.trim() || 'מתאמן נלהב במועדון הטניס!',
      phone: newPlayer.phone.trim() || '0549827437',
      avatar: newPlayer.avatar.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      isAvailableForMatch: true,
    };

    const updatedList = [createdPlayer, ...playersList];
    setPlayersList(updatedList);

    // Save to localStorage excluding user-profile-me duplicate
    const toSave = updatedList.filter(p => p.id !== 'user-profile-me');
    localStorage.setItem('arik_community_players', JSON.stringify(toSave));

    setIsAddPlayerModalOpen(false);
    setNewPlayer({
      name: '',
      role: 'מתאמן',
      level: 'NTRP 3.5',
      city: 'יבנה',
      surface: 'משטח קשה',
      racket: '',
      playStyle: '',
      bio: '',
      phone: '',
      avatar: '',
    });
  };

  const filteredPlayers = playersList.filter((player) => {
    const matchesSearch =
      player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      player.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      player.racket.toLowerCase().includes(searchTerm.toLowerCase()) ||
      player.playStyle.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLevel =
      selectedLevel === 'all' ||
      (selectedLevel === 'beginner' && (player.level.includes('3.0') || player.level.includes('3.5'))) ||
      (selectedLevel === 'advanced' && (player.level.includes('4.0') || player.level.includes('4.5') || player.level.includes('5.0')));

    const matchesRegion =
      selectedRegion === 'all' ||
      (selectedRegion === 'yavne' && player.city.includes('יבנה')) ||
      (selectedRegion === 'center' && (player.city.includes('ראשון') || player.city.includes('רחובות') || player.city.includes('מרכז')));

    return matchesSearch && matchesLevel && matchesRegion;
  });

  return (
    <section className="py-12 sm:py-20 bg-black min-h-screen dir-rtl text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        
        {/* HEADER SECTION */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-[#CCFF00] text-xs font-black tracking-wide">
            <Sparkles className="w-4 h-4 text-[#CCFF00]" />
            <span>קהילת המתאמנים • אריק מנדלבאום טניס</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            חיפוש מתאמנים ופרטנרים למגרש 🎾
          </h1>

          <p className="text-sm sm:text-base text-gray-300 font-medium">
            הכירו מתאמנים חדשים, עקבו אחר התקדמות השחקנים, וקבעו משחקי אימון ואימונים אישיים במגרש בקלות!
          </p>
        </div>

        {/* SEARCH AND FILTERS BAR */}
        <div className="bg-slate-900/80 border border-white/15 rounded-3xl p-5 sm:p-6 backdrop-blur-2xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] space-y-4 mb-10">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="חפש לפי שם מתאמן (הקלד שם לקבלת תוצאות בלייב)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/60 border border-white/20 rounded-2xl pr-12 pl-4 py-3.5 text-sm text-white placeholder-gray-400 focus:border-[#CCFF00] focus:outline-none transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* LIVE AUTOCOMPLETE DROPDOWN POPUP */}
              {searchTerm.trim().length > 0 && (
                <div className="absolute top-full right-0 left-0 z-40 mt-2 bg-slate-900/95 border-2 border-[#CCFF00] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.95)] overflow-hidden divide-y divide-white/10 animate-fade-in backdrop-blur-xl max-h-80 overflow-y-auto" dir="rtl">
                  <div className="p-3 bg-black/80 text-xs font-black text-[#CCFF00] flex justify-between items-center border-b border-white/10">
                    <span>🔎 תוצאות חיפוש מהירות למתאמנים ({filteredPlayers.length}):</span>
                    <span className="text-[10px] text-gray-400">לחץ לקפיצה לפרופיל המלא</span>
                  </div>
                  {filteredPlayers.length === 0 ? (
                    <div className="p-4 text-xs text-gray-400 text-center">
                      לא נמצא שחקן או מתאמן בשם "{searchTerm}"
                    </div>
                  ) : (
                    filteredPlayers.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => setSelectedPlayerProfile(p)}
                        className="p-3 hover:bg-[#CCFF00]/15 text-right flex items-center justify-between transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-xl object-cover border-2 border-[#CCFF00] shadow-md" />
                          <div>
                            <div className="text-xs font-black text-white group-hover:text-[#CCFF00] transition-colors flex items-center gap-1.5">
                              <span>{p.name}</span>
                              <span className="text-[10px] font-bold text-slate-950 bg-[#CCFF00] px-1.5 py-0.2 rounded">{p.level}</span>
                            </div>
                            <div className="text-[11px] text-gray-300 mt-0.5">{p.role} • {p.city} • מחבט: {p.racket}</div>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPlayerProfile(p);
                          }}
                          className="text-xs font-black text-slate-950 bg-[#CCFF00] hover:bg-lime-300 px-3 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1 shrink-0"
                        >
                          <span>כנס לפרופיל</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Level Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#CCFF00]" />
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="bg-black/60 border border-white/20 rounded-2xl px-4 py-3.5 text-xs sm:text-sm text-white focus:border-[#CCFF00] focus:outline-none cursor-pointer"
              >
                <option value="all">כל רמות המשחק (NTRP)</option>
                <option value="beginner">מתחילים / בינוניים (3.0 - 3.5)</option>
                <option value="advanced">מתקדמים / ליגה (4.0 - 5.0)</option>
              </select>
            </div>

            {/* Region Filter */}
            <div>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full md:w-auto bg-black/60 border border-white/20 rounded-2xl px-4 py-3.5 text-xs sm:text-sm text-white focus:border-[#CCFF00] focus:outline-none cursor-pointer"
              >
                <option value="all">כל האזורים</option>
                <option value="yavne">יבנה והסביבה</option>
                <option value="center">מרכז / רחובות / ראשל"צ</option>
              </select>
            </div>

            {/* Add Player Button */}
            <button
              onClick={() => setIsAddPlayerModalOpen(true)}
              className="py-3.5 px-5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg whitespace-nowrap transition-transform hover:scale-105"
            >
              <UserPlus className="w-4 h-4" />
              <span>הוסף כרטיס שחקן/מתאמן</span>
            </button>
          </div>

          {/* Quick Counter */}
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-gray-400 font-bold">
            <span>נמצאו {filteredPlayers.length} מתאמנים רשומים בקהילה</span>
            <span className="text-[#CCFF00]">במעקב: {followedIds.length} שחקנים</span>
          </div>
        </div>

        {/* PLAYERS GRID */}
        {filteredPlayers.length === 0 ? (
          <div className="py-16 text-center bg-slate-900/40 border border-white/10 rounded-3xl p-8 space-y-3">
            <span className="text-4xl">🔍</span>
            <h3 className="text-lg font-bold text-white">לא נמצאו מתאמנים התואמים לחיפוש</h3>
            <p className="text-xs text-gray-400">נסה לשנות את מילות החיפוש או לבטל את המסננים.</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedLevel('all');
                setSelectedRegion('all');
              }}
              className="mt-2 px-6 py-2 bg-[#CCFF00] text-slate-950 font-black rounded-xl text-xs"
            >
              איפוס סינון
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlayers.map((player) => {
              const isFollowed = followedIds.includes(player.id);
              return (
                <div
                  key={player.id}
                  className="bg-slate-900/80 border border-white/15 hover:border-[#CCFF00]/50 rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between space-y-5 shadow-lg hover:shadow-[0_10px_30px_rgba(204,255,0,0.15)] relative overflow-hidden group"
                >
                  {/* TOP CARD BAR */}
                  <div className="flex items-start justify-between gap-3">
                    <div 
                      onClick={() => setSelectedPlayerProfile(player)}
                      className="flex items-center gap-3.5 cursor-pointer group/user"
                    >
                      <div className="relative">
                        <img
                          src={player.avatar}
                          alt={player.name}
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-[#CCFF00] shadow-md group-hover/user:scale-105 transition-transform"
                        />
                        {player.isAvailableForMatch && (
                          <span
                            title="זמין למשחק במגרש"
                            className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-black animate-pulse"
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base font-black text-white group-hover/user:text-[#CCFF00] transition-colors">{player.name}</h3>
                          <Shield className="w-3.5 h-3.5 text-[#CCFF00]" />
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-black text-slate-950 bg-[#CCFF00] px-2 py-0.5 rounded-full">
                            {player.level}
                          </span>
                          <span className="text-xs text-gray-400">{player.role}</span>
                        </div>
                      </div>
                    </div>

                    {/* FOLLOW BUTTON */}
                    <button
                      onClick={() => toggleFollow(player.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                        isFollowed
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/40'
                          : 'bg-[#CCFF00] text-slate-950 hover:bg-lime-300 shadow-md'
                      }`}
                    >
                      {isFollowed ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>במעקב</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>עקוב אחרי</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* DETAILS */}
                  <div 
                    onClick={() => setSelectedPlayerProfile(player)}
                    className="space-y-2 text-xs text-gray-300 bg-black/40 p-3.5 rounded-2xl border border-white/5 cursor-pointer hover:border-[#CCFF00]/30 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#CCFF00]" />
                      <span>מיקום: <strong className="text-white">{player.city}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Trophy className="w-3.5 h-3.5 text-[#CCFF00]" />
                      <span>סגנון: <strong className="text-white">{player.playStyle}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs">🎾</span>
                      <span>מחבט: <strong className="text-white">{player.racket}</strong></span>
                    </div>
                    <p className="text-gray-400 pt-1 text-[11px] leading-relaxed italic border-t border-white/5">
                      "{player.bio}"
                    </p>
                  </div>

                  {/* ACTIONS */}
                  <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-white/10">
                    <button
                      onClick={() => setSelectedPlayerProfile(player)}
                      className="py-2.5 px-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-[11px] flex items-center justify-center gap-1 cursor-pointer border border-white/15 transition-all"
                    >
                      <ExternalLink className="w-3 h-3 text-[#CCFF00]" />
                      <span>פרופיל</span>
                    </button>

                    <button
                      onClick={() => setSchedulePlayer(player)}
                      className="py-2.5 px-2 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black rounded-xl text-[11px] flex items-center justify-center gap-1 cursor-pointer shadow-md transition-all hover:scale-[1.02]"
                    >
                      <Calendar className="w-3 h-3" />
                      <span>קבע</span>
                    </button>

                    <button
                      onClick={() => setChatPlayer(player)}
                      className="py-2.5 px-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-[11px] flex items-center justify-center gap-1 cursor-pointer border border-white/15 transition-all"
                    >
                      <MessageCircle className="w-3 h-3 text-[#CCFF00]" />
                      <span>צ'אט</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CHAT MODAL */}
        {chatPlayer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
            <div className="relative w-full max-w-lg bg-slate-900 border border-[#CCFF00]/40 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <img
                    src={chatPlayer.avatar}
                    alt={chatPlayer.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#CCFF00]"
                  />
                  <div>
                    <h3 className="text-sm font-black text-white">{chatPlayer.name}</h3>
                    <p className="text-[10px] text-[#CCFF00]">{chatPlayer.level} • {chatPlayer.city}</p>
                  </div>
                </div>

                <button
                  onClick={() => setChatPlayer(null)}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* MESSAGES CONTAINER */}
              <div className="bg-black/60 border border-white/10 rounded-2xl p-4 h-64 overflow-y-auto space-y-3">
                <div className="text-center text-[10px] text-gray-500 py-1">
                  שיחה מאובטחת באפליקציית אריק מנדלבאום טניס
                </div>

                {(chatHistory[chatPlayer.id] || []).length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-8">
                    שלח הודעה ראשונה ל{chatPlayer.name} כדי לתאם אימון או משחק!
                  </p>
                ) : (
                  (chatHistory[chatPlayer.id] || []).map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs font-medium ${
                          msg.sender === 'me'
                            ? 'bg-[#CCFF00] text-slate-950 font-bold rounded-tl-none'
                            : 'bg-white/10 text-white border border-white/10 rounded-tr-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[9px] text-gray-500 mt-1 px-1">{msg.time}</span>
                    </div>
                  ))
                )}
              </div>

              {/* CHAT INPUT FORM */}
              <form onSubmit={handleSendChatMessage} className="flex gap-2">
                <input
                  type="text"
                  placeholder="כתוב הודעה..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="flex-1 bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-[#CCFF00] text-slate-950 font-black rounded-xl text-xs cursor-pointer flex items-center gap-1 hover:bg-lime-300"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>שלח</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SCHEDULE MATCH MODAL */}
        {schedulePlayer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
            <div className="relative w-full max-w-md bg-slate-900 border border-[#CCFF00]/40 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#CCFF00]" />
                  <h3 className="text-base font-black text-white">קביעת משחק / אימון במגרש</h3>
                </div>
                <button
                  onClick={() => setSchedulePlayer(null)}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {scheduleSuccess ? (
                <div className="py-8 text-center space-y-3 animate-fade-in">
                  <CheckCircle className="w-12 h-12 text-[#CCFF00] mx-auto" />
                  <h4 className="text-lg font-black text-white">ההזמנה מוכנה!</h4>
                  <p className="text-xs text-gray-300">מעביר אותך לתיאום סופי ב-WhatsApp...</p>
                </div>
              ) : (
                <form onSubmit={handleScheduleMatchSubmit} className="space-y-4">
                  <div className="bg-black/40 p-3 rounded-2xl border border-white/10 flex items-center gap-3">
                    <img
                      src={schedulePlayer.avatar}
                      alt={schedulePlayer.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[#CCFF00]"
                    />
                    <div>
                      <h4 className="text-sm font-black text-white">{schedulePlayer.name}</h4>
                      <p className="text-xs text-gray-400">{schedulePlayer.level} • {schedulePlayer.city}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">תאריך מועדף</label>
                    <input
                      type="date"
                      value={matchDate}
                      onChange={(e) => setMatchDate(e.target.value)}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">שעה מועדפת</label>
                    <select
                      value={matchTime}
                      onChange={(e) => setMatchTime(e.target.value)}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    >
                      <option value="08:00">08:00 בבוקר</option>
                      <option value="10:00">10:00 בבוקר</option>
                      <option value="17:00">17:00 אחה"צ</option>
                      <option value="18:00">18:00 ערב</option>
                      <option value="19:00">19:00 ערב</option>
                      <option value="20:00">20:00 ערב</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">מיקום / מגרש</label>
                    <input
                      type="text"
                      value={matchCourt}
                      onChange={(e) => setMatchCourt(e.target.value)}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-[#CCFF00] text-slate-950 font-black rounded-2xl text-xs hover:bg-lime-300 transition-all cursor-pointer shadow-lg"
                    >
                      שלח הזמנה למשחק 🎾
                    </button>
                    <button
                      type="button"
                      onClick={() => setSchedulePlayer(null)}
                      className="py-3 px-4 bg-white/10 text-white font-bold rounded-2xl text-xs"
                    >
                      ביטול
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ADD NEW PLAYER MODAL */}
        {isAddPlayerModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
            <div className="relative w-full max-w-lg bg-slate-900 border border-[#CCFF00]/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-right" dir="rtl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#CCFF00]" />
                  <h3 className="text-lg font-black text-white">הוספת כרטיס שחקן / מתאמן לקהילה</h3>
                </div>
                <button
                  onClick={() => setIsAddPlayerModalOpen(false)}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddPlayerSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">שם מלא *</label>
                  <input
                    type="text"
                    required
                    placeholder="לדוגמה: ישראל ישראלי"
                    value={newPlayer.name}
                    onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">תפקיד</label>
                    <select
                      value={newPlayer.role}
                      onChange={(e) => setNewPlayer({ ...newPlayer, role: e.target.value as any })}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    >
                      <option value="מתאמן">מתאמן</option>
                      <option value="שחקן מתקדם">שחקן מתקדם</option>
                      <option value="מאמן">מאמן</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">דירוג רמה (NTRP)</label>
                    <select
                      value={newPlayer.level}
                      onChange={(e) => setNewPlayer({ ...newPlayer, level: e.target.value })}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    >
                      <option value="NTRP 3.0">NTRP 3.0 (מתחיל מתקדם)</option>
                      <option value="NTRP 3.5">NTRP 3.5 (בינוני)</option>
                      <option value="NTRP 4.0">NTRP 4.0 (בינוני-גבוה)</option>
                      <option value="NTRP 4.5">NTRP 4.5 (תחרותי / ליגה)</option>
                      <option value="NTRP 5.0">NTRP 5.0 (שחקן עלית)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">עיר / מגרש מועדף</label>
                    <input
                      type="text"
                      placeholder="לדוגמה: יבנה"
                      value={newPlayer.city}
                      onChange={(e) => setNewPlayer({ ...newPlayer, city: e.target.value })}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">דגם מחבט</label>
                    <input
                      type="text"
                      placeholder="Babolat Pure Drive"
                      value={newPlayer.racket}
                      onChange={(e) => setNewPlayer({ ...newPlayer, racket: e.target.value })}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">סגנון משחק</label>
                  <input
                    type="text"
                    placeholder="לדוגמה: התקפי מקו הבסיס, סרב ווולי, טופספין"
                    value={newPlayer.playStyle}
                    onChange={(e) => setNewPlayer({ ...newPlayer, playStyle: e.target.value })}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">תיאור קצר / אודות המתאמן</label>
                  <textarea
                    rows={2}
                    placeholder="ספר/י בקצרה על ניסיון המשחק שלך והציפיות..."
                    value={newPlayer.bio}
                    onChange={(e) => setNewPlayer({ ...newPlayer, bio: e.target.value })}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">טלפון לתיאום (WhatsApp)</label>
                    <input
                      type="text"
                      placeholder="0549827437"
                      value={newPlayer.phone}
                      onChange={(e) => setNewPlayer({ ...newPlayer, phone: e.target.value })}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">קישור לתמונה (אופציונלי)</label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={newPlayer.avatar}
                      onChange={(e) => setNewPlayer({ ...newPlayer, avatar: e.target.value })}
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-[#CCFF00] text-slate-950 font-black rounded-2xl text-xs hover:bg-lime-300 transition-all cursor-pointer shadow-lg"
                  >
                    שמור והוסף כרטיס שחקן 🎾
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddPlayerModalOpen(false)}
                    className="px-4 py-3 bg-white/10 text-gray-300 font-bold rounded-2xl text-xs hover:bg-white/20 transition-all cursor-pointer"
                  >
                    ביטול
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* SELECTED PLAYER FULL PROFILE MODAL */}
        {selectedPlayerProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in" dir="rtl">
            <div className="relative w-full max-w-xl bg-slate-900 border-2 border-[#CCFF00]/60 rounded-3xl p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.9)] space-y-6 text-right overflow-hidden max-h-[90vh] overflow-y-auto">
              {/* Decorative Top Accent */}
              <div className="absolute top-0 right-0 left-0 h-2 bg-gradient-to-r from-lime-400 via-[#CCFF00] to-emerald-400" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedPlayerProfile(null)}
                className="absolute top-4 left-4 p-2 text-gray-400 hover:text-white bg-black/50 hover:bg-black rounded-full border border-white/10 transition-colors z-10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* HEADER INFO */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pt-2 border-b border-white/10 pb-6">
                <div className="relative shrink-0">
                  <img
                    src={selectedPlayerProfile.avatar}
                    alt={selectedPlayerProfile.name}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-[#CCFF00] shadow-xl"
                  />
                  {selectedPlayerProfile.isAvailableForMatch && (
                    <span
                      title="זמין למשחק במגרש"
                      className="absolute -bottom-1 -right-1 px-2.5 py-0.5 bg-emerald-500 text-slate-950 font-black text-[10px] rounded-full border-2 border-black flex items-center gap-1 shadow-md"
                    >
                      <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                      זמין למשחק
                    </span>
                  )}
                </div>

                <div className="text-center sm:text-right space-y-2 flex-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h2 className="text-2xl sm:text-3xl font-black text-white">{selectedPlayerProfile.name}</h2>
                    <Shield className="w-5 h-5 text-[#CCFF00]" />
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="px-3 py-1 bg-[#CCFF00] text-slate-950 font-black text-xs rounded-full shadow-md">
                      {selectedPlayerProfile.level}
                    </span>
                    <span className="px-3 py-1 bg-white/10 text-white font-bold text-xs rounded-full border border-white/15">
                      {selectedPlayerProfile.role}
                    </span>
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold rounded-full">
                      📍 {selectedPlayerProfile.city}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 italic pt-1 leading-relaxed">
                    "{selectedPlayerProfile.bio}"
                  </p>
                </div>
              </div>

              {/* DETAILS GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-black/50 p-4 rounded-2xl border border-white/10 text-xs">
                <div className="flex items-center gap-2.5 p-2.5 bg-white/5 rounded-xl">
                  <MapPin className="w-4 h-4 text-[#CCFF00]" />
                  <div>
                    <span className="text-gray-400 block text-[10px]">עיר ומגרשים מועדפים:</span>
                    <span className="font-bold text-white text-sm">{selectedPlayerProfile.city}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 bg-white/5 rounded-xl">
                  <Trophy className="w-4 h-4 text-[#CCFF00]" />
                  <div>
                    <span className="text-gray-400 block text-[10px]">סגנון משחק:</span>
                    <span className="font-bold text-white text-sm">{selectedPlayerProfile.playStyle}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 bg-white/5 rounded-xl">
                  <span className="text-base">🎾</span>
                  <div>
                    <span className="text-gray-400 block text-[10px]">מחבט טניס:</span>
                    <span className="font-bold text-white text-sm">{selectedPlayerProfile.racket}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 bg-white/5 rounded-xl">
                  <span className="text-base">🏟️</span>
                  <div>
                    <span className="text-gray-400 block text-[10px]">משטח משחק:</span>
                    <span className="font-bold text-white text-sm">{selectedPlayerProfile.surface}</span>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      const p = selectedPlayerProfile;
                      setSelectedPlayerProfile(null);
                      setSchedulePlayer(p);
                    }}
                    className="py-3 px-4 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-transform hover:scale-105"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>קבע משחק במגרש</span>
                  </button>

                  <button
                    onClick={() => {
                      const p = selectedPlayerProfile;
                      setSelectedPlayerProfile(null);
                      setChatPlayer(p);
                    }}
                    className="py-3 px-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer border border-white/20 transition-all"
                  >
                    <MessageCircle className="w-4 h-4 text-[#CCFF00]" />
                    <span>צ'אט אישי באפליקציה</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => toggleFollow(selectedPlayerProfile.id)}
                    className={`py-3 px-4 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      followedIds.includes(selectedPlayerProfile.id)
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/40'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 font-black'
                    }`}
                  >
                    {followedIds.includes(selectedPlayerProfile.id) ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>במעקב שלך (לחץ לבקש הסרה)</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>עקוב אחר שחקן זה</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`https://wa.me/972${selectedPlayerProfile.phone.replace(/^0/, '')}?text=${encodeURIComponent(`היי ${selectedPlayerProfile.name}! 🎾 ראיתי את הפרופיל שלך באפליקציית אריק מנדלבאום טניס ואשמח לתאם משחק!`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>הודעה ישירה ב-WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default PlayersSearch;
