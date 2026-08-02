import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Inbox, Clock, User, Trash2, CheckCheck, X, Send, Phone, ShieldCheck, Sparkles, Filter, MessageSquare, Calendar, Plus, CheckCircle2, Award, Swords, PartyPopper, Trophy, ChevronDown, ChevronUp, Search, UserCheck, MapPin } from 'lucide-react';
import { TENNIS_PLAYERS, TennisPlayer, POPULAR_RACKETS } from './tennisPlayersData';
import { ImageCropModal } from './ImageCropModal';
import { PlayerFeed } from './PlayerFeed';
import {
  PROFILE_COLORS,
  LiquidGlassCard,
  TennisCourtTexture,
  RotatingAvatarBorder,
  ShimmerPlayerName,
  PulsingLevelBadge,
  SpeedometerGauge,
  FavoriteShotRacquet,
  FavoritePlayerWiki,
  PlayingStyleGlow,
  PreferredSurfaceBadge,
  HorizontalStatsBar,
} from './ProfileCardComponents';

export interface InboxMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  senderRole: string; // 'מאמן ראשי' | 'מערכת המועדון' | 'מתאמן' | 'שחקן'
  senderPhone?: string;
  title: string;
  content: string;
  timestamp: string; // "היום, 10:30"
  isRead: boolean;
  type: 'coach' | 'system' | 'match_request' | 'player_chat';
}

export interface ScheduledMatch {
  id: string;
  opponentId?: string;
  opponentName: string;
  opponentAvatar: string;
  opponentLevel: string;
  opponentPhone?: string;
  date: string;
  time: string;
  court: string;
  status: 'scheduled' | 'completed';
  winner?: 'me' | 'opponent';
  pointsAwarded?: number;
  createdAt: string;
}

const DEFAULT_SCHEDULED_MATCHES: ScheduledMatch[] = [];

const DEFAULT_INBOX_MESSAGES: InboxMessage[] = [];

// Icons
const CameraIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
  </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

const SearchIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const ChevronDownIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
  </svg>
);

const UserIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const EditIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
  </svg>
);

const TrophyIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.504-1.125-1.125-1.125h-6.75A1.125 1.125 0 017.5 15.375V18.75m9 0h-9M18.75 4.5h.75a2.25 2.25 0 012.25 2.25v1.5a3.75 3.75 0 01-3.75 3.75H17.25M5.25 4.5h-.75A2.25 2.25 0 002.25 6.75v1.5a3.75 3.75 0 003.75 3.75H6.75m12-7.5V3.75a1.125 1.125 0 00-1.125-1.125h-7.5A1.125 1.125 0 009 3.75v.75m12 0v1.5M3 4.5v1.5" />
  </svg>
);

interface UserProfileData {
  profileImage: string;
  coverImage?: string;
  fullName: string;
  age: number | string;
  playingHand: 'ימין' | 'שמאל' | 'שתי ידיים';
  playingLevel: number; // 1 to 10
  playingStyle: 'בייסליינר' | 'נט פלייר' | 'כל המגרש' | 'אגרסיבי';
  favoriteShot: 'פורהנד' | 'בקהנד' | 'סרב' | 'וולי' | 'סמאש' | 'סלייס' | 'דרופ שוט' | string;
  preferredSurface: 'קשה' | 'חימר' | 'דשא';
  racketUsed: string;
  yearsExperience: number | string;
  favoritePlayer: string;
}

const DEFAULT_PROFILE: UserProfileData = {
  profileImage: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=600&q=80',
  coverImage: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1600&q=80',
  fullName: 'אריק מנדלבאום',
  age: 28,
  playingHand: 'ימין',
  playingLevel: 7,
  playingStyle: 'כל המגרש',
  favoriteShot: 'פורהנד',
  preferredSurface: 'קשה',
  racketUsed: 'Babolat Pure Drive',
  yearsExperience: 8,
  favoritePlayer: "נובאק ג'וקוביץ' 🇷🇸",
};

const LEVEL_DESCRIPTIONS: Record<number, { title: string; color: string; badge: string }> = {
  1: { title: 'מתחיל (Beginner 1.0)', color: 'from-cyan-400 to-teal-300', badge: '1.0' },
  2: { title: 'מתחיל מתקדם (NTRP 2.0)', color: 'from-cyan-400 to-emerald-400', badge: '2.0' },
  3: { title: 'חובב בסיסי (NTRP 2.5)', color: 'from-teal-400 to-lime-300', badge: '2.5' },
  4: { title: 'חובב פעיל (NTRP 3.0)', color: 'from-emerald-400 to-lime-400', badge: '3.0' },
  5: { title: 'שחקן מתקדם (NTRP 3.5)', color: 'from-lime-400 to-yellow-300', badge: '3.5' },
  6: { title: 'מתקדם חזק (NTRP 4.0)', color: 'from-[#a3e635] to-cyan-400', badge: '4.0' },
  7: { title: 'שחקן תחרותי (NTRP 4.5)', color: 'from-[#ccff00] to-emerald-400', badge: '4.5' },
  8: { title: 'תחרותי בכיר (NTRP 5.0)', color: 'from-lime-300 to-cyan-300', badge: '5.0' },
  9: { title: 'שחקן ליגה / אליפויות (NTRP 5.5)', color: 'from-yellow-300 to-lime-400', badge: '5.5' },
  10: { title: 'מקצוען / סבב עולמי (NTRP 6.0+)', color: 'from-[#00f2fe] via-[#a3e635] to-[#ccff00]', badge: 'PRO' },
};

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfileData>(() => {
    try {
      const saved = localStorage.getItem('arik_tennis_user_profile');
      if (saved) {
        return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
      }
    } catch {
      // ignore JSON parse error
    }
    return DEFAULT_PROFILE;
  });

  const [activeTab, setActiveTab] = useState<'view' | 'edit'>(() => {
    return localStorage.getItem('arik_tennis_user_profile') ? 'view' : 'edit';
  });

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const [playerSearchQuery, setPlayerSearchQuery] = useState('');
  const [isPlayerDropdownOpen, setIsPlayerDropdownOpen] = useState(false);
  const [showDetailedGauges, setShowDetailedGauges] = useState(false);
  const [tempImageForCrop, setTempImageForCrop] = useState<string | null>(null);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [croppingTarget, setCroppingTarget] = useState<'profile' | 'cover'>('profile');
  const [accumulatedPoints, setAccumulatedPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('arik_accumulated_points');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  // INBOX / MESSAGES STATE
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [selectedInboxMessage, setSelectedInboxMessage] = useState<InboxMessage | null>(null);

  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>(() => {
    try {
      const saved = localStorage.getItem('arik_user_inbox_messages');
      let msgs: InboxMessage[] = saved ? JSON.parse(saved) : [];
      msgs = msgs.filter(m => m.senderName !== 'אלון כהן' && m.senderName !== 'מיכל ישראלי' && m.senderName !== 'עומר כהן' && m.senderName !== 'דניאל ארז' && m.senderName !== 'תומר אביב' && m.senderName !== 'מיכל שפירא');
      return msgs;
    } catch {
      return [];
    }
  });

  // SCHEDULED MATCHES & WINNER POINTS STATE
  const [scheduledMatches, setScheduledMatches] = useState<ScheduledMatch[]>(() => {
    try {
      const saved = localStorage.getItem('arik_scheduled_matches');
      let matches: ScheduledMatch[] = saved ? JSON.parse(saved) : [];
      matches = matches.filter(m => m.id !== 'sm-1' && m.id !== 'sm-2' && m.opponentName !== 'אלון כהן' && m.opponentName !== 'מיכל ישראלי' && m.opponentName !== 'עומר כהן' && m.opponentName !== 'דניאל ארז' && m.opponentName !== 'תומר אביב' && m.opponentName !== 'מיכל שפירא');
      return matches;
    } catch {
      return [];
    }
  });

  const [isScheduleMatchModalOpen, setIsScheduleMatchModalOpen] = useState(false);
  const [isScheduledMatchesModalOpen, setIsScheduledMatchesModalOpen] = useState(false);
  const [newMatchOpponent, setNewMatchOpponent] = useState('');
  const [selectedOpponentAvatar, setSelectedOpponentAvatar] = useState('');
  const [selectedOpponentLevel, setSelectedOpponentLevel] = useState('');
  const [selectedOpponentPhone, setSelectedOpponentPhone] = useState('');
  const [matchSearchQuery, setMatchSearchQuery] = useState('');
  const [isOpponentSelected, setIsOpponentSelected] = useState(false);

  const [newMatchDate, setNewMatchDate] = useState('2026-08-02');
  const [newMatchTime, setNewMatchTime] = useState('19:00');
  const [newMatchCourt, setNewMatchCourt] = useState('מגרשי הטניס יבנה (משטח קשה)');

  const [reportingMatch, setReportingMatch] = useState<ScheduledMatch | null>(null);
  const [winnerCelebration, setWinnerCelebration] = useState<{ opponentName: string; pointsEarned: number; totalPoints: number } | null>(null);

  // Sync effect listeners for cross-component real-time updates
  useEffect(() => {
    const syncInbox = () => {
      try {
        const saved = localStorage.getItem('arik_user_inbox_messages');
        if (saved) setInboxMessages(JSON.parse(saved));
      } catch {}
    };

    const syncMatches = () => {
      try {
        const saved = localStorage.getItem('arik_scheduled_matches');
        if (saved) setScheduledMatches(JSON.parse(saved));
      } catch {}
    };

    const syncPoints = () => {
      try {
        const saved = localStorage.getItem('arik_accumulated_points');
        if (saved) setAccumulatedPoints(parseInt(saved, 10));
      } catch {}
    };

    window.addEventListener('arik_inbox_updated', syncInbox);
    window.addEventListener('arik_matches_updated', syncMatches);
    window.addEventListener('arik_points_updated', syncPoints);
    window.addEventListener('storage', () => {
      syncInbox();
      syncMatches();
      syncPoints();
    });

    return () => {
      window.removeEventListener('arik_inbox_updated', syncInbox);
      window.removeEventListener('arik_matches_updated', syncMatches);
      window.removeEventListener('arik_points_updated', syncPoints);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('arik_user_inbox_messages', JSON.stringify(inboxMessages));
    } catch (e) {
      console.error('Failed to sync inbox messages', e);
    }
  }, [inboxMessages]);

  const unreadCount = inboxMessages.filter(m => !m.isRead).length;

  const markMessageAsRead = (id: string) => {
    setInboxMessages(prev => prev.map(m => m.id === id ? { ...m, isRead: true } : m));
  };

  const markAllAsRead = () => {
    setInboxMessages(prev => prev.map(m => ({ ...m, isRead: true })));
  };

  const deleteMessage = (id: string) => {
    setInboxMessages(prev => prev.filter(m => m.id !== id));
    if (selectedInboxMessage?.id === id) {
      setSelectedInboxMessage(null);
    }
  };

  const handleClearAllInboxMessages = () => {
    setInboxMessages([]);
    localStorage.setItem('arik_user_inbox_messages', '[]');
    window.dispatchEvent(new Event('arik_inbox_updated'));
    setSelectedInboxMessage(null);
  };

  // LIVE INTERACTIVE CHAT STATE
  const [activeChatPartner, setActiveChatPartner] = useState<{
    name: string;
    avatar: string;
    role: string;
    phone?: string;
  } | null>(null);

  const [isChatPartnerSelectorOpen, setIsChatPartnerSelectorOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');

  const [liveChatMessages, setLiveChatMessages] = useState<Array<{ id: string; sender: 'me' | string; text: string; time: string }>>([]);
  const [liveChatInput, setLiveChatInput] = useState('');
  const liveChatBottomRef = useRef<HTMLDivElement>(null);

  const openLiveChat = (partner: { name: string; avatar: string; role: string; phone?: string }) => {
    setActiveChatPartner(partner);
    const key = `arik_chat_history_${partner.name}`;
    try {
      const saved = localStorage.getItem(key);
      let history = saved ? JSON.parse(saved) : [];
      if (!history || history.length === 0) {
        history = [
          {
            id: `msg-start-${Date.now()}`,
            sender: partner.name,
            text: `היי! שמח/ה להתחבר איתך במועדון הטניס. רוצה לתאם משחק במגרש? 🎾`,
            time: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }),
          },
        ];
        localStorage.setItem(key, JSON.stringify(history));
      }
      setLiveChatMessages(history);
    } catch {
      setLiveChatMessages([]);
    }
  };

  const handleSendLiveChatMessage = (e?: React.FormEvent, presetText?: string) => {
    if (e) e.preventDefault();
    const text = presetText || liveChatInput;
    if (!activeChatPartner || !text.trim()) return;

    const timeStr = new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `chat-${Date.now()}`,
      sender: 'me',
      text: text.trim(),
      time: timeStr,
    };

    const updated = [...liveChatMessages, userMsg];
    setLiveChatMessages(updated);
    setLiveChatInput('');

    const key = `arik_chat_history_${activeChatPartner.name}`;
    localStorage.setItem(key, JSON.stringify(updated));

    setTimeout(() => {
      liveChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    // Auto simulated response from partner after 1.2s
    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
      const replyMsg = {
        id: `chat-reply-${Date.now()}`,
        sender: activeChatPartner.name,
        text: `מעולה! קיבלתי את ההודעה: "${text.trim()}". בוא נלחץ על "תאום משחק" למעלה ונסגור שעה במגרש! 🎾`,
        time: replyTime,
      };

      setLiveChatMessages((prev) => {
        const next = [...prev, replyMsg];
        localStorage.setItem(key, JSON.stringify(next));
        return next;
      });

      setTimeout(() => {
        liveChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, 1200);
  };

  const filteredInboxMessages = inboxMessages;

  const handleCreateNewMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = newMatchOpponent.trim() || 'יריב ללא שם';
    const createdMatch: ScheduledMatch = {
      id: `sm-${Date.now()}`,
      opponentName: finalName,
      opponentAvatar: selectedOpponentAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      opponentLevel: selectedOpponentLevel || 'NTRP 4.0',
      opponentPhone: selectedOpponentPhone || '0549827437',
      date: newMatchDate || '2026-08-02',
      time: newMatchTime || '19:00',
      court: newMatchCourt || 'מגרשי הטניס יבנה (משטח קשה)',
      status: 'scheduled',
      createdAt: new Date().toISOString(),
    };

    const updated = [createdMatch, ...scheduledMatches];
    setScheduledMatches(updated);
    localStorage.setItem('arik_scheduled_matches', JSON.stringify(updated));

    // Create inbox record
    const matchInboxMsg: InboxMessage = {
      id: `msg-match-${Date.now()}`,
      senderName: finalName,
      senderAvatar: selectedOpponentAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      senderRole: `תיאום משחק באפליקציה (${selectedOpponentLevel || 'NTRP 4.0'})`,
      senderPhone: selectedOpponentPhone || '0549827437',
      title: `נקבע משחק חדש מול ${finalName}! 🎾`,
      content: `המשחק נקבע לתאריך ${newMatchDate} בשעה ${newMatchTime} ב${newMatchCourt}. בסיום המשחק, לחץ על "דיווח תוצאה" בפרופיל כדי לקבל +50 נקודות לדירוג!`,
      timestamp: `היום, ${new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`,
      isRead: false,
      type: 'match_request',
    };
    const updatedInbox = [matchInboxMsg, ...inboxMessages];
    setInboxMessages(updatedInbox);
    localStorage.setItem('arik_user_inbox_messages', JSON.stringify(updatedInbox));

    window.dispatchEvent(new Event('arik_matches_updated'));
    window.dispatchEvent(new Event('arik_inbox_updated'));
    setIsScheduleMatchModalOpen(false);
    setIsScheduledMatchesModalOpen(true);
  };

  const handleReportWinner = (matchId: string, winner: 'me' | 'opponent') => {
    const match = scheduledMatches.find(m => m.id === matchId);
    if (!match) return;

    const pointsToAdd = winner === 'me' ? 50 : 0;
    const newTotalPoints = accumulatedPoints + pointsToAdd;

    if (winner === 'me') {
      setAccumulatedPoints(newTotalPoints);
      localStorage.setItem('arik_accumulated_points', newTotalPoints.toString());
      window.dispatchEvent(new Event('arik_points_updated'));
    }

    const updatedMatches = scheduledMatches.map(m => {
      if (m.id === matchId) {
        return {
          ...m,
          status: 'completed' as const,
          winner,
          pointsAwarded: pointsToAdd,
        };
      }
      return m;
    });

    setScheduledMatches(updatedMatches);
    localStorage.setItem('arik_scheduled_matches', JSON.stringify(updatedMatches));
    window.dispatchEvent(new Event('arik_matches_updated'));

    // Inbox Notification Log
    const winInboxMsg: InboxMessage = {
      id: `msg-result-${Date.now()}`,
      senderName: 'מערכת דירוג המועדון 🏆',
      senderAvatar: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=400&q=80',
      senderRole: 'עדכון ניקוד ותוצאות',
      title: winner === 'me'
        ? `ברכות! ניצחת במשחק מול ${match.opponentName}! 🏆`
        : `דיווח תוצאת משחק מול ${match.opponentName}`,
      content: winner === 'me'
        ? `דיווחת על ניצחון במשחק המתואם בתאריך ${match.date}. קיבלת +50 נקודות דירוג שנוספו לכרטיס השחקן האישי שלך! סך הכל ניקוד כעת: ${newTotalPoints} נקודות.`
        : `המשחק מול ${match.opponentName} הסתיים. תודה על הדיווח! המשך להתאמן ולצבור נקודות במשחקים הבאים.`,
      timestamp: `היום, ${new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`,
      isRead: false,
      type: 'system',
    };

    const updatedInbox = [winInboxMsg, ...inboxMessages];
    setInboxMessages(updatedInbox);
    localStorage.setItem('arik_user_inbox_messages', JSON.stringify(updatedInbox));
    window.dispatchEvent(new Event('arik_inbox_updated'));

    setReportingMatch(null);

    if (winner === 'me') {
      setWinnerCelebration({
        opponentName: match.opponentName,
        pointsEarned: 50,
        totalPoints: newTotalPoints,
      });
    }
  };

  const profileFileInputRef = useRef<HTMLInputElement>(null);
  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updatePoints = () => {
      try {
        const saved = localStorage.getItem('arik_accumulated_points');
        setAccumulatedPoints(saved ? parseInt(saved, 10) : 0);
      } catch {}
    };
    updatePoints();
    window.addEventListener('storage', updatePoints);
    return () => window.removeEventListener('storage', updatePoints);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsPlayerDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>, target: 'profile' | 'cover') => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setCroppingTarget(target);
          setTempImageForCrop(e.target.result as string);
          setIsCropModalOpen(true);
        }
      };
      reader.readAsDataURL(event.target.files[0]);
    }
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleOpenCropForCurrent = (target: 'profile' | 'cover') => {
    const src = target === 'cover' 
      ? (profile.coverImage || DEFAULT_PROFILE.coverImage)
      : profile.profileImage;
    if (src) {
      setCroppingTarget(target);
      setTempImageForCrop(src);
      setIsCropModalOpen(true);
    }
  };

  const handleCroppedImageConfirm = (croppedDataUrl: string) => {
    if (croppingTarget === 'cover') {
      setProfile((prev) => ({ ...prev, coverImage: croppedDataUrl }));
    } else {
      setProfile((prev) => ({ ...prev, profileImage: croppedDataUrl }));
    }
  };

  const triggerProfileFileSelect = () => profileFileInputRef.current?.click();
  const triggerCoverFileSelect = () => coverFileInputRef.current?.click();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');

    setTimeout(() => {
      try {
        localStorage.setItem('arik_tennis_user_profile', JSON.stringify(profile));
      } catch (err) {
        console.error('Failed to save profile to localStorage', err);
      }
      setSaveStatus('success');
      setTimeout(() => {
        setSaveStatus('idle');
        setActiveTab('view'); // Switch automatically to view saved profile!
      }, 1200);
    }, 600);
  };

  // Filter player options for autocomplete
  const filteredPlayers = TENNIS_PLAYERS.filter((player) => {
    const query = playerSearchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      player.nameHebrew.toLowerCase().includes(query) ||
      player.nameEnglish.toLowerCase().includes(query) ||
      player.countryCode.toLowerCase().includes(query)
    );
  });

  const selectPlayer = (player: TennisPlayer) => {
    const formattedName = `${player.nameHebrew} ${player.countryFlag}`;
    setProfile((prev) => ({ ...prev, favoritePlayer: formattedName }));
    setPlayerSearchQuery('');
    setIsPlayerDropdownOpen(false);
  };

  const levelInfo = LEVEL_DESCRIPTIONS[profile.playingLevel] || LEVEL_DESCRIPTIONS[7];

  return (
    <section className="py-10 sm:py-16 bg-[#000000] text-white min-h-screen relative overflow-hidden" dir="rtl">
      {/* Background Distant Yellow/Green Glowing Orb Lights (#CCFF00) */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#CCFF00]/12 blur-[160px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[#CCFF00]/8 blur-[180px] pointer-events-none rounded-full" />
      <div className="absolute top-1/3 left-10 w-[400px] h-[400px] bg-[#0284c7]/10 blur-[180px] pointer-events-none rounded-full" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          
          {/* Main Title Banner & Action Launcher Bar */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mb-8 text-center lg:text-right">
            <div>
              <h1 className="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-[#CCFF00] tracking-tight leading-tight">
                כרטיס שחקן הטניס שלי
              </h1>
              <p className="text-xs text-gray-400 mt-1">פרופיל אישי, ניקוד, עריכה, דואר נכנס ומשחקים מתואמים</p>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 shrink-0">
              {/* Top Bar Chat / Send Message Button */}
              <button
                onClick={() => setIsChatPartnerSelectorOpen(true)}
                className="relative px-4 py-2.5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-xs rounded-2xl border-2 border-[#CCFF00] transition-all cursor-pointer flex items-center gap-2.5 shadow-[0_0_22px_rgba(204,255,0,0.35)] hover:scale-105 active:scale-95 group backdrop-blur-md"
              >
                <div className="relative">
                  <MessageSquare className="w-4 h-4 fill-slate-950 text-slate-950 group-hover:scale-110 transition-transform" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-600 rounded-full animate-ping" />
                </div>
                <div className="text-right">
                  <span className="block text-slate-950 text-xs font-black">שליחת הודעה וצ'אט 💬</span>
                  <span className="block text-[10px] text-slate-900 font-bold">שיחה ישירה בלייב</span>
                </div>
              </button>

              {/* Top Bar Inbox Button */}
              <button
                onClick={() => setIsInboxOpen(true)}
                className="relative px-4 py-2.5 bg-slate-900/90 hover:bg-black text-white font-black text-xs rounded-2xl border-2 border-[#CCFF00]/60 transition-all cursor-pointer flex items-center gap-2.5 shadow-[0_0_20px_rgba(204,255,0,0.2)] hover:scale-105 active:scale-95 group backdrop-blur-md"
              >
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#CCFF00] group-hover:rotate-12 transition-transform" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
                  )}
                </div>
                <div className="text-right">
                  <span className="block text-white text-xs font-black">תיבת דואר 📬</span>
                  <span className="block text-[10px] text-gray-400">
                    {unreadCount > 0 ? `${unreadCount} הודעות חדשות` : 'הודעות נכנסות'}
                  </span>
                </div>
                {unreadCount > 0 && (
                  <span className="mr-0.5 px-2 py-0.5 bg-rose-500 text-white font-black text-[11px] rounded-full shadow border border-white/30 animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Top Bar Scheduled Matches Button */}
              <button
                onClick={() => setIsScheduledMatchesModalOpen(true)}
                className="relative px-4 py-2.5 bg-slate-900/90 hover:bg-black text-white font-black text-xs rounded-2xl border-2 border-[#CCFF00]/60 transition-all cursor-pointer flex items-center gap-2.5 shadow-[0_0_20px_rgba(204,255,0,0.2)] hover:scale-105 active:scale-95 group backdrop-blur-md"
              >
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#CCFF00] group-hover:scale-110 transition-transform" />
                  {scheduledMatches.filter(m => m.status === 'scheduled').length > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#CCFF00] rounded-full animate-ping" />
                  )}
                </div>
                <div className="text-right">
                  <span className="block text-white text-xs font-black">משחקים מתואמים 🎾</span>
                  <span className="block text-[10px] text-gray-400">
                    {scheduledMatches.filter(m => m.status === 'scheduled').length > 0
                      ? `${scheduledMatches.filter(m => m.status === 'scheduled').length} פעילים`
                      : 'לו"ז ודיווח תוצאות'}
                  </span>
                </div>
                {scheduledMatches.filter(m => m.status === 'scheduled').length > 0 && (
                  <span className="mr-0.5 px-2 py-0.5 bg-[#CCFF00] text-slate-950 font-black text-[11px] rounded-full shadow border border-black/30">
                    {scheduledMatches.filter(m => m.status === 'scheduled').length}
                  </span>
                )}
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* 1. VIEW MODE: SAVED PROFILE DISPLAY CARD (MINIMALIST & SLEEK) */}
            {activeTab === 'view' ? (
              <motion.div
                key="view-card"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="relative bg-slate-900/90 border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
              >
                {/* SOCIAL PROFILE BANNER & AVATAR HEADER */}
                <div className="relative border-b border-white/10 bg-slate-950/60">
                  {/* Minimalist Cover Photo Banner */}
                  <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-slate-950">
                    <img
                      src={profile.coverImage || DEFAULT_PROFILE.coverImage}
                      alt="Cover Banner"
                      className="w-full h-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                    {/* Top Right Action Buttons */}
                    <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-2">
                      <button
                        onClick={() => setActiveTab('edit')}
                        className="px-3.5 py-1.5 bg-black/60 hover:bg-black/90 text-white font-semibold text-xs rounded-xl backdrop-blur-md border border-white/20 transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
                      >
                        <EditIcon className="w-3.5 h-3.5 text-[#CCFF00]" />
                        <span>ערוך פרופיל</span>
                      </button>
                    </div>
                  </div>

                  {/* Overlapping Avatar & Main Meta Row */}
                  <div className="relative px-6 sm:px-8 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    
                    {/* Avatar Overlapping Banner */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-right -mt-14 sm:-mt-16">
                      <div className="relative shrink-0">
                        <img
                          src={profile.profileImage}
                          alt={profile.fullName}
                          className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-slate-900 shadow-xl"
                        />
                        <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full" title="פעיל עכשיו" />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                            {profile.fullName}
                          </h2>
                          <span className="px-2.5 py-0.5 bg-[#CCFF00]/15 text-[#CCFF00] border border-[#CCFF00]/30 font-bold text-xs rounded-lg">
                            {levelInfo.badge}
                          </span>
                          <span className="px-2.5 py-0.5 bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold text-xs rounded-lg flex items-center gap-1">
                            🏆 {accumulatedPoints.toLocaleString()} נקודות
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 font-medium">
                          {levelInfo.title} • שחקן רשמי במועדון
                        </p>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                          <button
                            onClick={() => setIsScheduleMatchModalOpen(true)}
                            className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/15 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5 hover:border-[#CCFF00]/40"
                          >
                            <Swords className="w-3.5 h-3.5 text-[#CCFF00]" />
                            <span>תאום משחק 🎾</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Minimalist Stats Counters */}
                    <div className="flex items-center justify-center sm:justify-start md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-white/10">
                      <div className="text-center">
                        <span className="block text-base sm:text-lg font-bold text-white">
                          {levelInfo.badge}
                        </span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">דירוג NTRP</span>
                      </div>
                      <div className="h-7 w-[1px] bg-white/10" />
                      <div className="text-center">
                        <span className="block text-base sm:text-lg font-bold text-[#CCFF00]">
                          {accumulatedPoints.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">ניקוד מצטבר</span>
                      </div>
                      <div className="h-7 w-[1px] bg-white/10" />
                      <div className="text-center">
                        <span className="block text-base sm:text-lg font-bold text-white">
                          {profile.yearsExperience || '3'} שנים
                        </span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">ניסיון</span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* COLLAPSIBLE PLAYER DETAILS & TECHNICAL SPECS ACCORDION */}
                <div className="p-4 sm:p-6 space-y-4">
                  <button
                    type="button"
                    onClick={() => setShowDetailedGauges((prev) => !prev)}
                    className="w-full flex items-center justify-between p-4 bg-slate-950/60 hover:bg-slate-950 border border-white/10 hover:border-[#CCFF00]/40 rounded-2xl transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#CCFF00]/10 border border-[#CCFF00]/30 flex items-center justify-center text-[#CCFF00] font-bold text-sm shrink-0">
                        🎾
                      </div>
                      <div className="text-right">
                        <span className="block text-xs sm:text-sm font-black text-white group-hover:text-[#CCFF00] transition-colors">
                          פרטי שחקן ונתונים טכניים 📋
                        </span>
                        <span className="block text-[11px] text-gray-400">
                          לחץ לצפייה בגיל, סגנון משחק, חבטה אהובה, ציוד ומדדי דירוג
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 group-hover:bg-[#CCFF00] group-hover:text-slate-950 text-[#CCFF00] rounded-xl transition-all text-xs font-bold border border-white/10 group-hover:border-[#CCFF00] shrink-0">
                      <span>{showDetailedGauges ? 'הסתר פרטים' : 'הצג פרטים'}</span>
                      {showDetailedGauges ? (
                        <ChevronUp className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
                      ) : (
                        <ChevronDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                      )}
                    </div>
                  </button>

                  <AnimatePresence>
                    {showDetailedGauges && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-6 pt-2 overflow-hidden"
                      >
                        <div>
                          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">פרטי שחקן וסגנון משחק</h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                            <div className="p-3 bg-slate-950/50 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[10px] text-gray-400 block font-medium">🎂 גיל</span>
                              <span className="text-xs font-bold text-white">{profile.age || 'לא צוין'}</span>
                            </div>

                            <div className="p-3 bg-slate-950/50 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[10px] text-gray-400 block font-medium">✋ יד חזקה</span>
                              <span className="text-xs font-bold text-white">{profile.playingHand}</span>
                            </div>

                            <div className="p-3 bg-slate-950/50 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[10px] text-gray-400 block font-medium">⚡ סגנון משחק</span>
                              <span className="text-xs font-bold text-[#CCFF00]">{profile.playingStyle}</span>
                            </div>

                            <div className="p-3 bg-slate-950/50 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[10px] text-gray-400 block font-medium">🎾 חבטה אהובה</span>
                              <span className="text-xs font-bold text-white">{profile.favoriteShot}</span>
                            </div>

                            <div className="p-3 bg-slate-950/50 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[10px] text-gray-400 block font-medium">📍 משטח מועדף</span>
                              <span className="text-xs font-bold text-white">{profile.preferredSurface}</span>
                            </div>

                            <div className="p-3 bg-slate-950/50 border border-white/5 rounded-xl space-y-1">
                              <span className="text-[10px] text-gray-400 block font-medium">🎾 המחבט שלי</span>
                              <span className="text-xs font-bold text-[#CCFF00] truncate block">{profile.racketUsed}</span>
                            </div>
                          </div>
                        </div>

                        {/* TECHNICAL GAUGES & SPECS */}
                        <div className="pt-4 border-t border-white/10">
                          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">מדדי דירוג ומפרט טכני</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {/* 1. רמת משחק - SPEEDOMETER GAUGE */}
                            <SpeedometerGauge
                              level={profile.playingLevel}
                              title={levelInfo.title}
                              badge={levelInfo.badge}
                            />

                            {/* 2. חבטה אהובה */}
                            <FavoriteShotRacquet
                              favoriteShot={profile.favoriteShot}
                            />

                            {/* 3. שחקן אהוב */}
                            <FavoritePlayerWiki
                              favoritePlayerName={profile.favoritePlayer}
                            />

                            {/* 4. סגנון משחק */}
                            <PlayingStyleGlow
                              styleName={profile.playingStyle}
                            />

                            {/* 5. משטח מועדף */}
                            <PreferredSurfaceBadge
                              surface={profile.preferredSurface}
                            />

                            {/* 6. ציוד ומחבט רשמי */}
                            <LiquidGlassCard className="flex flex-col justify-between">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-[#8892a4] uppercase tracking-wider flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-[#CCFF00] shadow-[0_0_8px_#CCFF00]" />
                                  המחבט שלי
                                </span>
                                <span className="text-[10px] text-[#CCFF00] bg-white/10 backdrop-blur-md px-2.5 py-0.5 rounded-full font-bold border border-white/20">
                                  ציוד מורשה
                                </span>
                              </div>

                              <div className="my-1.5 flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/30 flex items-center justify-center text-xl shrink-0 shadow-lg">
                                  🎾
                                </div>
                                <div>
                                  <h3 className="text-base font-black text-white">{profile.racketUsed || 'Babolat Pure Drive'}</h3>
                                  <p className="text-xs text-[#8892a4] mt-0.5">
                                    אחיזת {profile.playingHand} • מתיחה אופטימלית
                                  </p>
                                </div>
                              </div>
                            </LiquidGlassCard>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* PLAYER SOCIAL FEED SECTION */}
                <div className="relative z-10 pt-4">
                  <PlayerFeed
                    playerProfile={{
                      fullName: profile.fullName,
                      profileImage: profile.profileImage,
                    }}
                  />
                </div>

                {/* BOTTOM ACTIONS BAR */}
                <div className="relative z-10 pt-6 mt-4 border-t border-white/15 flex items-center justify-center text-center">
                  <div className="flex items-center gap-2 text-xs text-[#8892a4]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#CCFF00] animate-pulse shadow-[0_0_10px_#CCFF00]" />
                    <span>פרופיל טניסאי רשמי • מאומת ומאובטח במערכת</span>
                  </div>
                </div>
              </motion.div>
            ) : (

              /* 2. EDIT MODE: PROFILE EDITING FORM (LIQUID GLASS 3D) */
              <motion.form
                key="edit-form"
                initial={{ opacity: 0, scale: 0.96, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -15 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSaveProfile}
                className="relative bg-white/[0.04] backdrop-blur-2xl border border-white/20 rounded-3xl p-6 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] space-y-8"
                style={{ backdropFilter: 'blur(20px)' }}
              >
                {/* Glossy Edge Highlight */}
                <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none" />

                {/* 📸 TWO IMAGES EDITING SECTION (PROFILE & COVER BANNER) */}
                <div className="bg-white/[0.04] border border-white/15 rounded-2xl p-5 sm:p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="p-2 bg-[#CCFF00]/20 text-[#CCFF00] rounded-xl text-lg font-bold">🖼️</span>
                      <div>
                        <h3 className="text-lg font-black text-white">תמונות הפרופיל והבאנר שלך (2 תמונות)</h3>
                        <p className="text-xs text-[#8892a4]">העלה או החלף את תמונת הנושא (באנר) ואת תמונת הפרופיל (אוואטר)</p>
                      </div>
                    </div>
                  </div>

                  {/* Hidden File Inputs */}
                  <input
                    type="file"
                    ref={profileFileInputRef}
                    onChange={(e) => handleImageChange(e, 'profile')}
                    accept="image/*"
                    className="hidden"
                  />
                  <input
                    type="file"
                    ref={coverFileInputRef}
                    onChange={(e) => handleImageChange(e, 'cover')}
                    accept="image/*"
                    className="hidden"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 1. COVER BANNER IMAGE BOX */}
                    <div className="bg-black/40 border border-white/15 rounded-2xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#CCFF00] uppercase tracking-wider flex items-center gap-1.5">
                          <span>🌄</span> 1. תמונת נושא / באנר
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenCropForCurrent('cover')}
                          className="text-[11px] font-bold text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1"
                        >
                          <span>🖐️ התאם מיקום</span>
                        </button>
                      </div>

                      <div className="relative h-32 w-full rounded-xl overflow-hidden border border-white/20 bg-slate-900 group">
                        <img
                          src={profile.coverImage || DEFAULT_PROFILE.coverImage}
                          alt="Cover Banner"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                        />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <button
                            type="button"
                            onClick={triggerCoverFileSelect}
                            className="px-4 py-2 bg-[#CCFF00] hover:bg-lime-400 text-slate-950 font-black text-xs rounded-xl shadow-xl transition-all transform hover:scale-105 flex items-center gap-1.5"
                          >
                            <CameraIcon className="w-4 h-4 text-slate-950" />
                            <span>החלף תמונת נושא</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] text-gray-400 font-bold block">
                          או הדבק קישור (URL) לתמונת נושא:
                        </label>
                        <input
                          type="url"
                          value={profile.coverImage || ''}
                          onChange={(e) => setProfile({ ...profile, coverImage: e.target.value })}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#CCFF00]"
                        />
                      </div>
                    </div>

                    {/* 2. PROFILE AVATAR IMAGE BOX */}
                    <div className="bg-black/40 border border-white/15 rounded-2xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#CCFF00] uppercase tracking-wider flex items-center gap-1.5">
                          <span>👤</span> 2. תמונת פרופיל (אוואטר)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenCropForCurrent('profile')}
                          className="text-[11px] font-bold text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1"
                        >
                          <span>🖐️ התאם מיקום</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-4 py-1">
                        <div className="relative group shrink-0">
                          <div className="w-20 h-20 rounded-full p-1 bg-white/10 border-2 border-[#CCFF00] shadow-[0_0_20px_rgba(204,255,0,0.3)] overflow-hidden">
                            <img
                              src={profile.profileImage}
                              alt={profile.fullName}
                              className="w-full h-full rounded-full object-cover bg-black"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={triggerProfileFileSelect}
                            className="absolute bottom-0 right-0 bg-[#CCFF00] text-slate-950 p-1.5 rounded-full hover:scale-110 transition-all shadow-lg border-2 border-black"
                            title="החלף תמונת פרופיל"
                          >
                            <CameraIcon className="w-3.5 h-3.5 text-slate-950" />
                          </button>
                        </div>

                        <div className="space-y-2 flex-1">
                          <button
                            type="button"
                            onClick={triggerProfileFileSelect}
                            className="w-full py-2 px-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <CameraIcon className="w-4 h-4 text-[#CCFF00]" />
                            <span>בחר קובץ פרופיל</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenCropForCurrent('profile')}
                            className="w-full py-1.5 px-3 bg-[#CCFF00]/10 hover:bg-[#CCFF00]/20 text-[#CCFF00] font-bold text-xs rounded-xl border border-[#CCFF00]/30 transition-all text-center cursor-pointer"
                          >
                            🖐️ הזז וגזור תמונה
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] text-gray-400 font-bold block">
                          או הדבק קישור (URL) לתמונת פרופיל:
                        </label>
                        <input
                          type="url"
                          value={profile.profileImage || ''}
                          onChange={(e) => setProfile({ ...profile, profileImage: e.target.value })}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#CCFF00]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* FORM FIELDS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  {/* 1. שם מלא */}
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-bold text-white mb-2">
                      1. שם מלא <span className="text-[#CCFF00]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="fullName"
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        placeholder="הכנס שם מלא"
                        className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-all text-sm font-medium"
                        required
                      />
                      <UserIcon className="w-5 h-5 text-slate-500 absolute left-3 top-3.5 pointer-events-none" />
                    </div>
                  </div>

                  {/* 2. גיל */}
                  <div>
                    <label htmlFor="age" className="block text-sm font-bold text-white mb-2">
                      2. גיל <span className="text-[#CCFF00]">*</span>
                    </label>
                    <input
                      type="number"
                      id="age"
                      min={4}
                      max={100}
                      value={profile.age}
                      onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                      placeholder="לדוגמה: 28"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-all text-sm font-medium"
                      required
                    />
                  </div>

                  {/* 3. יד משחק */}
                  <div>
                    <label htmlFor="playingHand" className="block text-sm font-bold text-white mb-2">
                      3. יד משחק <span className="text-[#CCFF00]">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="playingHand"
                        value={profile.playingHand}
                        onChange={(e) => setProfile({ ...profile, playingHand: e.target.value as any })}
                        className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-all text-sm font-medium appearance-none cursor-pointer"
                      >
                        <option value="ימין" className="bg-black text-white">✋ ימין (Right Handed)</option>
                        <option value="שמאל" className="bg-black text-white">🤚 שמאל (Left Handed / Lefty)</option>
                        <option value="שתי ידיים" className="bg-black text-white">👐 שתי ידיים (Ambidextrous / Two-Handed)</option>
                      </select>
                      <ChevronDownIcon className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                    </div>
                  </div>

                  {/* 4. שנות ניסיון */}
                  <div>
                    <label htmlFor="yearsExperience" className="block text-sm font-bold text-white mb-2">
                      4. שנות ניסיון בטניס
                    </label>
                    <input
                      type="number"
                      id="yearsExperience"
                      min={0}
                      max={70}
                      value={profile.yearsExperience}
                      onChange={(e) => setProfile({ ...profile, yearsExperience: e.target.value })}
                      placeholder="מספר שנות ניסיון"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-all text-sm font-medium"
                    />
                  </div>

                </div>

                {/* 5. רמת משחק - SLIDER 1 to 10 WITH VISUAL FEEDBACK */}
                <div className="bg-white/[0.05] border border-white/20 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label htmlFor="playingLevel" className="text-sm font-bold text-white">
                      5. רמת משחק (1 עד 10)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-black bg-[#CCFF00] text-slate-950 shadow-md`}>
                        רמה {profile.playingLevel} / 10
                      </span>
                      <span className="text-xs font-bold text-[#CCFF00]">
                        {levelInfo.title}
                      </span>
                    </div>
                  </div>

                  {/* Slider track */}
                  <div className="space-y-2">
                    <input
                      type="range"
                      id="playingLevel"
                      min={1}
                      max={10}
                      step={1}
                      value={profile.playingLevel}
                      onChange={(e) => setProfile({ ...profile, playingLevel: parseInt(e.target.value, 10) })}
                      className="w-full h-3 bg-black/60 rounded-lg appearance-none cursor-pointer accent-[#CCFF00] focus:outline-none"
                    />

                    {/* 1 to 10 Visual Step Indicators */}
                    <div className="grid grid-cols-10 gap-1 pt-1">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                        const isActive = num <= profile.playingLevel;
                        const isCurrent = num === profile.playingLevel;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setProfile({ ...profile, playingLevel: num })}
                            className={`h-2.5 rounded-full transition-all duration-300 ${
                              isCurrent
                                ? 'bg-[#CCFF00] ring-2 ring-[#CCFF00]/50 scale-105'
                                : isActive
                                ? 'bg-[#CCFF00]/80'
                                : 'bg-white/10 hover:bg-white/20'
                            }`}
                            title={`רמה ${num}`}
                          />
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[11px] font-bold text-[#8892a4] pt-1">
                      <span>1 - מתחיל לגמרי</span>
                      <span>5 - מתקדם</span>
                      <span>10 - מקצוען / סבב</span>
                    </div>
                  </div>
                </div>

                {/* 6. סגנון משחק */}
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-white">
                    6. סגנון משחק מועדף
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { value: 'בייסליינר', label: 'בייסליינר', desc: 'שליטה בקו האחורי', icon: '🎾' },
                      { value: 'נט פלייר', label: 'נט פלייר', desc: 'סרב ו-וולי ליד הרשת', icon: '🥅' },
                      { value: 'כל המגרש', label: 'כל המגרש', desc: 'משחק גמיש ומגוון', icon: '⚡' },
                      { value: 'אגרסיבי', label: 'אגרסיבי', desc: 'חבטות עוצמתיות לניצחון', icon: '💥' },
                    ].map((style) => {
                      const isSelected = profile.playingStyle === style.value;
                      return (
                        <button
                          key={style.value}
                          type="button"
                          onClick={() => setProfile({ ...profile, playingStyle: style.value as any })}
                          className={`p-3.5 rounded-2xl border text-right transition-all duration-200 flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#CCFF00] border-white/40 text-slate-950 ring-2 ring-[#CCFF00] shadow-[0_0_20px_rgba(204,255,0,0.3)] font-black'
                              : 'bg-white/[0.05] border-white/20 text-slate-300 hover:border-white/40 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className="text-base">{style.icon}</span>
                            {isSelected && <CheckIcon className="w-4 h-4 text-slate-950" />}
                          </div>
                          <div>
                            <span className={`block text-sm font-bold ${isSelected ? 'text-slate-950' : 'text-white'}`}>{style.label}</span>
                            <span className={`text-[11px] ${isSelected ? 'text-slate-900 font-medium' : 'text-[#8892a4]'}`}>{style.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 7. חבטה אהובה */}
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-white">
                    7. חבטה אהובה
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { value: 'פורהנד', label: 'פורהנד (Forehand)', icon: '🎾' },
                      { value: 'בקהנד', label: 'בקהנד (Backhand)', icon: '⚡' },
                      { value: 'סרב', label: 'סרב (Serve)', icon: '🚀' },
                      { value: 'וולי', label: 'וולי (Volley)', icon: '🥅' },
                      { value: 'סמאש', label: 'סמאש (Smash)', icon: '💥' },
                      { value: 'סלייס', label: 'סלייס (Slice)', icon: '🗡️' },
                      { value: 'דרופ שוט', label: 'דרופ שוט (Drop Shot)', icon: '🎯' },
                    ].map((shot) => {
                      const isSelected = profile.favoriteShot === shot.value;
                      return (
                        <button
                          key={shot.value}
                          type="button"
                          onClick={() => setProfile({ ...profile, favoriteShot: shot.value as any })}
                          className={`px-4 py-2.5 rounded-full border text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                            isSelected
                              ? 'bg-[#CCFF00] border-white/40 text-slate-950 shadow-[0_0_20px_rgba(204,255,0,0.35)] font-black'
                              : 'bg-white/[0.05] border-white/20 text-slate-300 hover:border-white/40 hover:text-white'
                          }`}
                        >
                          <span>{shot.icon}</span>
                          <span>{shot.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 8. משטח מועדף */}
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-white">
                    8. משטח מועדף
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { value: 'קשה', label: 'קשה (Hard Court)', color: 'border-cyan-500/40 bg-cyan-950/30 text-cyan-300' },
                      { value: 'חימר', label: 'חימר (Clay Court)', color: 'border-orange-500/40 bg-orange-950/30 text-orange-300' },
                      { value: 'דשא', label: 'דשא (Grass Court)', color: 'border-lime-500/40 bg-lime-950/30 text-lime-300' },
                    ].map((surface) => {
                      const isSelected = profile.preferredSurface === surface.value;
                      return (
                        <button
                          key={surface.value}
                          type="button"
                          onClick={() => setProfile({ ...profile, preferredSurface: surface.value as any })}
                          className={`p-3 rounded-2xl border text-center font-bold text-xs sm:text-sm transition-all duration-200 ${
                            isSelected
                              ? 'bg-[#CCFF00] border-white/40 text-slate-950 shadow-lg font-black'
                              : `${surface.color} hover:border-slate-500`
                          }`}
                        >
                          {surface.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 9. המחבט שלי */}
                <div className="space-y-2">
                  <label htmlFor="racketUsed" className="block text-sm font-bold text-white">
                    9. המחבט שלי
                  </label>
                  <input
                    type="text"
                    id="racketUsed"
                    value={profile.racketUsed}
                    onChange={(e) => setProfile({ ...profile, racketUsed: e.target.value })}
                    placeholder="לדוגמה: Babolat Pure Drive 2024"
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-all text-sm font-medium"
                  />
                  {/* Quick Racket Suggestion Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[11px] text-[#8892a4] font-semibold flex items-center gap-1">
                      הצעות פופולריות:
                    </span>
                    {POPULAR_RACKETS.slice(0, 5).map((racket) => (
                      <button
                        key={racket}
                        type="button"
                        onClick={() => setProfile({ ...profile, racketUsed: racket })}
                        className="text-[11px] bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-white/20 transition-colors"
                      >
                        {racket}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 10. שחקן אהוב - SMART AUTOCOMPLETE DROPDOWN */}
                <div className="space-y-2 relative" ref={dropdownRef}>
                  <label htmlFor="favoritePlayer" className="block text-sm font-bold text-white">
                    10. שחקן / שחקנית אהובים (חיפוש מתקדם מה-ATP & WTA)
                  </label>

                  <div className="relative">
                    <input
                      type="text"
                      id="favoritePlayer"
                      value={isPlayerDropdownOpen ? playerSearchQuery : profile.favoritePlayer}
                      onFocus={() => {
                        setIsPlayerDropdownOpen(true);
                        setPlayerSearchQuery('');
                      }}
                      onChange={(e) => {
                        setPlayerSearchQuery(e.target.value);
                        setProfile({ ...profile, favoritePlayer: e.target.value });
                        if (!isPlayerDropdownOpen) setIsPlayerDropdownOpen(true);
                      }}
                      placeholder="התחל להקליד שם שחקן בעברית או באנגלית..."
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-500 focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-all text-sm font-medium"
                    />
                    <SearchIcon className="w-5 h-5 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                  </div>

                  {/* Autocomplete Animated Dropdown */}
                  <AnimatePresence>
                    {isPlayerDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="absolute z-50 right-0 left-0 mt-1 max-h-64 overflow-y-auto bg-black/90 backdrop-blur-2xl border border-white/30 rounded-2xl shadow-2xl divide-y divide-white/10 custom-scrollbar"
                      >
                        <div className="p-2 bg-black/95 sticky top-0 border-b border-white/20 text-[11px] font-bold text-[#8892a4] flex justify-between items-center px-3">
                          <span>נמצאו {filteredPlayers.length} שחקנים בסבב</span>
                          <span>לחץ לבחירה</span>
                        </div>

                        {filteredPlayers.length === 0 ? (
                          <div className="p-4 text-center text-sm text-[#8892a4]">
                            לא נמצא שחקן תואם. מזין שחקן באופן חופשי: <span className="text-[#CCFF00] font-bold">"{playerSearchQuery}"</span>
                          </div>
                        ) : (
                          filteredPlayers.map((player) => (
                            <button
                              key={player.id}
                              type="button"
                              onClick={() => selectPlayer(player)}
                              className="w-full px-4 py-2.5 text-right flex items-center justify-between hover:bg-white/10 text-slate-200 hover:text-white transition-colors text-sm group"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="text-lg">{player.countryFlag}</span>
                                <div>
                                  <span className="font-bold block text-white group-hover:text-[#CCFF00] transition-colors">
                                    {player.nameHebrew}
                                  </span>
                                  <span className="text-xs text-[#8892a4]">
                                    {player.nameEnglish}
                                  </span>
                                </div>
                              </div>

                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                player.tour === 'ATP' 
                                  ? 'bg-cyan-950/80 text-cyan-300 border-cyan-800/60' 
                                  : 'bg-purple-950/80 text-purple-300 border-purple-800/60'
                              }`}>
                                {player.tour}
                              </span>
                            </button>
                          ))
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* SAVE BUTTON AT BOTTOM */}
                <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
                  <button
                    type="submit"
                    disabled={saveStatus === 'saving'}
                    className="w-full sm:w-auto px-10 py-3.5 text-base font-black text-slate-950 bg-[#CCFF00] hover:brightness-110 rounded-full transition-all duration-300 shadow-[0_0_30px_rgba(204,255,0,0.4)] border border-white/40 transform hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 cursor-pointer"
                  >
                    {saveStatus === 'saving' ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>שומר פרופיל מעודכן...</span>
                      </>
                    ) : saveStatus === 'success' ? (
                      <>
                        <CheckIcon className="w-6 h-6 text-slate-950" />
                        <span>הפרופיל נשמר! עובר לתצוגת כרטיס... 🎾</span>
                      </>
                    ) : (
                      <span>שמור פרופיל ועבור לכרטיס שחקן</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('view')}
                    className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-full border border-white/15 transition-all duration-300 cursor-pointer"
                  >
                    ביטול וחזרה לכרטיס
                  </button>
                </div>

              </motion.form>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* Interactive Image Position & Crop Modal */}
      <ImageCropModal
        isOpen={isCropModalOpen}
        imageSrc={tempImageForCrop || ''}
        onClose={() => setIsCropModalOpen(false)}
        onConfirm={handleCroppedImageConfirm}
      />

      {/* 📬 INBOX MESSAGES MODAL (תיבת דואר נכנסת) */}
      <AnimatePresence>
        {isInboxOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-lg animate-fade-in" dir="rtl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-slate-950 border border-[#CCFF00]/40 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[88vh]"
            >
              {/* Modal Top Header */}
              <div className="px-5 py-4 bg-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#CCFF00]/15 border border-[#CCFF00]/40 rounded-2xl text-[#CCFF00]">
                    <Inbox className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <span>תיבת דואר נכנסת (Inbox)</span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 bg-rose-500 text-white font-black text-[10px] rounded-full animate-pulse">
                          {unreadCount} חדשות
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-gray-400">הודעות, עדכוני מאמן ופניות שחקנים בקהילה</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {inboxMessages.length > 0 && (
                    <button
                      onClick={handleClearAllInboxMessages}
                      className="flex items-center gap-1 px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 border border-rose-500/30 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      title="רוקן ומחק את כל ההודעות בתיבה"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>רוקן תיבה ({inboxMessages.length})</span>
                    </button>
                  )}
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-xs text-white font-bold rounded-xl transition-all cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-[#CCFF00]" />
                      <span>סמן הכל כנקרא</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsInboxOpen(false);
                      setSelectedInboxMessage(null);
                    }}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Filter Sub-header */}
              {!selectedInboxMessage && (
                <div className="px-5 py-2.5 bg-slate-900/50 border-b border-white/10 flex items-center justify-between text-xs shrink-0">
                  <span className="font-black text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#CCFF00]" />
                    <span>כל ההודעות בתיבה</span>
                  </span>
                  <span className="text-gray-400 font-bold">
                    סה"כ: <strong className="text-white">{inboxMessages.length}</strong> {unreadCount > 0 && <span className="text-rose-400 font-black">({unreadCount} חדשות)</span>}
                  </span>
                </div>
              )}

              {/* Modal Body Content */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
                {selectedInboxMessage ? (
                  /* SINGLE EXPANDED MESSAGE DETAILED VIEW */
                  <div className="space-y-5 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <button
                        onClick={() => setSelectedInboxMessage(null)}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        ← חזרה לרשימת ההודעות
                      </button>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3.5 h-3.5 text-[#CCFF00]" />
                        <span>נשלח: <strong className="text-white">{selectedInboxMessage.timestamp}</strong></span>
                      </div>
                    </div>

                    {/* Sender Profile Header */}
                    <div className="bg-slate-900 p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={selectedInboxMessage.senderAvatar}
                          alt={selectedInboxMessage.senderName}
                          className="w-12 h-12 rounded-xl object-cover border-2 border-[#CCFF00]"
                        />
                        <div>
                          <h4 className="text-base font-black text-white">{selectedInboxMessage.senderName}</h4>
                          <span className="text-xs text-[#CCFF00] font-semibold">{selectedInboxMessage.senderRole}</span>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full ${
                        selectedInboxMessage.type === 'coach'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : selectedInboxMessage.type === 'system'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}>
                        {selectedInboxMessage.type === 'coach' ? 'מאמן ראשי' : selectedInboxMessage.type === 'system' ? 'מערכת' : 'פניית שחקן'}
                      </span>
                    </div>

                    {/* Message Body */}
                    <div className="bg-black/60 p-5 rounded-2xl border border-white/15 space-y-3">
                      <h3 className="text-lg font-black text-[#CCFF00]">{selectedInboxMessage.title}</h3>
                      <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-line">
                        {selectedInboxMessage.content}
                      </p>
                    </div>

                    {/* Action Footer Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => {
                            openLiveChat({
                              name: selectedInboxMessage.senderName,
                              avatar: selectedInboxMessage.senderAvatar,
                              role: selectedInboxMessage.senderRole,
                              phone: selectedInboxMessage.senderPhone,
                            });
                          }}
                          className="px-4 py-2 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(204,255,0,0.3)] hover:scale-105"
                        >
                          <MessageSquare className="w-4 h-4 text-slate-950" />
                          <span>💬 פתח צ'אט התכתבות ישיר</span>
                        </button>

                        {selectedInboxMessage.senderPhone && (
                          <a
                            href={`https://wa.me/972${selectedInboxMessage.senderPhone.replace(/^0/, '')}?text=${encodeURIComponent(`היי ${selectedInboxMessage.senderName}, ראיתי את ההודעה שלך באפליקציה: "${selectedInboxMessage.title}"`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-lg"
                          >
                            <span>WhatsApp</span>
                          </a>
                        )}
                        <button
                          onClick={() => markMessageAsRead(selectedInboxMessage.id)}
                          className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCheck className="w-4 h-4 text-[#CCFF00]" />
                          <span>סמן כנקרא</span>
                        </button>
                      </div>

                      <button
                        onClick={() => deleteMessage(selectedInboxMessage.id)}
                        className="px-3 py-2 bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 border border-rose-500/30 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>מחק</span>
                      </button>
                    </div>
                  </div>
                ) : filteredInboxMessages.length === 0 ? (
                  /* EMPTY STATE */
                  <div className="py-12 text-center space-y-3">
                    <Inbox className="w-12 h-12 text-gray-600 mx-auto" />
                    <h4 className="text-base font-black text-white">אין הודעות בתיבת הדואר</h4>
                    <p className="text-xs text-gray-400">הודעות חדשות ממאמנים ושחקנים יופיעו כאן בזמן אמת</p>
                  </div>
                ) : (
                  /* INBOX MESSAGE LIST */
                  <div className="space-y-3">
                    {filteredInboxMessages.map((msg) => (
                      <div
                        key={msg.id}
                        onClick={() => {
                          markMessageAsRead(msg.id);
                          setSelectedInboxMessage(msg);
                        }}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 group relative overflow-hidden ${
                          !msg.isRead
                            ? 'bg-slate-900/90 border-[#CCFF00]/50 shadow-[0_0_15px_rgba(204,255,0,0.15)] hover:border-[#CCFF00]'
                            : 'bg-slate-900/40 border-white/10 hover:border-white/25 hover:bg-slate-900/70'
                        }`}
                      >
                        {/* Unread Glowing Border Stripe */}
                        {!msg.isRead && (
                          <div className="absolute top-0 bottom-0 right-0 w-1.5 bg-[#CCFF00]" />
                        )}

                        <img
                          src={msg.senderAvatar}
                          alt={msg.senderName}
                          className="w-11 h-11 rounded-xl object-cover border border-white/20 shrink-0"
                        />

                        <div className="flex-1 min-w-0 text-right space-y-1">
                          {/* Row 1: Sender Name + Timestamp (מתי) */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-black text-white truncate group-hover:text-[#CCFF00] transition-colors">
                                {msg.senderName}
                              </h4>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-gray-300 shrink-0">
                                {msg.senderRole}
                              </span>
                            </div>

                            <span className="text-[11px] font-bold text-gray-400 shrink-0 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#CCFF00]" />
                              <span>{msg.timestamp}</span>
                            </span>
                          </div>

                          {/* Row 2: Message Title */}
                          <h5 className="text-xs font-bold text-slate-200 truncate">
                            {msg.title}
                          </h5>

                          {/* Row 3: Message Text Preview Snippet */}
                          <p className="text-xs text-gray-400 line-clamp-1">
                            {msg.content}
                          </p>

                          {/* Row 4: Action Badges */}
                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-[#CCFF00] flex items-center gap-1 group-hover:translate-x-[-4px] transition-transform">
                                <span>צפה בהודעה</span>
                                <span>←</span>
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openLiveChat({
                                    name: msg.senderName,
                                    avatar: msg.senderAvatar,
                                    role: msg.senderRole,
                                    phone: msg.senderPhone,
                                  });
                                }}
                                className="px-2 py-0.5 bg-[#CCFF00]/20 hover:bg-[#CCFF00] text-[#CCFF00] hover:text-slate-950 border border-[#CCFF00]/40 text-[10px] font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <span>💬 פתח צ'אט</span>
                              </button>
                            </div>

                            {!msg.isRead && (
                              <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-black rounded-full">
                                חדש!
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3.5 bg-slate-900 border-t border-white/10 flex items-center justify-between text-xs text-gray-400 shrink-0">
                <span>סה"כ הודעות: <strong className="text-white">{inboxMessages.length}</strong></span>
                <button
                  onClick={() => {
                    setIsInboxOpen(false);
                    setSelectedInboxMessage(null);
                  }}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all cursor-pointer"
                >
                  סגור תיבה
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 🎾 MODAL 1: NEW MATCH SCHEDULER & PLAYER SEARCH MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isScheduleMatchModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-xl bg-slate-900 border-2 border-[#CCFF00]/50 rounded-3xl p-5 sm:p-6 shadow-[0_25px_90px_rgba(0,0,0,0.95)] space-y-5 text-right relative overflow-hidden max-h-[92vh] flex flex-col"
              dir="rtl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                <div className="flex items-center gap-3 text-white">
                  <div className="p-2.5 bg-[#CCFF00]/20 rounded-2xl text-[#CCFF00] border border-[#CCFF00]/30 shadow-[0_0_15px_rgba(204,255,0,0.2)]">
                    <Swords className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                      <span>חיפוש יריב ותאום משחק טניס</span>
                      <span className="text-xs bg-[#CCFF00] text-slate-950 px-2 py-0.5 rounded-full font-bold">חדש</span>
                    </h2>
                    <p className="text-xs text-gray-400">חפש שחקן בקהילה, בחר תאריך ומיקום מגרש, וצא לחבוט!</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsScheduleMatchModalOpen(false)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content - Scrollable */}
              <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-1">
                {/* 1. PLAYER SEARCH & SELECTION SECTION */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                      <Search className="w-3.5 h-3.5 text-[#CCFF00]" />
                      <span>חפש יריב בקהילה למשחק:</span>
                    </label>
                    {isOpponentSelected && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpponentSelected(false);
                          setMatchSearchQuery('');
                        }}
                        className="text-[11px] text-[#CCFF00] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Search className="w-3 h-3" />
                        <span>חפש יריב אחר</span>
                      </button>
                    )}
                  </div>

                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={matchSearchQuery}
                      onChange={(e) => {
                        setMatchSearchQuery(e.target.value);
                        setIsOpponentSelected(false);
                      }}
                      onFocus={() => setIsOpponentSelected(false)}
                      className="w-full bg-black/60 border border-white/20 rounded-xl pr-10 pl-9 py-2.5 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00] placeholder-gray-500"
                      placeholder="חפש לפי שם שחקן, עיר או דירוג (לדוגמה: אלון, יבנה, NTRP 4.0)..."
                    />
                    {matchSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setMatchSearchQuery('')}
                        className="absolute left-3 top-3 text-gray-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* SEARCH RESULTS DROPDOWN / LIST */}
                  {!isOpponentSelected && (
                    <div className="bg-slate-950/90 border border-white/15 rounded-2xl p-2 max-h-52 overflow-y-auto space-y-1.5 custom-scrollbar shadow-xl">
                      {(() => {
                        // Gather candidate players
                        const communitySaved: any[] = (() => {
                          try {
                            return JSON.parse(localStorage.getItem('arik_community_players') || '[]');
                          } catch {
                            return [];
                          }
                        })();

                        const defaultCandidates = [
                          { name: 'מאמן אריק מנדלבאום', avatar: 'https://res.cloudinary.com/dgajzjnvr/image/upload/v1785152135/ChatGPT_Image_Jul_27_2026_at_02_35_13_PM_xxbvuq.png', level: 'מאמן ראשי', city: 'יבנה', phone: '0549827437' },
                        ];

                        // Combine unique
                        const combinedMap = new Map();
                        defaultCandidates.forEach(p => combinedMap.set(p.name, p));
                        communitySaved.forEach((p: any) => {
                          if (p.name) {
                            combinedMap.set(p.name, {
                              name: p.name,
                              avatar: p.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
                              level: p.level || 'NTRP 4.0',
                              city: p.city || 'ישראל',
                              phone: p.phone || '0549827437',
                            });
                          }
                        });

                        const allList = Array.from(combinedMap.values());
                        const q = matchSearchQuery.trim().toLowerCase();
                        const filtered = q
                          ? allList.filter(p => p.name.toLowerCase().includes(q) || (p.city && p.city.toLowerCase().includes(q)) || (p.level && p.level.toLowerCase().includes(q)))
                          : allList;

                        return (
                          <>
                            {filtered.length > 0 ? (
                              filtered.map((player) => (
                                <button
                                  key={player.name}
                                  type="button"
                                  onClick={() => {
                                    setNewMatchOpponent(player.name);
                                    setSelectedOpponentAvatar(player.avatar);
                                    setSelectedOpponentLevel(player.level);
                                    setSelectedOpponentPhone(player.phone);
                                    setIsOpponentSelected(true);
                                    setMatchSearchQuery('');
                                  }}
                                  className="w-full p-2 hover:bg-white/10 rounded-xl flex items-center justify-between text-right transition-all cursor-pointer group border border-transparent hover:border-[#CCFF00]/40"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <img
                                      src={player.avatar}
                                      alt={player.name}
                                      className="w-9 h-9 rounded-xl object-cover border border-[#CCFF00]/40 shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-white truncate group-hover:text-[#CCFF00]">
                                        {player.name}
                                      </div>
                                      <div className="text-[10px] text-gray-400 flex items-center gap-1.5 truncate">
                                        <span className="text-[#CCFF00] font-semibold">{player.level}</span>
                                        <span>•</span>
                                        <span>{player.city}</span>
                                      </div>
                                    </div>
                                  </div>

                                  <span className="px-2.5 py-1 bg-[#CCFF00]/20 text-[#CCFF00] font-bold text-[11px] rounded-lg group-hover:bg-[#CCFF00] group-hover:text-slate-950 transition-all shrink-0">
                                    בחר יריב 🎾
                                  </span>
                                </button>
                              ))
                            ) : null}

                            {/* Custom name option if typing new search */}
                            {matchSearchQuery.trim() && (
                              <button
                                type="button"
                                onClick={() => {
                                  setNewMatchOpponent(matchSearchQuery.trim());
                                  setSelectedOpponentAvatar('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');
                                  setSelectedOpponentLevel('NTRP 4.0');
                                  setSelectedOpponentPhone('0549827437');
                                  setIsOpponentSelected(true);
                                  setMatchSearchQuery('');
                                }}
                                className="w-full p-2.5 bg-[#CCFF00]/10 hover:bg-[#CCFF00]/20 border border-[#CCFF00]/40 text-[#CCFF00] rounded-xl font-bold text-xs flex items-center justify-between transition-all cursor-pointer"
                              >
                                <span>➕ קבע משחק מול "{matchSearchQuery.trim()}" (איש קשר חדש)</span>
                                <UserCheck className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {/* SELECTED OPPONENT BADGE */}
                  {isOpponentSelected && newMatchOpponent && (
                    <div className="p-3 bg-gradient-to-r from-slate-950 to-slate-900 border-2 border-[#CCFF00]/60 rounded-2xl flex items-center justify-between shadow-lg">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={selectedOpponentAvatar}
                            alt={newMatchOpponent}
                            className="w-12 h-12 rounded-2xl object-cover border-2 border-[#CCFF00] shadow-md"
                          />
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#CCFF00] text-slate-950 rounded-full flex items-center justify-center text-[10px] font-black">
                            ✓
                          </span>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#CCFF00] font-bold uppercase tracking-wider">יריב נבחר למשחק</div>
                          <h3 className="text-sm font-black text-white">{newMatchOpponent}</h3>
                          <div className="text-[11px] text-gray-400 font-medium">
                            דירוג: <strong className="text-white">{selectedOpponentLevel}</strong>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setIsOpponentSelected(false);
                          setMatchSearchQuery('');
                        }}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer border border-white/10"
                      >
                        החלף יריב
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. MATCH DETAILS FORM */}
                <form id="match-schedule-form" onSubmit={handleCreateNewMatch} className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-300 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#CCFF00]" />
                        <span>תאריך המשחק:</span>
                      </label>
                      <input
                        type="date"
                        value={newMatchDate}
                        onChange={(e) => setNewMatchDate(e.target.value)}
                        required
                        className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-300 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#CCFF00]" />
                        <span>שעת התחלה:</span>
                      </label>
                      <input
                        type="time"
                        value={newMatchTime}
                        onChange={(e) => setNewMatchTime(e.target.value)}
                        required
                        className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#CCFF00]" />
                      <span>מיקום המגרש:</span>
                    </label>
                    <input
                      type="text"
                      value={newMatchCourt}
                      onChange={(e) => setNewMatchCourt(e.target.value)}
                      required
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00]"
                      placeholder="לדוגמה: מגרש מרכזי יבנה (משטח קשה)"
                    />

                    {/* Quick Court Presets */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[11px]">
                      <span className="text-gray-400 font-semibold">מגרשים נפוצים:</span>
                      {[
                        'מגרשי הטניס יבנה (משטח קשה)',
                        'קלאב יבנה - מגרש 1',
                        'מרכז הטניס רחובות',
                        'קאנטרי ראשון לציון',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setNewMatchCourt(preset)}
                          className="px-2 py-0.5 bg-white/10 hover:bg-[#CCFF00] hover:text-slate-950 text-gray-300 rounded-lg text-[10px] font-semibold transition-all cursor-pointer border border-white/10"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 bg-[#CCFF00]/10 border border-[#CCFF00]/30 rounded-2xl text-[11px] text-[#CCFF00] space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>דיווח תוצאות וצבירת ניקוד:</span>
                    </p>
                    <p className="text-gray-300">
                      עם סיום המשחק במגרש, לחץ על "דיווח תוצאה" בכרטיס המשחק. המנצח יקבל באופן מיידי <strong>+50 נקודות</strong> לדירוג האישי!
                    </p>
                  </div>
                </form>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center gap-3 pt-3 border-t border-white/10 shrink-0">
                <button
                  type="submit"
                  form="match-schedule-form"
                  className="flex-1 py-3.5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-sm rounded-2xl transition-all cursor-pointer shadow-[0_0_25px_rgba(204,255,0,0.4)] hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                >
                  <Swords className="w-4 h-4" />
                  <span>קבע משחק והזמן יריב 🎾</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsScheduleMatchModalOpen(false)}
                  className="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-2xl transition-all cursor-pointer"
                >
                  ביטול
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 🏆 MODAL 2: REPORT MATCH WINNER MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {reportingMatch && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-slate-900 border-2 border-[#CCFF00] rounded-3xl p-6 shadow-[0_30px_90px_rgba(0,0,0,0.95)] space-y-6 text-center relative overflow-hidden"
              dir="rtl"
            >
              <div className="w-16 h-16 bg-[#CCFF00]/20 border-2 border-[#CCFF00] rounded-full flex items-center justify-center text-[#CCFF00] mx-auto shadow-[0_0_30px_#CCFF00]">
                <Trophy className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-white">דיווח תוצאת משחק 🏆</h3>
                <p className="text-xs text-gray-300">
                  מי ניצח במשחק המתואם מול <strong className="text-white font-bold">{reportingMatch.opponentName}</strong>?
                </p>
                <p className="text-[11px] text-[#CCFF00] font-semibold bg-[#CCFF00]/10 py-1 px-3 rounded-full inline-block">
                  תאריך: {reportingMatch.date} • {reportingMatch.time}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {/* Option 1: User Won */}
                <button
                  type="button"
                  onClick={() => handleReportWinner(reportingMatch.id, 'me')}
                  className="w-full p-4 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 rounded-2xl font-black text-sm flex items-center justify-between transition-all cursor-pointer shadow-[0_0_25px_rgba(204,255,0,0.4)] hover:scale-[1.03] active:scale-95"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-slate-950 rounded-xl flex items-center justify-center text-[#CCFF00]">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div className="text-right">
                      <div className="font-black">אני ניצחתי במשחק! 🥇</div>
                      <div className="text-[11px] text-slate-800 font-bold">קבל +50 נקודות לדירוג האישי</div>
                    </div>
                  </div>
                  <CheckCircle2 className="w-6 h-6 stroke-[3]" />
                </button>

                {/* Option 2: Opponent Won */}
                <button
                  type="button"
                  onClick={() => handleReportWinner(reportingMatch.id, 'opponent')}
                  className="w-full p-3.5 bg-black/60 hover:bg-black/90 border border-white/20 text-gray-300 hover:text-white rounded-2xl font-bold text-xs flex items-center justify-between transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={reportingMatch.opponentAvatar}
                      alt={reportingMatch.opponentName}
                      className="w-8 h-8 rounded-lg object-cover border border-white/20"
                    />
                    <div className="text-right">
                      <div>{reportingMatch.opponentName} ניצח/ה 🥈</div>
                      <div className="text-[10px] text-gray-400">המשחק יירשם כהושלם</div>
                    </div>
                  </div>
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setReportingMatch(null)}
                  className="text-xs text-gray-400 hover:text-white font-bold underline cursor-pointer"
                >
                  סגור ללא דיווח
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 🎉 MODAL 3: WINNER CELEBRATION OVERLAY */}
      {/* ========================================================= */}
      <AnimatePresence>
        {winnerCelebration && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-2xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.5, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="w-full max-w-sm bg-gradient-to-b from-slate-900 to-black border-4 border-[#CCFF00] rounded-3xl p-6 sm:p-8 shadow-[0_0_100px_#CCFF00] space-y-6 text-center relative overflow-hidden"
              dir="rtl"
            >
              {/* Background Sparkles */}
              <div className="absolute top-2 left-2 text-[#CCFF00] opacity-30 animate-ping">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="absolute bottom-2 right-2 text-[#CCFF00] opacity-30 animate-pulse">
                <PartyPopper className="w-8 h-8" />
              </div>

              <div className="relative z-10 space-y-4">
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-20 h-20 bg-[#CCFF00] rounded-full flex items-center justify-center text-slate-950 mx-auto shadow-[0_0_50px_#CCFF00]"
                >
                  <Trophy className="w-12 h-12 stroke-[2.5]" />
                </motion.div>

                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-white flex items-center justify-center gap-2">
                    <span>ברכות על הניצחון!</span>
                    <PartyPopper className="w-6 h-6 text-[#CCFF00]" />
                  </h2>
                  <p className="text-xs text-gray-300">
                    ניצחת במשחק מול <strong className="text-white font-bold">{winnerCelebration.opponentName}</strong>!
                  </p>
                </div>

                {/* Points Award Card */}
                <div className="p-4 bg-[#CCFF00]/15 border-2 border-[#CCFF00] rounded-2xl space-y-1 shadow-inner">
                  <span className="text-xs font-bold text-[#CCFF00]">נוספו לכרטיס השחקן שלך:</span>
                  <div className="text-3xl font-black text-[#CCFF00] tracking-wider animate-bounce">
                    +50 נקודות 🏆
                  </div>
                  <div className="text-[11px] text-gray-300 pt-1">
                    סך הכל ניקוד עכשיו: <strong className="text-white font-black">{winnerCelebration.totalPoints}</strong> נקודות
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => setWinnerCelebration(null)}
                    className="w-full py-3.5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-sm rounded-2xl transition-all cursor-pointer shadow-[0_0_30px_rgba(204,255,0,0.5)] hover:scale-105"
                  >
                    יש! המשך לאפליקציה 🎾
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWinnerCelebration(null);
                      setIsInboxOpen(true);
                    }}
                    className="w-full py-2 bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    צפה באישור בתיבת הדואר
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 💬 MODAL 4: LIVE INTERACTIVE CHAT CONVERSATION MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {activeChatPartner && (
          <div className="fixed inset-0 z-[140] flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-slate-900 border-2 border-[#CCFF00]/50 rounded-3xl shadow-[0_30px_90px_rgba(0,0,0,0.95)] flex flex-col h-[580px] max-h-[90vh] overflow-hidden relative"
              dir="rtl"
            >
              {/* Chat Header */}
              <div className="p-4 bg-black/70 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={activeChatPartner.avatar}
                      alt={activeChatPartner.name}
                      className="w-11 h-11 rounded-xl object-cover border-2 border-[#CCFF00]"
                    />
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-black text-white flex items-center gap-2 truncate">
                      <span className="truncate">{activeChatPartner.name}</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold shrink-0">
                        🟢 מחובר/ת עכשיו
                      </span>
                    </h3>
                    <p className="text-xs text-[#CCFF00] font-semibold truncate">{activeChatPartner.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setIsChatPartnerSelectorOpen(true)}
                    className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1 border border-white/10"
                    title="החלף איש קשר לשיחה"
                  >
                    <User className="w-3.5 h-3.5 text-[#CCFF00]" />
                    <span className="hidden sm:inline">החלף איש קשר</span>
                  </button>

                  <button
                    onClick={() => {
                      setNewMatchOpponent(activeChatPartner.name);
                      setIsScheduleMatchModalOpen(true);
                    }}
                    className="px-3 py-1.5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-[0_0_12px_rgba(204,255,0,0.3)]"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">תאם משחק 🎾</span>
                  </button>

                  <button
                    onClick={() => setActiveChatPartner(null)}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Chat Messages Body */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar bg-slate-950/70">
                {liveChatMessages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gray-400">
                    התחל התכתבות ישירה בלייב מול {activeChatPartner.name}...
                  </div>
                ) : (
                  liveChatMessages.map((msg) => {
                    const isMe = msg.sender === 'me';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}
                      >
                        <div
                          className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed ${
                            isMe
                              ? 'bg-[#CCFF00] text-slate-950 font-bold rounded-tr-none shadow-[0_4px_20px_rgba(204,255,0,0.2)]'
                              : 'bg-slate-800 border border-white/10 text-white rounded-tl-none shadow-md'
                          }`}
                        >
                          {!isMe && (
                            <div className="text-[10px] font-black text-[#CCFF00] mb-1">
                              {activeChatPartner.name}
                            </div>
                          )}
                          <p className="whitespace-pre-line">{msg.text}</p>
                          <div
                            className={`text-[9px] mt-1 text-left ${
                              isMe ? 'text-slate-800 font-semibold' : 'text-gray-400'
                            }`}
                          >
                            {msg.time}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={liveChatBottomRef} />
              </div>

              {/* Quick Preset Buttons */}
              <div className="px-3 py-2 bg-black/60 border-t border-white/10 flex items-center gap-1.5 overflow-x-auto text-[11px] shrink-0 custom-scrollbar">
                <span className="text-gray-400 font-bold shrink-0">הודעה מהירה:</span>
                {[
                  'בוא נתאם משחק טניס 🎾',
                  'באיזה שעה אתה פנוי להתאמן? ⏰',
                  'באיזה מגרש תעדיף לחבוט? 📍',
                  'מעולה, נתראה במגרש! 🏆',
                ].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => handleSendLiveChatMessage(undefined, preset)}
                    className="px-2.5 py-1 bg-white/10 hover:bg-[#CCFF00] hover:text-slate-950 text-gray-200 font-semibold rounded-lg whitespace-nowrap transition-all cursor-pointer border border-white/10 shrink-0"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {/* Chat Footer Input */}
              <form
                onSubmit={(e) => handleSendLiveChatMessage(e)}
                className="p-3 bg-slate-900 border-t border-white/10 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={liveChatInput}
                  onChange={(e) => setLiveChatInput(e.target.value)}
                  placeholder={`כתוב הודעה ל-${activeChatPartner.name}...`}
                  className="flex-1 bg-black/60 border border-white/20 rounded-xl px-4 py-2.5 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00]"
                />
                <button
                  type="submit"
                  disabled={!liveChatInput.trim()}
                  className="px-4 py-2.5 bg-[#CCFF00] disabled:opacity-40 hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-md"
                >
                  <Send className="w-4 h-4 stroke-[2.5]" />
                  <span>שלח</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 💬 MODAL: CONTACT SELECTOR FOR SENDING MESSAGE & CHAT */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isChatPartnerSelectorOpen && (
          <div className="fixed inset-0 z-[135] flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-lg bg-slate-900 border-2 border-[#CCFF00]/50 rounded-3xl p-5 sm:p-6 shadow-[0_25px_90px_rgba(0,0,0,0.95)] space-y-4 text-right relative overflow-hidden max-h-[90vh] flex flex-col"
              dir="rtl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#CCFF00]/20 rounded-2xl text-[#CCFF00] border border-[#CCFF00]/30 shadow-[0_0_15px_rgba(204,255,0,0.2)]">
                    <MessageSquare className="w-6 h-6 fill-[#CCFF00]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                      <span>שליחת הודעה וצ'אט בלייב</span>
                      <span className="text-xs bg-[#CCFF00] text-slate-950 px-2 py-0.5 rounded-full font-bold">זמין עכשיו</span>
                    </h2>
                    <p className="text-xs text-gray-400">בחר איש קשר או שחקן במועדון כדי להתרענן בהודעה מהירה או לתאם אימון</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsChatPartnerSelectorOpen(false)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative shrink-0">
                <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  className="w-full bg-black/60 border border-white/20 rounded-xl pr-10 pl-9 py-2.5 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00] placeholder-gray-500"
                  placeholder="חפש איש קשר לפי שם, תפקיד או עיר..."
                />
                {chatSearchQuery && (
                  <button
                    onClick={() => setChatSearchQuery('')}
                    className="absolute left-3 top-3 text-gray-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Contacts List */}
              <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-1">
                {(() => {
                  interface ContactItem {
                    name: string;
                    avatar: string;
                    role: string;
                    phone?: string;
                    isOnline?: boolean;
                    badge?: string;
                  }

                  const defaultContacts: ContactItem[] = [
                    {
                      name: 'מאמן אריק מנדלבאום',
                      avatar: 'https://res.cloudinary.com/dgajzjnvr/image/upload/v1785152135/ChatGPT_Image_Jul_27_2026_at_02_35_13_PM_xxbvuq.png',
                      role: 'מאמן ראשי ומנהל המועדון 🎾',
                      phone: '0549827437',
                      isOnline: true,
                      badge: 'מומלץ'
                    },
                  ];

                  const communitySaved: any[] = (() => {
                    try {
                      return JSON.parse(localStorage.getItem('arik_community_players') || '[]');
                    } catch {
                      return [];
                    }
                  })();

                  const combinedContacts: ContactItem[] = [...defaultContacts];
                  communitySaved.forEach((p: any) => {
                    if (p.name && !combinedContacts.some(c => c.name === p.name)) {
                      combinedContacts.push({
                        name: p.name,
                        avatar: p.avatar || 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=600&q=80',
                        role: `שחקן בקהילה • ${p.level || 'NTRP 4.0'} • ${p.city || 'ישראל'}`,
                        phone: p.phone || '0549827437',
                        isOnline: true,
                      });
                    }
                  });

                  const q = chatSearchQuery.trim().toLowerCase();
                  const filtered = q
                    ? combinedContacts.filter(c => c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q))
                    : combinedContacts;

                  return filtered.map((contact) => (
                    <div
                      key={contact.name}
                      onClick={() => {
                        setIsChatPartnerSelectorOpen(false);
                        openLiveChat(contact);
                      }}
                      className="p-3 bg-slate-950/70 hover:bg-[#CCFF00]/10 border border-white/10 hover:border-[#CCFF00]/50 rounded-2xl flex items-center justify-between transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative shrink-0">
                          <img
                            src={contact.avatar}
                            alt={contact.name}
                            className="w-11 h-11 rounded-xl object-cover border-2 border-white/20 group-hover:border-[#CCFF00] transition-colors"
                          />
                          <span
                            className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                              contact.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'
                            }`}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-white group-hover:text-[#CCFF00] transition-colors truncate">
                              {contact.name}
                            </h4>
                            {contact.badge && (
                              <span className="px-2 py-0.5 bg-[#CCFF00]/20 text-[#CCFF00] text-[10px] font-extrabold rounded-full border border-[#CCFF00]/40">
                                {contact.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 truncate">{contact.role}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="px-3 py-1.5 bg-[#CCFF00] text-slate-950 font-black text-xs rounded-xl group-hover:scale-105 transition-all flex items-center gap-1.5 shrink-0 shadow-sm"
                      >
                        <MessageSquare className="w-3.5 h-3.5 fill-slate-950" />
                        <span>פתח צ'אט</span>
                      </button>
                    </div>
                  ));
                })()}
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400 shrink-0">
                <span className="flex items-center gap-1 text-[#CCFF00] font-bold">
                  <span>💬 צ'אט חי ופעיל 24/7</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsChatPartnerSelectorOpen(false)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all cursor-pointer"
                >
                  סגור
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 🎾 MODAL 5: SCHEDULED MATCHES LIST & MANAGEMENT MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isScheduledMatchesModalOpen && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-xl overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-slate-900 border-2 border-[#CCFF00]/50 rounded-3xl shadow-[0_30px_90px_rgba(0,0,0,0.95)] flex flex-col my-auto max-h-[85vh] overflow-hidden"
              dir="rtl"
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 bg-black/70 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#CCFF00]/15 border border-[#CCFF00]/40 rounded-2xl text-[#CCFF00] shrink-0">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                      <span>משחקים מתואמים באפליקציה</span>
                      <span className="px-2.5 py-0.5 bg-[#CCFF00] text-slate-950 font-black text-xs rounded-full">
                        {scheduledMatches.filter(m => m.status === 'scheduled').length} פעילים
                      </span>
                    </h3>
                    <p className="text-xs text-gray-400">
                      תאם משחקים, חבוט במגרש ודווח על תוצאה לקבלת <strong className="text-[#CCFF00]">50+ נקודות</strong>!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsScheduleMatchModalOpen(true)}
                    className="px-3.5 py-2 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_15px_rgba(204,255,0,0.3)] shrink-0"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span className="hidden sm:inline">תאם משחק חדש</span>
                  </button>

                  <button
                    onClick={() => setIsScheduledMatchesModalOpen(false)}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body - List of Scheduled Matches */}
              <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 custom-scrollbar bg-slate-950/60">
                {scheduledMatches.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <Calendar className="w-12 h-12 text-gray-600 mx-auto" />
                    <h4 className="text-sm font-bold text-gray-300">אין עדיין משחקים מתואמים באפליקציה</h4>
                    <p className="text-xs text-gray-400 max-w-xs mx-auto">
                      תוכל לתאם משחק חדש עכשיו מול שחקני הקהילה או מול יריב לבחירתך!
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsScheduleMatchModalOpen(true)}
                      className="mt-2 px-5 py-2.5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-2 font-bold"
                    >
                      <Plus className="w-4 h-4" />
                      <span>תאום משחק ראשון 🎾</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {scheduledMatches.map((match) => (
                      <div
                        key={match.id}
                        className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 relative overflow-hidden ${
                          match.status === 'completed'
                            ? 'bg-black/40 border-white/10 opacity-85'
                            : 'bg-slate-900 border-[#CCFF00]/40 shadow-lg hover:border-[#CCFF00]'
                        }`}
                      >
                        {/* Opponent Meta */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={match.opponentAvatar}
                              alt={match.opponentName}
                              className="w-11 h-11 rounded-xl object-cover border-2 border-[#CCFF00]"
                            />
                            <div>
                              <h4 className="text-sm font-black text-white">{match.opponentName}</h4>
                              <p className="text-[11px] text-[#CCFF00] font-semibold">{match.opponentLevel}</p>
                            </div>
                          </div>

                          <span className={`px-2.5 py-1 text-[10px] font-black rounded-full border ${
                            match.status === 'completed'
                              ? match.winner === 'me'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-gray-500/20 text-gray-400 border-gray-500/40'
                              : 'bg-[#CCFF00]/20 text-[#CCFF00] border-[#CCFF00]/50 animate-pulse'
                          }`}>
                            {match.status === 'completed'
                              ? match.winner === 'me'
                                ? '🏆 ניצחת (+50 נק\')'
                                : 'הושלם (הפסד)'
                              : '🎾 נקבע • ממתין לתוצאה'}
                          </span>
                        </div>

                        {/* Details Row */}
                        <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 space-y-1 text-xs">
                          <div className="flex items-center justify-between text-gray-300">
                            <span className="flex items-center gap-1.5 font-bold">
                              <Calendar className="w-3.5 h-3.5 text-[#CCFF00]" />
                              <span>תאריך: <strong className="text-white">{match.date}</strong></span>
                            </span>
                            <span className="flex items-center gap-1 font-bold">
                              <Clock className="w-3.5 h-3.5 text-[#CCFF00]" />
                              <span>שעה: <strong className="text-white">{match.time}</strong></span>
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 truncate">
                            📍 מיקום: <strong className="text-slate-200">{match.court}</strong>
                          </p>
                        </div>

                        {/* Actions */}
                        {match.status === 'scheduled' ? (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setIsScheduledMatchesModalOpen(false);
                                setReportingMatch(match);
                              }}
                              className="flex-1 py-2 px-3 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(204,255,0,0.25)] hover:scale-[1.02]"
                            >
                              <Trophy className="w-4 h-4 text-slate-950" />
                              <span>🏆 דיווח תוצאה (50+ נק')</span>
                            </button>

                            {match.opponentPhone && (
                              <a
                                href={`https://wa.me/972${match.opponentPhone.replace(/^0/, '')}?text=${encodeURIComponent(`היי ${match.opponentName}, קבענו משחק באפליקציה לתאריך ${match.date} בשעה ${match.time} ב${match.court}. נתראה במגרש! 🎾`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 border border-emerald-500/30 rounded-xl transition-all"
                                title="שלח הודעה ב-WhatsApp"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <div className="text-[11px] text-gray-400 text-center font-bold py-1">
                            {match.winner === 'me' ? '🥇 המשחק הוכרע בניצחונך! נקודות עודכנו בפרופיל.' : 'המשחק הוכרע בהצלחה.'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Profile;
