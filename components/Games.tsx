import React, { useState, useEffect, useRef } from 'react';
import { getShuffledQuestions, TriviaQuestion } from './TriviaQuestions';
import { WallChallenge } from './WallChallenge';

const Games: React.FC = () => {
    const [gameMode, setGameMode] = useState<'selection' | 'action' | 'trivia' | 'target' | 'wall'>('selection');
    
    // --- Sound Synthesizer (Web Audio API) ---
    const playSynthSound = (type: 'hit' | 'gold' | 'miss' | 'gameover' | 'tick' | 'combo') => {
        try {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            
            if (type === 'hit') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(150, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.3, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
                osc.start();
                osc.stop(ctx.currentTime + 0.12);
            } else if (type === 'gold') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
                osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5
                gain.gain.setValueAtTime(0.2, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
                osc.start();
                osc.stop(ctx.currentTime + 0.25);
            } else if (type === 'miss') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(140, ctx.currentTime);
                osc.frequency.linearRampToValueAtTime(70, ctx.currentTime + 0.2);
                gain.gain.setValueAtTime(0.25, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
                osc.start();
                osc.stop(ctx.currentTime + 0.25);
            } else if (type === 'gameover') {
                const notes = [261.63, 329.63, 392.00, 523.25]; // C major chord
                notes.forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);
                    gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.1 + 0.3);
                    osc.start(ctx.currentTime + idx * 0.1);
                    osc.stop(ctx.currentTime + idx * 0.1 + 0.3);
                });
            } else if (type === 'tick') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, ctx.currentTime);
                gain.gain.setValueAtTime(0.05, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
                osc.start();
                osc.stop(ctx.currentTime + 0.05);
            } else if (type === 'combo') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
                gain.gain.setValueAtTime(0.15, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
                osc.start();
                osc.stop(ctx.currentTime + 0.2);
            }
        } catch (e) {
            // Audio Context not supported or blocked
        }
    };

    // --- Accumulated Points State & System (1,000 Points Goal - Reset Monthly) ---
    const DAILY_CHECKIN_BONUS = 10; // Daily login bonus

    const getCurrentMonthKey = () => {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth() + 1}`;
    };

    const [totalPoints, setTotalPoints] = useState<number>(() => {
        const currentMonth = getCurrentMonthKey();
        const savedMonth = localStorage.getItem('arik_points_month');
        
        // Reset points if it's a new calendar month
        if (savedMonth !== currentMonth) {
            localStorage.setItem('arik_points_month', currentMonth);
            localStorage.setItem('arik_accumulated_points', '0');
            return 0;
        }

        const saved = localStorage.getItem('arik_accumulated_points');
        return saved ? parseInt(saved, 10) : 0;
    });
    
    // Track today's gameplay earnings
    const [dailyGameEarned, setDailyGameEarned] = useState<number>(() => {
        const today = new Date().toDateString();
        const savedDate = localStorage.getItem('arik_daily_game_date');
        if (savedDate === today) {
            const savedPoints = localStorage.getItem('arik_daily_game_earned');
            return savedPoints ? parseInt(savedPoints, 10) : 0;
        }
        return 0;
    });

    const [pointsNotification, setPointsNotification] = useState<{ amount: number; text: string; isCapReached?: boolean } | null>(null);
    const [showPointsInfoModal, setShowPointsInfoModal] = useState(false);
    const [lastGameEarned, setLastGameEarned] = useState<number | null>(null);

    // Real top trainees leaderboard for the current month
    const currentMonthHebrew = new Date().toLocaleDateString('he-IL', { month: 'long', year: 'numeric' });

    const getLeaderboardData = () => {
        let userProfileName = 'אתה (המתאמן)';
        let userAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
        let userCity = 'יבנה והסביבה';

        try {
            const savedProfile = localStorage.getItem('arik_tennis_user_profile');
            if (savedProfile) {
                const parsed = JSON.parse(savedProfile);
                if (parsed.fullName) userProfileName = parsed.fullName;
                if (parsed.profileImage) userAvatar = parsed.profileImage;
                if (parsed.preferredCourts) userCity = parsed.preferredCourts;
            }
        } catch {}

        const list: { id: string; name: string; avatar: string; points: number; city: string; isUser?: boolean; badge?: string }[] = [
            {
                id: 'usr-me',
                name: `${userProfileName} (הפרופיל שלך)`,
                avatar: userAvatar,
                points: totalPoints,
                city: userCity,
                isUser: true,
            }
        ];

        // Fetch any registered community players from localStorage
        try {
            const savedCommunity = localStorage.getItem('arik_community_players');
            if (savedCommunity) {
                const communityList = JSON.parse(savedCommunity);
                communityList.forEach((item: any) => {
                    if (item && item.name && item.id !== 'user-profile-me') {
                        list.push({
                            id: item.id || `p-${Math.random()}`,
                            name: item.name,
                            avatar: item.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
                            points: typeof item.points === 'number' ? item.points : 0,
                            city: item.city || 'יבנה',
                        });
                    }
                });
            }
        } catch {}

        // Sort descending by points
        list.sort((a, b) => b.points - a.points);

        // Assign dynamic badges based on rank
        return list.map((item, index) => {
            let badge = `מקום ${index + 1}`;
            if (index === 0) badge = '🥇 מקום 1';
            else if (index === 1) badge = '🥈 מקום 2';
            else if (index === 2) badge = '🥉 מקום 3';
            if (item.isUser) badge = `⭐ ${badge} (את/ה)`;
            return { ...item, badge };
        });
    };

    const addAccumulatedPoints = (rawPoints: number, reason: string, isDailyCheckin: boolean = false) => {
        if (rawPoints <= 0) return;

        const pointsToAdd = rawPoints;

        if (!isDailyCheckin) {
            const today = new Date().toDateString();
            const savedDate = localStorage.getItem('arik_daily_game_date');
            let currentEarnedToday = 0;
            if (savedDate === today) {
                currentEarnedToday = parseInt(localStorage.getItem('arik_daily_game_earned') || '0', 10);
            }

            const newEarnedToday = currentEarnedToday + pointsToAdd;
            localStorage.setItem('arik_daily_game_date', today);
            localStorage.setItem('arik_daily_game_earned', newEarnedToday.toString());
            setDailyGameEarned(newEarnedToday);
        }

        setTotalPoints(prev => {
            const newTotal = prev + pointsToAdd;
            localStorage.setItem('arik_accumulated_points', newTotal.toString());
            window.dispatchEvent(new CustomEvent('arik_points_changed', { detail: { newTotal } }));
            return newTotal;
        });

        setLastGameEarned(pointsToAdd);
        setPointsNotification({ 
            amount: pointsToAdd, 
            text: reason 
        });
        playSynthSound('gold');
        setTimeout(() => setPointsNotification(null), 4000);
    };

    // Daily Login Check-in Bonus (+10 Points once per day)
    useEffect(() => {
        const lastCheckin = localStorage.getItem('arik_last_daily_checkin');
        const today = new Date().toDateString();
        if (lastCheckin !== today) {
            localStorage.setItem('arik_last_daily_checkin', today);
            setTimeout(() => {
                addAccumulatedPoints(DAILY_CHECKIN_BONUS, 'בונוס התחברות יומית! 🎾', true);
            }, 800);
        }
    }, []);

    // --- Action Game States (Tennis Pong) ---
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isPlayingAction, setIsPlayingAction] = useState(false);
    const [actionGameOver, setActionGameOver] = useState(false);
    const [actionScore, setActionScore] = useState(0);
    const [actionHighScore, setActionHighScore] = useState(() => {
        const saved = localStorage.getItem('action_high_score');
        return saved ? parseInt(saved, 10) : 0;
    });
    const animationFrameId = useRef<number | null>(null);

    // --- Trivia Game States (Time-Attack 60 Seconds) ---
    const [triviaQuestions, setTriviaQuestions] = useState<TriviaQuestion[]>([]);
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [triviaScore, setTriviaScore] = useState(0);
    const [triviaGameOver, setTriviaGameOver] = useState(false);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [showFact, setShowFact] = useState(false);
    
    const [triviaTimeLeft, setTriviaTimeLeft] = useState(60);
    const [triviaActive, setTriviaActive] = useState(false);
    const [totalAnswered, setTotalAnswered] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [triviaHighScore, setTriviaHighScore] = useState(() => {
        const saved = localStorage.getItem('trivia_high_score');
        return saved ? parseInt(saved, 10) : 0;
    });

    // --- Target Practice Game States (Tennis Target Practice) ---
    const targetCanvasRef = useRef<HTMLCanvasElement>(null);
    const targetContainerRef = useRef<HTMLDivElement>(null);
    const [isPlayingTarget, setIsPlayingTarget] = useState(false);
    const [targetGameOver, setTargetGameOver] = useState(false);
    const [targetScore, setTargetScore] = useState(0);
    const [targetCombo, setTargetCombo] = useState(1);
    const [targetTimeLeft, setTargetTimeLeft] = useState(45);
    const [targetHighScore, setTargetHighScore] = useState(() => {
        const saved = localStorage.getItem('target_high_score');
        return saved ? parseInt(saved, 10) : 0;
    });
    const targetAnimationFrameId = useRef<number | null>(null);

    // --- Action Game Logic (Pong) ---
    const PADDLE_HEIGHT = 15;
    const PADDLE_WIDTH = 100;
    const BALL_RADIUS = 8;
    const INITIAL_SPEED = 5;

    const actionGameState = useRef({
        ballX: 0,
        ballY: 0,
        speedX: INITIAL_SPEED,
        speedY: -INITIAL_SPEED,
        paddleX: 0,
        canvasWidth: 0,
        canvasHeight: 0,
    });

    const initActionGame = () => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const { width, height } = canvas;
        actionGameState.current = {
            canvasWidth: width,
            canvasHeight: height,
            ballX: width / 2,
            ballY: height / 2,
            speedX: (Math.random() > 0.5 ? 1 : -1) * INITIAL_SPEED,
            speedY: -INITIAL_SPEED,
            paddleX: (width - PADDLE_WIDTH) / 2,
        };
        setActionScore(0);
        setActionGameOver(false);
        setIsPlayingAction(true);
    };

    const handleActionMove = (clientX: number) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const relativeX = clientX - rect.left;
        let newPaddleX = relativeX - PADDLE_WIDTH / 2;
        if (newPaddleX < 0) newPaddleX = 0;
        if (newPaddleX + PADDLE_WIDTH > actionGameState.current.canvasWidth) {
            newPaddleX = actionGameState.current.canvasWidth - PADDLE_WIDTH;
        }
        actionGameState.current.paddleX = newPaddleX;
    };

    const actionUpdate = () => {
        if (!isPlayingAction || actionGameOver) return;
        const state = actionGameState.current;
        state.ballX += state.speedX;
        state.ballY += state.speedY;
        if (state.ballX - BALL_RADIUS < 0 || state.ballX + BALL_RADIUS > state.canvasWidth) {
            state.speedX = -state.speedX;
            playSynthSound('tick');
        }
        if (state.ballY - BALL_RADIUS < 0) {
            state.speedY = -state.speedY;
            playSynthSound('tick');
        }
        const paddleTop = state.canvasHeight - PADDLE_HEIGHT - 10;
        if (state.ballY + BALL_RADIUS > paddleTop && state.ballY - BALL_RADIUS < paddleTop + PADDLE_HEIGHT &&
            state.ballX > state.paddleX && state.ballX < state.paddleX + PADDLE_WIDTH) {
            state.speedY = -Math.abs(state.speedY * 1.05);
            const hitPoint = state.ballX - (state.paddleX + PADDLE_WIDTH / 2);
            state.speedX = hitPoint * 0.15;
            setActionScore(prev => prev + 1);
            playSynthSound('hit');
        }
        if (state.ballY - BALL_RADIUS > state.canvasHeight) {
            setActionGameOver(true);
            setIsPlayingAction(false);
            playSynthSound('gameover');
            const currentFinalScore = actionScore;
            const saved = localStorage.getItem('action_high_score');
            const parsed = saved ? parseInt(saved, 10) : 0;
            if (currentFinalScore > parsed) {
                setActionHighScore(currentFinalScore);
                localStorage.setItem('action_high_score', currentFinalScore.toString());
            }
            const earned = Math.min(15, Math.floor(currentFinalScore / 5));
            if (earned > 0) {
                addAccumulatedPoints(earned, 'פונג טניס');
            } else {
                setLastGameEarned(0);
            }
        }
    };

    const actionDraw = () => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;
        const state = actionGameState.current;
        const { width, height } = canvasRef.current;
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = '#334155';
        ctx.setLineDash([10, 10]);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke();
        ctx.setLineDash([]);
        const paddleY = height - PADDLE_HEIGHT - 10;
        ctx.fillStyle = '#9EFF00';
        ctx.shadowBlur = 15; ctx.shadowColor = '#9EFF00';
        ctx.beginPath(); ctx.roundRect(state.paddleX, paddleY, PADDLE_WIDTH, PADDLE_HEIGHT, 5); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#00A9FF';
        ctx.beginPath(); ctx.arc(state.ballX, state.ballY, BALL_RADIUS, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 10; ctx.shadowColor = '#00A9FF'; ctx.fill(); ctx.shadowBlur = 0;
    };

    const actionLoop = () => {
        actionUpdate();
        actionDraw();
        animationFrameId.current = requestAnimationFrame(actionLoop);
    };

    useEffect(() => {
        if (gameMode === 'action' && isPlayingAction) {
            animationFrameId.current = requestAnimationFrame(actionLoop);
        } else if (gameMode === 'action') {
            actionDraw();
        }
        return () => { if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current); };
    }, [isPlayingAction, actionGameOver, gameMode, actionScore]);

    useEffect(() => {
        if (gameMode === 'action' && containerRef.current && canvasRef.current) {
            const handleResize = () => {
                const { clientWidth } = containerRef.current!;
                canvasRef.current!.width = clientWidth;
                canvasRef.current!.height = Math.min(500, window.innerHeight * 0.5);
                actionGameState.current.canvasWidth = canvasRef.current!.width;
                actionGameState.current.canvasHeight = canvasRef.current!.height;
                if (!isPlayingAction) actionDraw();
            };
            window.addEventListener('resize', handleResize);
            handleResize();
            return () => window.removeEventListener('resize', handleResize);
        }
    }, [gameMode]);

    // --- Trivia Game Logic (Time-Attack 60s) ---
    const finalizeTriviaGame = (finalCorrect: number, finalScore: number) => {
        setTriviaGameOver(true);
        setTriviaActive(false);
        playSynthSound('gameover');
        
        const savedHighScore = localStorage.getItem('trivia_high_score');
        const parsedSaved = savedHighScore ? parseInt(savedHighScore, 10) : 0;
        if (finalScore > parsedSaved) {
            setTriviaHighScore(finalScore);
            localStorage.setItem('trivia_high_score', finalScore.toString());
        }

        const base = finalCorrect * 1;
        const bonus = finalCorrect >= 7 ? 4 : (finalCorrect >= 4 ? 2 : 0);
        const earned = base + bonus;
        if (earned > 0) {
            addAccumulatedPoints(earned, 'טריוויה אקסטרים');
        } else {
            setLastGameEarned(0);
        }
    };

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (gameMode === 'trivia' && triviaActive && triviaTimeLeft > 0 && !triviaGameOver) {
            timer = setInterval(() => {
                setTriviaTimeLeft(prev => {
                    if (prev <= 1) {
                        finalizeTriviaGame(correctCount, triviaScore);
                        return 0;
                    }
                    if (prev <= 6) {
                        playSynthSound('tick');
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [gameMode, triviaActive, triviaTimeLeft, triviaGameOver, triviaScore, correctCount]);

    useEffect(() => {
        let transitionTimer: NodeJS.Timeout;
        if (selectedOption !== null && !triviaGameOver && triviaActive) {
            transitionTimer = setTimeout(() => {
                handleNextQuestion();
            }, 1800);
        }
        return () => clearTimeout(transitionTimer);
    }, [selectedOption]);

    const startTriviaGame = () => {
        const loadedQuestions = getShuffledQuestions();
        setTriviaQuestions(loadedQuestions);
        setCurrentQuestionIdx(0);
        setTriviaScore(0);
        setCorrectCount(0);
        setTotalAnswered(0);
        setSelectedOption(null);
        setShowFact(false);
        setTriviaTimeLeft(60);
        setTriviaGameOver(false);
        setTriviaActive(true);
    };

    const handleTriviaOptionClick = (idx: number) => {
        if (selectedOption !== null || !triviaActive || triviaGameOver) return;
        
        setSelectedOption(idx);
        setTotalAnswered(prev => prev + 1);
        
        const currentQ = triviaQuestions[currentQuestionIdx];
        if (idx === currentQ.correct) {
            setTriviaScore(prev => prev + 10);
            setCorrectCount(prev => prev + 1);
            playSynthSound('gold');
        } else {
            playSynthSound('miss');
        }
        setShowFact(true);
    };

    const handleNextQuestion = () => {
        if (currentQuestionIdx + 1 < triviaQuestions.length) {
            setCurrentQuestionIdx(prev => prev + 1);
            setSelectedOption(null);
            setShowFact(false);
        } else {
            finalizeTriviaGame(correctCount, triviaScore);
        }
    };

    const getTriviaRank = () => {
        if (correctCount <= 3) return "מתחיל ירוק - בוא נמשיך להתאמן על המגרש!";
        if (correctCount <= 7) return "שחקן מועדון - ידע סולידי מאוד!";
        if (correctCount <= 12) return "שחקן מקצועי - שליטה מצוינת בחוקים ובהיסטוריה!";
        return "מאמן על - ידע עילאי ברמה של אריק מנדלבאום!";
    };

    // --- Target Practice Game Core Logic ---
    interface GameTarget {
        id: number;
        x: number;
        y: number;
        type: 'standard' | 'gold' | 'moving' | 'shrink';
        radius: number;
        currentRadius: number;
        color: string;
        vx: number;
        vy: number;
        life: number;
        shrinkSpeed: number;
        points: number;
    }

    interface Particle {
        x: number;
        y: number;
        vx: number;
        vy: number;
        color: string;
        radius: number;
        alpha: number;
        life: number;
    }

    interface FloatingText {
        x: number;
        y: number;
        text: string;
        color: string;
        alpha: number;
        life: number;
    }

    const targetGameState = useRef<{
        targets: GameTarget[];
        particles: Particle[];
        floatingTexts: FloatingText[];
        nextTargetId: number;
        lastSpawnTime: number;
        canvasWidth: number;
        canvasHeight: number;
    }>({
        targets: [],
        particles: [],
        floatingTexts: [],
        nextTargetId: 1,
        lastSpawnTime: 0,
        canvasWidth: 600,
        canvasHeight: 400
    });

    const initTargetGame = () => {
        targetGameState.current = {
            targets: [],
            particles: [],
            floatingTexts: [],
            nextTargetId: 1,
            lastSpawnTime: 0,
            canvasWidth: targetCanvasRef.current?.width || 600,
            canvasHeight: targetCanvasRef.current?.height || 400
        };
        setTargetScore(0);
        setTargetCombo(1);
        setTargetTimeLeft(45);
        setTargetGameOver(false);
        setIsPlayingTarget(true);
    };

    const spawnTarget = (now: number) => {
        const state = targetGameState.current;
        const width = state.canvasWidth;
        const height = state.canvasHeight;
        
        const rand = Math.random();
        let type: 'standard' | 'gold' | 'moving' | 'shrink' = 'standard';
        let color = '#9EFF00'; // Neon Green
        let radius = Math.max(18, Math.min(26, width * 0.04));
        let points = 10;
        let shrinkSpeed = 0.003;
        let vx = 0;
        let vy = 0;
        
        if (rand > 0.85) {
            type = 'gold';
            color = '#FFD700'; // Gold star
            radius = Math.max(15, Math.min(22, width * 0.035));
            points = 30;
            shrinkSpeed = 0.005;
        } else if (rand > 0.70) {
            type = 'moving';
            color = '#FF5733'; // Flame orange
            radius = Math.max(16, Math.min(24, width * 0.038));
            points = 20;
            shrinkSpeed = 0.0025;
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 2;
            vx = Math.cos(angle) * speed;
            vy = Math.sin(angle) * speed;
        } else if (rand > 0.50) {
            type = 'shrink';
            color = '#00A9FF'; // Deep Cyan
            radius = Math.max(22, Math.min(30, width * 0.045));
            points = 15;
            shrinkSpeed = 0.006;
        }
        
        const pad = radius * 2;
        const x = pad + Math.random() * (width - pad * 2);
        const y = pad + Math.random() * (height - pad * 2);
        
        state.targets.push({
            id: state.nextTargetId++,
            x,
            y,
            type,
            radius,
            currentRadius: radius,
            color,
            vx,
            vy,
            life: 1.0,
            shrinkSpeed,
            points
        });
        state.lastSpawnTime = now;
    };

    const targetUpdate = () => {
        if (!isPlayingTarget || targetGameOver) return;
        
        const state = targetGameState.current;
        const now = Date.now();
        
        // Target Spawning Interval scales dynamically with score
        const spawnInterval = Math.max(500, 1400 - targetScore * 1.5);
        if (state.targets.length < 5 && now - state.lastSpawnTime > spawnInterval) {
            spawnTarget(now);
        }
        
        // Update Targets
        state.targets = state.targets.filter(target => {
            target.life -= target.shrinkSpeed;
            if (target.life <= 0) {
                // Expired target
                setTargetCombo(1);
                playSynthSound('miss');
                state.floatingTexts.push({
                    x: target.x,
                    y: target.y,
                    text: 'פספוס!',
                    color: '#ef4444',
                    alpha: 1.0,
                    life: 1.0
                });
                return false;
            }
            
            // Size calculation
            if (target.type === 'shrink') {
                target.currentRadius = target.radius * target.life;
            } else {
                target.currentRadius = target.radius * (0.6 + 0.4 * Math.sin(target.life * Math.PI));
            }
            
            // Motion handling
            if (target.type === 'moving') {
                target.x += target.vx;
                target.y += target.vy;
                const r = target.currentRadius;
                if (target.x - r < 0 || target.x + r > state.canvasWidth) {
                    target.vx = -target.vx;
                    target.x = target.x - r < 0 ? r : state.canvasWidth - r;
                }
                if (target.y - r < 0 || target.y + r > state.canvasHeight) {
                    target.vy = -target.vy;
                    target.y = target.y - r < 0 ? r : state.canvasHeight - r;
                }
            }
            return true;
        });
        
        // Update Particles
        state.particles = state.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // gravity
            p.alpha -= 0.025;
            p.life -= 0.025;
            return p.life > 0 && p.alpha > 0;
        });
        
        // Update Floating Texts
        state.floatingTexts = state.floatingTexts.filter(ft => {
            ft.y -= 1.2;
            ft.alpha -= 0.018;
            ft.life -= 0.018;
            return ft.life > 0 && ft.alpha > 0;
        });
    };

    const drawTennisCourt = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
        ctx.fillStyle = '#0f172a'; // Deep slate
        ctx.fillRect(0, 0, width, height);
        
        const courtPadX = width * 0.06;
        const courtPadY = height * 0.08;
        const courtW = width - courtPadX * 2;
        const courtH = height - courtPadY * 2;
        
        ctx.fillStyle = '#1e3a8a'; // Blue court
        ctx.fillRect(courtPadX, courtPadY, courtW, courtH);
        
        // Double boundary
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 2;
        ctx.strokeRect(courtPadX, courtPadY, courtW, courtH);
        
        // Singles sidelines
        const singlesOffset = courtW * 0.08;
        ctx.beginPath();
        ctx.moveTo(courtPadX + singlesOffset, courtPadY);
        ctx.lineTo(courtPadX + singlesOffset, courtPadY + courtH);
        ctx.moveTo(courtPadX + courtW - singlesOffset, courtPadY);
        ctx.lineTo(courtPadX + courtW - singlesOffset, courtPadY + courtH);
        ctx.stroke();
        
        // Service Net line
        ctx.strokeStyle = 'rgba(158, 255, 0, 0.4)'; // Lime Net
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(courtPadX + courtW / 2, courtPadY);
        ctx.lineTo(courtPadX + courtW / 2, courtPadY + courtH);
        ctx.stroke();
        
        // Service Lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1.5;
        const serviceOffset = courtW * 0.25;
        ctx.beginPath();
        ctx.moveTo(courtPadX + serviceOffset, courtPadY + singlesOffset);
        ctx.lineTo(courtPadX + serviceOffset, courtPadY + courtH - singlesOffset);
        ctx.moveTo(courtPadX + courtW - serviceOffset, courtPadY + singlesOffset);
        ctx.lineTo(courtPadX + courtW - serviceOffset, courtPadY + courtH - singlesOffset);
        ctx.stroke();
        
        // Center Service line
        ctx.beginPath();
        ctx.moveTo(courtPadX + serviceOffset, courtPadY + courtH / 2);
        ctx.lineTo(courtPadX + courtW - serviceOffset, courtPadY + courtH / 2);
        ctx.stroke();
    };

    const targetDraw = () => {
        if (!targetCanvasRef.current) return;
        const ctx = targetCanvasRef.current.getContext('2d');
        if (!ctx) return;
        const state = targetGameState.current;
        const { width, height } = targetCanvasRef.current;
        
        ctx.clearRect(0, 0, width, height);
        drawTennisCourt(ctx, width, height);
        
        // Draw targets
        state.targets.forEach(target => {
            ctx.save();
            ctx.shadowBlur = target.type === 'gold' ? 15 : 8;
            ctx.shadowColor = target.color;
            
            // Glow border ring
            ctx.strokeStyle = target.color;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(target.x, target.y, target.currentRadius + 3, 0, Math.PI * 2);
            ctx.stroke();
            
            // Inner Fill
            ctx.fillStyle = target.color;
            ctx.beginPath();
            ctx.arc(target.x, target.y, target.currentRadius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1.5;
            
            if (target.type === 'gold') {
                // Gold target star icon
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                const r = target.currentRadius * 0.6;
                for (let i = 0; i < 5; i++) {
                    ctx.lineTo(
                        target.x + r * Math.cos((18 + i * 72) * Math.PI / 180),
                        target.y - r * Math.sin((18 + i * 72) * Math.PI / 180)
                    );
                    ctx.lineTo(
                        target.x + r * 0.4 * Math.cos((54 + i * 72) * Math.PI / 180),
                        target.y - r * 0.4 * Math.sin((54 + i * 72) * Math.PI / 180)
                    );
                }
                ctx.closePath();
                ctx.fill();
            } else {
                // Standard Tennis seam arcs
                ctx.beginPath();
                ctx.arc(target.x - target.currentRadius * 0.6, target.y, target.currentRadius * 0.6, -Math.PI / 3, Math.PI / 3);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(target.x + target.currentRadius * 0.6, target.y, target.currentRadius * 0.6, Math.PI - Math.PI / 3, Math.PI + Math.PI / 3);
                ctx.stroke();
            }
            
            // Decreasing perimeter sweep line
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(target.x, target.y, target.currentRadius + 6, -Math.PI / 2, -Math.PI / 2 + (target.life * Math.PI * 2));
            ctx.stroke();
            
            ctx.restore();
        });
        
        // Draw Particles
        state.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 4;
            ctx.shadowColor = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        
        // Draw Floating Text
        state.floatingTexts.forEach(ft => {
            ctx.save();
            ctx.globalAlpha = ft.alpha;
            ctx.fillStyle = ft.color;
            ctx.font = 'bold 18px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 4;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        });
    };

    const targetLoop = () => {
        targetUpdate();
        targetDraw();
        targetAnimationFrameId.current = requestAnimationFrame(targetLoop);
    };

    const handleTargetCanvasClick = (clientX: number, clientY: number) => {
        if (!isPlayingTarget || targetGameOver || !targetCanvasRef.current) return;
        
        const rect = targetCanvasRef.current.getBoundingClientRect();
        const tapX = clientX - rect.left;
        const tapY = clientY - rect.top;
        
        const state = targetGameState.current;
        let hit = false;
        
        for (let i = state.targets.length - 1; i >= 0; i--) {
            const t = state.targets[i];
            const dist = Math.hypot(tapX - t.x, tapY - t.y);
            
            if (dist <= t.currentRadius + 15) { // Generous buffer for easier tapping on devices
                hit = true;
                
                const pointsGained = t.points * targetCombo;
                setTargetScore(prev => prev + pointsGained);
                
                // Highscore checks
                const updatedScore = targetScore + pointsGained;
                const savedHS = localStorage.getItem('target_high_score');
                const parsedHS = savedHS ? parseInt(savedHS, 10) : 0;
                if (updatedScore > parsedHS) {
                    setTargetHighScore(updatedScore);
                    localStorage.setItem('target_high_score', updatedScore.toString());
                }
                
                // Audio
                playSynthSound(t.type === 'gold' ? 'gold' : 'hit');
                
                // Floating indicators
                state.floatingTexts.push({
                    x: t.x,
                    y: t.y - 12,
                    text: `+${pointsGained}${targetCombo > 1 ? ` (${targetCombo}x)` : ''}`,
                    color: t.type === 'gold' ? '#FFD700' : '#9EFF00',
                    alpha: 1.0,
                    life: 1.0
                });
                
                // Combo audio chime
                if (targetCombo % 5 === 0) {
                    playSynthSound('combo');
                }
                
                // Exploding ball sparks
                for (let k = 0; k < 12; k++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = 1.5 + Math.random() * 4.5;
                    state.particles.push({
                        x: t.x,
                        y: t.y,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed - 1.2,
                        color: t.color,
                        radius: 2 + Math.random() * 3,
                        alpha: 1.0,
                        life: 1.0
                    });
                }
                
                // Update multiplier
                setTargetCombo(prev => prev + 1);
                
                // Splice array
                state.targets.splice(i, 1);
                break;
            }
        }
        
        if (!hit) {
            setTargetCombo(1);
            playSynthSound('miss');
            state.floatingTexts.push({
                x: tapX,
                y: tapY,
                text: 'החמצה!',
                color: '#ef4444',
                alpha: 1.0,
                life: 0.8
            });
        }
    };

    // Target practice hooks
    useEffect(() => {
        if (gameMode === 'target' && isPlayingTarget) {
            targetAnimationFrameId.current = requestAnimationFrame(targetLoop);
        } else if (gameMode === 'target') {
            targetDraw();
        }
        return () => { if (targetAnimationFrameId.current) cancelAnimationFrame(targetAnimationFrameId.current); };
    }, [isPlayingTarget, targetGameOver, gameMode, targetScore, targetCombo]);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (gameMode === 'target' && isPlayingTarget && targetTimeLeft > 0 && !targetGameOver) {
            timer = setInterval(() => {
                setTargetTimeLeft(prev => {
                    if (prev <= 1) {
                        setTargetGameOver(true);
                        setIsPlayingTarget(false);
                        playSynthSound('gameover');
                        const earned = Math.min(20, Math.floor(targetScore / 30));
                        if (earned > 0) {
                            addAccumulatedPoints(earned, 'אימון מטרות טניס');
                        } else {
                            setLastGameEarned(0);
                        }
                        return 0;
                    }
                    if (prev <= 6) {
                        playSynthSound('tick');
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [gameMode, isPlayingTarget, targetTimeLeft, targetGameOver, targetScore]);

    useEffect(() => {
        if (gameMode === 'target' && targetContainerRef.current && targetCanvasRef.current) {
            const handleResize = () => {
                const { clientWidth } = targetContainerRef.current!;
                targetCanvasRef.current!.width = clientWidth;
                targetCanvasRef.current!.height = Math.min(450, window.innerHeight * 0.5);
                targetGameState.current.canvasWidth = targetCanvasRef.current!.width;
                targetGameState.current.canvasHeight = targetCanvasRef.current!.height;
                if (!isPlayingTarget) targetDraw();
            };
            window.addEventListener('resize', handleResize);
            handleResize();
            return () => window.removeEventListener('resize', handleResize);
        }
    }, [gameMode]);

    return (
        <section className="py-20 sm:py-28 bg-black min-h-screen flex flex-col items-center relative">
            {/* Floating Toast Notification */}
            {pointsNotification && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-bounce bg-gradient-to-r from-lime-400 to-[#CCFF00] text-slate-950 font-black px-6 py-3 rounded-full shadow-[0_0_30px_rgba(204,255,0,0.6)] flex items-center gap-2 border-2 border-white">
                    <span className="text-xl">🎾</span>
                    <span>+{pointsNotification.amount} נקודות!</span>
                    <span className="text-xs bg-black/10 px-2 py-0.5 rounded-full">{pointsNotification.text}</span>
                </div>
            )}

            {/* Points Info Modal */}
            {showPointsInfoModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in" dir="rtl">
                    <div className="bg-slate-900 border border-white/20 rounded-3xl p-6 md:p-8 max-w-lg w-full text-right shadow-[0_20px_60px_rgba(0,0,0,0.8)] relative space-y-5 max-h-[90vh] overflow-y-auto">
                        <button 
                            onClick={() => setShowPointsInfoModal(false)}
                            className="absolute top-4 left-4 text-gray-400 hover:text-white text-xl font-bold p-2"
                        >
                            ✕
                        </button>
                        
                        <div className="flex items-center gap-3 border-b border-gray-800 pb-4">
                            <span className="text-3xl">🏆</span>
                            <div>
                                <h3 className="text-xl font-black text-white">חישוב המסלול ל-1,000 נקודות</h3>
                                <p className="text-xs text-[#CCFF00]">תכנית הגעה לאימון אישי חינם תוך כחודש (30 ימים)!</p>
                            </div>
                        </div>

                        {/* Dynamic Earning Breakdown Summary */}
                        <div className="p-4 bg-slate-800/80 border border-lime-500/30 rounded-2xl space-y-2 text-xs">
                            <div className="font-bold text-white text-sm flex items-center justify-between border-b border-white/10 pb-2">
                                <span>⚡ צבירת נקודות חופשית ללא הגבלה:</span>
                                <span className="text-[#CCFF00] font-black text-base">ללא תקרה!</span>
                            </div>
                            <div className="flex justify-between text-gray-300">
                                <span>🎁 התחברות יומית:</span>
                                <strong className="text-white">+10 נקודות ביום</strong>
                            </div>
                            <div className="flex justify-between text-gray-300">
                                <span>🎮 משחקים ואתגרים:</span>
                                <strong className="text-white">ללא הגבלה - צבור ככל שתרצה!</strong>
                            </div>
                            <div className="flex justify-between font-bold text-[#CCFF00] pt-1 border-t border-white/10">
                                <span>עיקרון המסלול:</span>
                                <span>ככל שמשחקים יותר – מגיעים מהר יותר ל-1,000 נקודות! 🚀</span>
                            </div>
                        </div>

                        <div className="space-y-3 text-sm text-gray-300 leading-relaxed">
                            <div className="p-3 bg-black/40 rounded-xl border border-gray-800 flex items-start gap-3">
                                <span className="text-xl">🧠</span>
                                <div>
                                    <strong className="text-white">טריוויה אקסטרים:</strong>
                                    <p className="text-xs text-gray-400 mt-0.5">+1 נקודה לכל תשובה נכונה + בונוס של עד +4 נקודות לסיבוב מצטיין.</p>
                                </div>
                            </div>

                            <div className="p-3 bg-black/40 rounded-xl border border-gray-800 flex items-start gap-3">
                                <span className="text-xl">🏓</span>
                                <div>
                                    <strong className="text-white">Tennis Pong:</strong>
                                    <p className="text-xs text-gray-400 mt-0.5">+1 נקודה לכל 5 חבטות רצופות לשמירה על כדור באוויר (עד 8 נק' למשחק).</p>
                                </div>
                            </div>

                            <div className="p-3 bg-black/40 rounded-xl border border-gray-800 flex items-start gap-3">
                                <span className="text-xl">🎯</span>
                                <div>
                                    <strong className="text-white">שבירת מטרות טניס:</strong>
                                    <p className="text-xs text-gray-400 mt-0.5">+1 נקודה לכל 30 נקודות קליעה במטרות הנעות (עד 8 נק' למשחק).</p>
                                </div>
                            </div>

                            <div className="p-3 bg-black/40 rounded-xl border border-gray-800 flex items-start gap-3">
                                <span className="text-xl">🎁</span>
                                <div>
                                    <strong className="text-white">בונוס התחברות יומית:</strong>
                                    <p className="text-xs text-gray-400 mt-0.5">+10 נקודות במתנה בכל יום שבו תיכנסו לאתר.</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-[#CCFF00]/10 border border-[#CCFF00]/30 rounded-2xl text-center">
                            <span className="text-xs font-bold text-[#CCFF00]">🎾 סך הכל נקודות שצברת היום ממשחקים: {dailyGameEarned} נקודות (ללא הגבלה)</span>
                        </div>

                        <button
                            onClick={() => setShowPointsInfoModal(false)}
                            className="w-full py-3 bg-[#CCFF00] text-black font-black rounded-full hover:bg-lime-300 transition-colors shadow-lg"
                        >
                            הבנתי, בוא נתחיל לצבור! 🚀
                        </button>
                    </div>
                </div>
            )}

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3 text-white">
                    פינת המשחקים
                </h2>

                {/* 1,000 Points Goal Card */}
                <div className="max-w-4xl mx-auto my-6 bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative overflow-hidden" dir="rtl">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-[#CCFF00]/10 blur-3xl rounded-full pointer-events-none" />
                    
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                        <div className="flex items-center gap-4 text-right">
                            <div className="w-16 h-16 rounded-2xl bg-[#CCFF00]/20 border border-[#CCFF00]/40 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(204,255,0,0.3)] flex-shrink-0">
                                🏆
                            </div>
                            <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="text-xl md:text-2xl font-black text-white">אתגר 1,000 הנקודות</h3>
                                    <span className="text-xs font-bold bg-[#CCFF00]/20 text-[#CCFF00] border border-[#CCFF00]/40 px-2.5 py-0.5 rounded-full">
                                        {currentMonthHebrew}
                                    </span>
                                    <button 
                                        onClick={() => setShowPointsInfoModal(true)}
                                        className="text-xs bg-white/10 hover:bg-white/20 text-gray-300 px-2.5 py-1 rounded-full border border-white/20 transition-colors"
                                    >
                                        איך צוברים? ℹ️
                                    </button>
                                </div>
                                <p className="text-xs md:text-sm text-gray-300 mt-1">
                                    הדירוג נצבר בלעדית לחודש <strong>{currentMonthHebrew}</strong>! הראשון שמגיע ל-1,000 נקודות זוכה ב<strong>אימון אישי 1-על-1 במתנה</strong>!
                                </p>
                            </div>
                        </div>

                        <div className="w-full md:w-72 flex-shrink-0 space-y-2">
                            <div className="flex justify-between items-center text-xs font-bold">
                                <span className="text-[#CCFF00] font-black text-sm">{totalPoints} / 1,000 נק'</span>
                                <span className="text-gray-400">{Math.min(100, Math.floor((totalPoints / 1000) * 100))}%</span>
                            </div>
                            <div className="w-full bg-black/60 h-3 rounded-full overflow-hidden border border-white/10 p-0.5">
                                <div 
                                    className="h-full bg-gradient-to-r from-lime-400 to-[#CCFF00] rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(204,255,0,0.8)]"
                                    style={{ width: `${Math.min(100, (totalPoints / 1000) * 100)}%` }}
                                />
                            </div>
                            <div className="text-left text-[11px] text-gray-400">
                                {totalPoints >= 1000 ? (
                                    <span className="text-[#CCFF00] font-bold">🎉 היעד הושג! פתחתם אימון אישי!</span>
                                ) : (
                                    <span>נותרו עוד {1000 - totalPoints} נקודות לייעד 🎯</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* REWARD UNLOCKED CARD */}
                    {totalPoints >= 1000 && (
                        <div className="mt-6 p-5 bg-gradient-to-r from-yellow-500/20 via-lime-500/20 to-yellow-500/20 border-2 border-[#CCFF00] rounded-2xl animate-pulse text-center relative z-10">
                            <div className="text-2xl font-black text-[#CCFF00] mb-1">🎉 מזל טוב! הגעתם ל-1,000 נקודות בחודש זה! 🎉</div>
                            <div className="text-white text-sm mb-4">מגיע לכם אימון אישי 1-על-1 במתנה במגרש הטניס עם המאמן אריק מנדלבאום.</div>
                            <a
                                href={`https://wa.me/972545558832?text=${encodeURIComponent(`שלום אריק! 🎾 הגעתי ל-1,000 נקודות בחודש ${currentMonthHebrew} במשחקים באפליקציה! אשמח לתאם את האימון האישי 1-על-1 שזכיתי בו במתנה.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-8 py-3 bg-[#CCFF00] text-black font-black text-base rounded-full hover:scale-105 transition-transform shadow-[0_0_25px_rgba(204,255,0,0.6)] cursor-pointer"
                            >
                                <span>💬 לחץ כאן לתיאום האימון ב-WhatsApp</span>
                            </a>
                        </div>
                    )}
                </div>

                {/* MONTHLY LEADERBOARD TABLE */}
                {gameMode === 'selection' && (
                    <div className="max-w-4xl mx-auto my-8 bg-slate-900/90 backdrop-blur-2xl border border-white/15 rounded-3xl p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative text-right" dir="rtl">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
                            <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="text-xl md:text-2xl font-black text-white">🏆 טבלת השחקנים המובילים</h3>
                                    <span className="text-xs bg-[#CCFF00] text-slate-950 font-black px-3 py-1 rounded-full shadow-md">
                                        חודש {currentMonthHebrew}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-300 mt-1.5">
                                    הדירוג נצבר אך ורק לחודש הנוכחי (מתאפס בכל 1 בחודש). הראשון שמגיע ל-1,000 נקודות זוכה באימון אישי!
                                </p>
                            </div>
                            <div className="text-xs text-lime-400 font-bold bg-lime-950/60 border border-lime-800/60 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                                <span>⌛ מתאפס בכל 1 בחודש</span>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-right border-collapse">
                                <thead>
                                    <tr className="border-b border-white/10 text-xs text-gray-400 font-bold">
                                        <th className="py-3 px-3 text-center">דירוג</th>
                                        <th className="py-3 px-4">מתאמן / שחקן</th>
                                        <th className="py-3 px-4">עיר</th>
                                        <th className="py-3 px-4 text-center">ניקוד החודש</th>
                                        <th className="py-3 px-4">התקדמות ל-1,000</th>
                                        <th className="py-3 px-4 text-center">סטטוס</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-xs font-medium">
                                    {getLeaderboardData().map((player, idx) => {
                                        const rank = idx + 1;
                                        const is1000 = player.points >= 1000;
                                        let rankBadge = `${rank}`;
                                        let rankStyle = 'text-gray-400 font-bold';

                                        if (rank === 1) { rankBadge = '🥇 מקום 1'; rankStyle = 'text-amber-400 font-black text-sm'; }
                                        else if (rank === 2) { rankBadge = '🥈 מקום 2'; rankStyle = 'text-slate-200 font-bold'; }
                                        else if (rank === 3) { rankBadge = '🥉 מקום 3'; rankStyle = 'text-amber-600 font-bold'; }

                                        return (
                                            <tr
                                                key={player.id}
                                                className={`transition-colors ${
                                                    player.isUser
                                                        ? 'bg-[#CCFF00]/15 border-2 border-[#CCFF00]/60 font-bold'
                                                        : 'hover:bg-white/5'
                                                }`}
                                            >
                                                <td className={`py-4 px-3 text-center ${rankStyle}`}>
                                                    {rankBadge}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={player.avatar}
                                                            alt={player.name}
                                                            className={`w-10 h-10 rounded-xl object-cover ${
                                                                player.isUser ? 'border-2 border-[#CCFF00] shadow-[0_0_10px_rgba(204,255,0,0.5)]' : 'border border-white/20'
                                                            }`}
                                                        />
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-sm ${player.isUser ? 'text-[#CCFF00] font-black' : 'text-white font-bold'}`}>
                                                                    {player.name}
                                                                </span>
                                                                {player.isUser && (
                                                                    <span className="text-[10px] bg-[#CCFF00] text-slate-950 font-black px-2 py-0.5 rounded-md shadow-sm">
                                                                        את/ה
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <span className="text-[11px] text-gray-400">{player.badge}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4 text-gray-300 text-xs">
                                                    {player.city}
                                                </td>
                                                <td className="py-4 px-4 text-center">
                                                    <span className="font-black text-white text-base">
                                                        {player.points.toLocaleString()}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400"> / 1,000</span>
                                                </td>
                                                <td className="py-4 px-4 min-w-[140px]">
                                                    <div className="w-full bg-black/60 h-2.5 rounded-full overflow-hidden border border-white/10">
                                                        <div
                                                            className={`h-full rounded-full transition-all duration-500 ${
                                                                player.isUser
                                                                    ? 'bg-gradient-to-r from-lime-400 to-[#CCFF00] shadow-[0_0_10px_rgba(204,255,0,0.8)]'
                                                                    : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                                                            }`}
                                                            style={{ width: `${Math.min(100, (player.points / 1000) * 100)}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-[10px] text-gray-400 block mt-1">
                                                        {Math.min(100, Math.floor((player.points / 1000) * 100))}% מתוך היעד
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 text-center">
                                                    {is1000 ? (
                                                        <span className="inline-block px-3 py-1 bg-amber-400/20 text-amber-300 border border-amber-400/50 rounded-full text-xs font-black animate-pulse">
                                                            🏆 זכה באימון!
                                                        </span>
                                                    ) : rank === 1 ? (
                                                        <span className="inline-block px-2.5 py-1 bg-[#CCFF00]/20 text-[#CCFF00] border border-[#CCFF00]/40 rounded-full text-xs font-bold">
                                                            🔥 מוביל החודש
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400 text-xs">
                                                            בתחרות 🎾
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {gameMode === 'selection' && (
                    <div className="max-w-7xl mx-auto mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 flex flex-col items-center transition-all hover:scale-105 hover:border-[#9EFF00]/50 group shadow-2xl">
                             <div className="w-16 h-16 rounded-2xl bg-[#9EFF00] flex items-center justify-center text-black mb-4 shadow-[0_0_20px_rgba(158,255,0,0.3)]">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                             </div>
                             <h3 className="text-xl font-bold text-white mb-2">Tennis Pong</h3>
                             <p className="text-gray-400 text-center text-xs mb-6">חממו את הידיים ושמרו על הכדור באוויר. משחק פעולה מהיר ורטרו!</p>
                             <button onClick={() => setGameMode('action')} className="mt-auto px-8 py-2.5 bg-[#9EFF00] text-black font-bold text-sm rounded-full hover:opacity-80 transition-opacity">שחק עכשיו</button>
                        </div>

                        <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 flex flex-col items-center transition-all hover:scale-105 hover:border-[#00A9FF]/50 group shadow-2xl">
                             <div className="w-16 h-16 rounded-2xl bg-[#00A9FF] flex items-center justify-center text-black mb-4 shadow-[0_0_20px_rgba(0,169,255,0.3)]">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                             </div>
                             <h3 className="text-xl font-bold text-white mb-2">טריוויה אקסטרים</h3>
                             <p className="text-gray-400 text-center text-xs mb-6">אתגר 60 שניות! כמה שאלות טניס תצליחו לענות נכון תחת לחץ הזמן? (מעל 1000 שאלות)</p>
                             <button onClick={() => setGameMode('trivia')} className="mt-auto px-8 py-2.5 bg-[#00A9FF] text-black font-bold text-sm rounded-full hover:opacity-80 transition-opacity">התחל טריוויה</button>
                        </div>

                        <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 flex flex-col items-center transition-all hover:scale-105 hover:border-yellow-500/50 group shadow-2xl">
                             <div className="w-16 h-16 rounded-2xl bg-yellow-500 flex items-center justify-center text-black mb-4 shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                             </div>
                             <h3 className="text-xl font-bold text-white mb-2">שבירת מטרות</h3>
                             <p className="text-gray-400 text-center text-xs mb-6">אימון מטרות דינמי מהיר בנייד! פוצצו מטרות טניס צבעוניות ובנו קומבו שיא בזמן אמת!</p>
                             <button onClick={() => setGameMode('target')} className="mt-auto px-8 py-2.5 bg-yellow-500 text-black font-bold text-sm rounded-full hover:opacity-80 transition-opacity">התחל אימון</button>
                        </div>
                    </div>
                )}

                {gameMode === 'wall' && (
                    <WallChallenge 
                        onBackToGames={() => setGameMode('selection')}
                        onAddPoints={(pts, reason) => addAccumulatedPoints(pts, reason)}
                    />
                )}
                
                {gameMode === 'action' && (
                    <div className="animate-fade-in w-full">
                        <div className="flex items-center justify-between max-w-2xl mx-auto mb-4" dir="rtl">
                            <button 
                                onClick={() => { setIsPlayingAction(false); setGameMode('selection'); }} 
                                className="py-2.5 px-5 bg-slate-900/90 hover:bg-slate-800 text-gray-200 hover:text-white rounded-2xl text-xs font-black border border-white/20 shadow-lg flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
                            >
                                <span>⬅️ חזרה לבחירת משחק (יציאה)</span>
                            </button>
                            
                            <div className="flex items-center gap-6 text-sm md:text-base font-black font-mono">
                                <div className="text-white">ניקוד: <span className="text-[#9EFF00]">{actionScore}</span></div>
                                <div className="text-white">שיא: <span className="text-[#00A9FF]">{actionHighScore}</span></div>
                            </div>
                        </div>

                        <div ref={containerRef} className="relative w-full max-w-2xl mx-auto bg-gray-900 rounded-2xl overflow-hidden border-2 border-gray-800 shadow-2xl">
                            <canvas ref={canvasRef} onMouseMove={(e) => handleActionMove(e.clientX)} onTouchMove={(e) => handleActionMove(e.touches[0].clientX)} className="w-full cursor-none touch-none block bg-black" />
                            
                            {/* Floating Quit Button during active play */}
                            {isPlayingAction && (
                                <button
                                    onClick={() => { setIsPlayingAction(false); setGameMode('selection'); }}
                                    className="absolute top-3 left-3 z-20 px-3 py-1.5 bg-red-600/80 hover:bg-red-600 text-white font-bold text-xs rounded-xl border border-red-400/50 shadow-lg cursor-pointer transition-all"
                                >
                                    ✕ יציאה באמצע
                                </button>
                            )}

                            {(!isPlayingAction) && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md z-10 p-6 text-center space-y-4" dir="rtl">
                                    <h3 className="text-3xl font-black text-white">{actionGameOver ? 'המשחק נגמר!' : 'Tennis Pong'}</h3>
                                    {actionGameOver && (
                                        <div className="text-center space-y-2 mb-2">
                                            <p className="text-xl text-gray-200 font-bold">הניקוד שהגעת אליו: <span className="text-[#CCFF00] font-black">{actionScore}</span></p>
                                            {lastGameEarned !== null && (
                                                <div className="px-4 py-2 bg-[#CCFF00]/20 border border-[#CCFF00]/40 rounded-full text-[#CCFF00] font-black text-xs inline-block">
                                                    +{lastGameEarned} נקודות למאגר! (סה"כ: {totalPoints}/1000)
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <div className="flex flex-col sm:flex-row items-center gap-3">
                                        <button 
                                            onClick={initActionGame} 
                                            className="px-8 py-3 text-base font-black text-black bg-[#9EFF00] rounded-full hover:bg-lime-300 transition-transform shadow-[0_0_20px_rgba(204,255,0,0.5)] cursor-pointer"
                                        >
                                            {actionGameOver ? '🔄 שחק שוב' : '🚀 התחל משחק'}
                                        </button>
                                        <button 
                                            onClick={() => setGameMode('selection')} 
                                            className="px-6 py-3 text-xs font-bold text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-full border border-white/20 transition-all cursor-pointer"
                                        >
                                            ⬅️ חזרה לתפריט המשחקים
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {gameMode === 'target' && (
                    <div className="animate-fade-in w-full">
                        <div className="flex items-center justify-between max-w-2xl mx-auto mb-4" dir="rtl">
                            <button 
                                onClick={() => { setIsPlayingTarget(false); setGameMode('selection'); }} 
                                className="py-2.5 px-5 bg-slate-900/90 hover:bg-slate-800 text-gray-200 hover:text-white rounded-2xl text-xs font-black border border-white/20 shadow-lg flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
                            >
                                <span>⬅️ חזרה לבחירת משחק (יציאה)</span>
                            </button>
                        </div>
                        
                        <div className="grid grid-cols-3 max-w-2xl mx-auto items-center gap-4 bg-gray-900/50 border border-gray-800 p-4 rounded-2xl mb-4 text-right" dir="rtl">
                            <div>
                                <div className="text-xs text-gray-400">ניקוד:</div>
                                <div className="text-2xl font-black text-[#9EFF00]">{targetScore}</div>
                            </div>
                            <div className="text-center">
                                <div className="text-xs text-gray-400 mb-1">זמן נותר:</div>
                                <div className={`text-2xl font-mono font-black px-4 py-1 rounded-full inline-block ${targetTimeLeft <= 10 ? 'text-red-500 animate-pulse bg-red-950/40' : 'text-yellow-400 bg-yellow-950/20'}`}>
                                    {targetTimeLeft} ש'
                                </div>
                            </div>
                            <div className="text-left flex flex-col items-end">
                                <div className="text-xs text-gray-400">רצף קומבו:</div>
                                <div className={`text-2xl font-black ${targetCombo > 1 ? 'text-yellow-400 scale-110' : 'text-gray-500'} transition-transform`}>
                                    {targetCombo > 1 ? `x${targetCombo}` : 'אין'}
                                </div>
                            </div>
                        </div>

                        <div ref={targetContainerRef} className="relative w-full max-w-2xl mx-auto bg-gray-900 rounded-2xl overflow-hidden border-2 border-gray-800 shadow-2xl">
                            <canvas 
                                ref={targetCanvasRef} 
                                onMouseDown={(e) => handleTargetCanvasClick(e.clientX, e.clientY)}
                                onTouchStart={(e) => handleTargetCanvasClick(e.touches[0].clientX, e.touches[0].clientY)}
                                className="w-full touch-none block cursor-crosshair" 
                            />

                            {/* Floating Quit Button during active target game */}
                            {isPlayingTarget && (
                                <button
                                    onClick={() => { setIsPlayingTarget(false); setGameMode('selection'); }}
                                    className="absolute top-3 left-3 z-20 px-3 py-1.5 bg-red-600/80 hover:bg-red-600 text-white font-bold text-xs rounded-xl border border-red-400/50 shadow-lg cursor-pointer transition-all"
                                >
                                    ✕ יציאה באמצע
                                </button>
                            )}

                            {(!isPlayingTarget) && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm z-10 text-center p-6 space-y-4" dir="rtl">
                                    <span className="text-5xl animate-bounce">🎯</span>
                                    <h3 className="text-3xl font-black text-white">{targetGameOver ? 'המשחק נגמר!' : 'אימון מטרות טניס'}</h3>
                                    
                                    {targetGameOver ? (
                                        <div className="space-y-4">
                                            <p className="text-xl text-gray-300">הגעת לניקוד פנטסטי של <span className="font-bold text-[#9EFF00]">{targetScore}</span> נקודות!</p>
                                            {lastGameEarned !== null && (
                                                <div className="px-4 py-2 bg-[#CCFF00]/20 border border-[#CCFF00]/40 rounded-full text-[#CCFF00] font-black text-sm inline-block">
                                                    +{lastGameEarned} נקודות למאגר! (סה"כ במאגר: {totalPoints}/1000)
                                                </div>
                                            )}
                                            <div className="p-3 bg-black/50 border border-gray-800 rounded-xl inline-block px-8">
                                                <div className="text-xs text-gray-400">שיא אישי שלכם:</div>
                                                <div className="text-2xl font-black text-[#00A9FF]">{targetHighScore}</div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="max-w-md text-gray-300 text-sm leading-relaxed space-y-2">
                                            <p>המטרות מופיעות במקומות שונים על המגרש. לחצו/געו בהן במהירות לפני שהן נעלמות!</p>
                                            <p className="text-[#9EFF00]">🟢 מטרה רגילה (10 נק') | 🟡 מטרת זהב (30 נק')</p>
                                            <p className="text-[#FF5733]">🟠 מטרה זזה (20 נק') | 🔵 מטרה מתכווצת (15 נק')</p>
                                            <p className="text-gray-400 text-xs font-bold mt-2">רצף קליעות רצוף מכפיל את הניקוד שלכם בטירוף!</p>
                                        </div>
                                    )}
                                    
                                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                                        <button 
                                            onClick={initTargetGame} 
                                            className="px-8 py-3 text-base font-black text-black bg-gradient-to-r from-yellow-500 to-[#9EFF00] rounded-full hover:scale-105 transition-transform shadow-[0_0_20px_rgba(158,255,0,0.4)] cursor-pointer"
                                        >
                                            {targetGameOver ? '🔄 נסו שוב' : '🚀 התחל אימון'}
                                        </button>
                                        <button 
                                            onClick={() => { setIsPlayingTarget(false); setGameMode('selection'); }} 
                                            className="px-6 py-3 text-xs font-bold text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-full border border-white/20 transition-all cursor-pointer"
                                        >
                                            ⬅️ חזרה לתפריט המשחקים
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {gameMode === 'trivia' && (
                    <div className="animate-fade-in w-full max-w-2xl mx-auto text-right" dir="rtl">
                        <div className="flex justify-between items-center mb-6">
                            <button 
                                onClick={() => { setTriviaActive(false); setTriviaGameOver(false); setGameMode('selection'); }} 
                                className="py-2.5 px-5 bg-slate-900/90 hover:bg-slate-800 text-gray-200 hover:text-white rounded-2xl text-xs font-black border border-white/20 shadow-lg flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
                            >
                                <span>⬅️ חזרה לתפריט המשחקים {triviaActive ? '(יציאה באמצע)' : ''}</span>
                            </button>
                        </div>

                        {/* WELCOME / PRE-GAME VIEW */}
                        {!triviaActive && !triviaGameOver && (
                            <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl text-center space-y-6">
                                <span className="text-6xl">⏱️</span>
                                <h3 className="text-3xl font-black text-white">אתגר טריוויה 60 שניות!</h3>
                                <p className="text-gray-300 text-lg max-w-lg mx-auto">
                                    כמה שאלות טניס מקצועיות תצליחו לפתור תחת לחץ השעון?
                                    <br />
                                    המאגר שלנו מכיל **מעל 1000 שאלות** דינמיות הכוללות היסטוריה, שחקנים, חוקים, סטטיסטיקות ומהלכים מורכבים.
                                </p>
                                <div className="p-4 bg-black/40 rounded-2xl max-w-md mx-auto border border-gray-800">
                                    <div className="text-gray-400 font-bold">שיא אישי נוכחי:</div>
                                    <div className="text-3xl font-black text-[#9EFF00] mt-1">{triviaHighScore} נקודות</div>
                                </div>
                                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                                    <button
                                        onClick={startTriviaGame}
                                        className="px-10 py-4 bg-gradient-to-r from-[#00A9FF] to-[#9EFF00] text-black text-lg font-extrabold rounded-full hover:scale-105 transition-transform shadow-[0_0_25px_rgba(158,255,0,0.4)] cursor-pointer"
                                    >
                                        התחל אתגר 60 שניות 🚀
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* GAME ACTIVE VIEW */}
                        {triviaActive && !triviaGameOver && triviaQuestions.length > 0 && (
                            <div className="space-y-6">
                                {/* Timer & Score Bar */}
                                <div className="grid grid-cols-3 items-center gap-4 bg-gray-900/50 border border-gray-800 p-4 rounded-2xl">
                                    <div className="text-right">
                                        <div className="text-xs text-gray-400">ניקוד:</div>
                                        <div className="text-2xl font-black text-[#9EFF00]">{triviaScore}</div>
                                    </div>
                                    <div className="text-center relative flex flex-col items-center justify-center">
                                        <div className="text-xs text-gray-400 mb-1">זמן נותר:</div>
                                        <div className={`text-3xl font-mono font-black px-4 py-1 rounded-full ${triviaTimeLeft <= 10 ? 'text-red-500 animate-pulse bg-red-950/40' : 'text-yellow-400 bg-yellow-950/20'}`}>
                                            {triviaTimeLeft} ש'
                                        </div>
                                    </div>
                                    <div className="text-left">
                                        <div className="text-xs text-gray-400">תשובות נכונות:</div>
                                        <div className="text-2xl font-black text-[#00A9FF]">{correctCount} מתוך {totalAnswered}</div>
                                    </div>
                                </div>

                                {/* Progress Bar of Time */}
                                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-1000 ${triviaTimeLeft <= 10 ? 'bg-red-500' : 'bg-gradient-to-r from-[#00A9FF] to-[#9EFF00]'}`} 
                                        style={{ width: `${(triviaTimeLeft / 60) * 100}%` }}
                                    />
                                </div>

                                {/* Question Card */}
                                <div className="bg-gray-900/60 border border-gray-800 rounded-3xl p-6 md:p-8 shadow-2xl">
                                    <h3 className="text-xl md:text-2xl font-bold text-white mb-8 leading-relaxed">
                                        {triviaQuestions[currentQuestionIdx].question}
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {triviaQuestions[currentQuestionIdx].options.map((option, idx) => {
                                            const isCorrect = idx === triviaQuestions[currentQuestionIdx].correct;
                                            const isSelected = selectedOption === idx;
                                            let btnClass = "w-full p-4 text-right rounded-2xl border-2 transition-all duration-200 text-lg font-medium flex items-center justify-between ";
                                            
                                            if (selectedOption === null) {
                                                btnClass += "bg-black border-gray-800 hover:border-[#00A9FF] hover:bg-gray-950 text-gray-300";
                                            } else {
                                                if (isCorrect) {
                                                    btnClass += "bg-green-950/40 border-[#9EFF00] text-white shadow-[0_0_15px_rgba(158,255,0,0.2)]";
                                                } else if (isSelected) {
                                                    btnClass += "bg-red-950/40 border-red-500 text-white";
                                                } else {
                                                    btnClass += "bg-black border-gray-950 text-gray-600 opacity-40";
                                                }
                                            }

                                            return (
                                                <button 
                                                    key={idx} 
                                                    onClick={() => handleTriviaOptionClick(idx)}
                                                    disabled={selectedOption !== null}
                                                    className={btnClass}
                                                >
                                                    <span className="flex-1">{option}</span>
                                                    <span className="text-sm font-bold opacity-30">({String.fromCharCode(65 + idx)})</span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Real-time Fact / Explanation Display */}
                                    {showFact && (
                                        <div className="mt-6 p-4 bg-[#00A9FF]/10 rounded-2xl border-r-4 border-[#00A9FF] animate-fade-in flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                            <p className="text-gray-200 text-sm leading-relaxed flex-1">
                                                <strong>עובדת טניס:</strong> {triviaQuestions[currentQuestionIdx].fact}
                                            </p>
                                            <button 
                                                onClick={handleNextQuestion}
                                                className="px-6 py-2 bg-white text-black font-extrabold rounded-xl hover:bg-gray-200 transition-colors flex-shrink-0 text-sm"
                                            >
                                                המשך מייד ➔
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* GAME OVER VIEW */}
                        {triviaGameOver && (
                            <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl text-center space-y-6 animate-fade-in">
                                <span className="text-6xl">🏆</span>
                                <h3 className="text-3xl font-black text-white">המשחק נגמר!</h3>
                                <p className="text-gray-400 text-lg">בואו נראה איך תיפקדתם תחת לחץ של דקה אחת שלמה:</p>
                                
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
                                    <div className="p-4 bg-black/40 rounded-2xl border border-gray-800">
                                        <div className="text-xs text-gray-400">ניקוד סופי:</div>
                                        <div className="text-3xl font-black text-[#9EFF00] mt-1">{triviaScore}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-2xl border border-gray-800">
                                        <div className="text-xs text-gray-400">נכונות:</div>
                                        <div className="text-3xl font-black text-[#00A9FF] mt-1">{correctCount}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-2xl border border-gray-800">
                                        <div className="text-xs text-gray-400">שאלות שנענו:</div>
                                        <div className="text-3xl font-black text-white mt-1">{totalAnswered}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-2xl border border-gray-800">
                                        <div className="text-xs text-gray-400">דיוק:</div>
                                        <div className="text-3xl font-black text-purple-400 mt-1">
                                            {totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0}%
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 bg-[#00A9FF]/10 rounded-2xl max-w-xl mx-auto border border-[#00A9FF]/20">
                                    <div className="text-xs text-gray-400">דירוג המאמן אריק מנדלבאום:</div>
                                    <div className="text-xl font-bold text-white mt-2">{getTriviaRank()}</div>
                                </div>

                                {lastGameEarned !== null && (
                                    <div className="p-4 bg-gradient-to-r from-lime-500/20 to-[#CCFF00]/20 rounded-2xl max-w-xl mx-auto border border-[#CCFF00]/40 flex items-center justify-center gap-2">
                                        <span className="text-xl">🎾</span>
                                        <span className="text-[#CCFF00] font-black text-lg">
                                            הרווחת +{lastGameEarned} נקודות למאגר! (סה"כ במאגר: {totalPoints} / 1,000)
                                        </span>
                                    </div>
                                )}

                                <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                                    <button 
                                        onClick={startTriviaGame} 
                                        className="px-10 py-4 bg-gradient-to-r from-[#00A9FF] to-[#9EFF00] text-black text-lg font-black rounded-full hover:scale-105 transition-transform shadow-lg"
                                    >
                                        נסו שוב ⏱️
                                    </button>
                                    <button 
                                        onClick={() => { setTriviaGameOver(false); setGameMode('selection'); }} 
                                        className="px-10 py-4 border-2 border-gray-700 text-gray-300 text-lg font-bold rounded-full hover:bg-white/5 transition-colors"
                                    >
                                        לתפריט הראשי
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Games;
