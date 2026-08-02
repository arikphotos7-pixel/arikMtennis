import React, { useState, useEffect, useRef } from 'react';

interface WallChallengeProps {
  onBackToGames: () => void;
  onAddPoints?: (points: number, reason: string) => void;
}

type DifficultyLevel = 'easy' | 'medium' | 'hard';

interface DifficultyConfig {
  name: string;
  sizePercent: number; // percentage of screen width
  threshold: number;   // motion sensitivity threshold
  boxLabel: string;
}

const DIFFICULTIES: Record<DifficultyLevel, DifficultyConfig> = {
  easy: {
    name: 'קל',
    sizePercent: 35,
    threshold: 18,
    boxLabel: 'מטרה רחבה'
  },
  medium: {
    name: 'בינוני',
    sizePercent: 26,
    threshold: 22,
    boxLabel: 'מטרה סטנדרטית'
  },
  hard: {
    name: 'קשה',
    sizePercent: 18,
    threshold: 26,
    boxLabel: 'מטרה קטנה'
  }
};

export const WallChallenge: React.FC<WallChallengeProps> = ({ onBackToGames, onAddPoints }) => {
  // Game States: 'intro' | 'calibrating' | 'playing' | 'gameover'
  const [gameState, setGameState] = useState<'intro' | 'calibrating' | 'playing' | 'gameover'>('intro');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  
  // Timer & Counters
  const [timeLeft, setTimeLeft] = useState<number>(90);
  const [hits, setHits] = useState<number>(0);
  const [countdown, setCountdown] = useState<number>(3);
  const [isFlashing, setIsFlashing] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem('wall_challenge_best');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Target Box Position (Percentage of container)
  const [targetBoxPos, setTargetBoxPos] = useState<{ x: number; y: number }>({ x: 50, y: 42 }); // percentages
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const processingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Motion Detection Memory
  const prevImageDataRef = useRef<Uint8ClampedArray | null>(null);
  const lastHitTimeRef = useRef<number>(0);
  const hitsRef = useRef<number>(0);
  hitsRef.current = hits;

  // Sound Synth Generator
  const playHitSound = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.error('Audio synth error:', e);
    }
  };

  const playWinSound = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.3, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.12 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.3);
      });
    } catch (e) {}
  };

  // Start Camera Stream
  const initCamera = async () => {
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playErr: any) {
          if (playErr.name !== 'AbortError') {
            console.warn('Video play interrupted:', playErr);
          }
        }
      }
      return true;
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.warn('Camera request aborted by system/browser.');
      } else {
        console.error('Camera access error:', err);
      }
      try {
        // Fallback to basic camera request
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = fallbackStream;
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          try {
            await videoRef.current.play();
          } catch (pErr: any) {
            if (pErr.name !== 'AbortError') console.warn('Fallback play interrupted:', pErr);
          }
        }
        return true;
      } catch (fallbackErr: any) {
        setCameraError('לא ניתן לגשת למצלמה. לחץ/י על "נסה שוב" או ודא/י שהענקת הרשאה בדפדפן.');
        return false;
      }
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
  };

  // Start Challenge Flow
  const startChallenge = async () => {
    const success = await initCamera();
    if (!success) return;

    setHits(0);
    setTimeLeft(90);
    setCountdown(3);
    setGameState('calibrating');
  };

  // Countdown timer for Calibration (3 -> 2 -> 1)
  useEffect(() => {
    if (gameState === 'calibrating') {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setGameState('playing');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  // Main Active Game Timer (90 seconds count down)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'playing') {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleGameOver();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState]);

  // Handle Game Over
  const handleGameOver = () => {
    setGameState('gameover');
    stopCamera();

    const currentHits = hitsRef.current;
    if (currentHits > bestScore) {
      setBestScore(currentHits);
      localStorage.setItem('wall_challenge_best', currentHits.toString());
    }

    if (currentHits >= 30) {
      playWinSound();
      triggerConfetti();
      // Add points to accumulated pool
      if (onAddPoints) {
        onAddPoints(20, 'אתגר הקיר - 30 פגיעות!');
      } else {
        const saved = localStorage.getItem('arik_accumulated_points');
        const curr = saved ? parseInt(saved, 10) : 0;
        const newTotal = curr + 20;
        localStorage.setItem('arik_accumulated_points', newTotal.toString());
        window.dispatchEvent(new CustomEvent('arik_points_changed', { detail: { newTotal } }));
      }
    } else if (currentHits > 0) {
      const earned = Math.min(10, Math.floor(currentHits / 3));
      if (earned > 0) {
        if (onAddPoints) {
          onAddPoints(earned, 'אתגר הקיר');
        } else {
          const saved = localStorage.getItem('arik_accumulated_points');
          const curr = saved ? parseInt(saved, 10) : 0;
          const newTotal = curr + earned;
          localStorage.setItem('arik_accumulated_points', newTotal.toString());
          window.dispatchEvent(new CustomEvent('arik_points_changed', { detail: { newTotal } }));
        }
      }
    }
  };

  // Motion Detection Loop with Canvas
  useEffect(() => {
    if (gameState !== 'playing') return;

    let lastCheckTime = performance.now();
    const config = DIFFICULTIES[difficulty];

    const processMotionFrame = () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        animFrameIdRef.current = requestAnimationFrame(processMotionFrame);
        return;
      }

      const now = performance.now();
      // Run detection every ~100ms
      if (now - lastCheckTime >= 90) {
        lastCheckTime = now;

        const pCanvas = processingCanvasRef.current || document.createElement('canvas');
        processingCanvasRef.current = pCanvas;
        
        // Small sample size for rapid pixel diff calculations
        const sampleW = 60;
        const sampleH = 60;
        pCanvas.width = sampleW;
        pCanvas.height = sampleH;

        const ctx = pCanvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          // Compute video box source crop coordinates based on targetBoxPos
          const vWidth = video.videoWidth || 640;
          const vHeight = video.videoHeight || 480;

          const boxWidthPx = (vWidth * config.sizePercent) / 100;
          const boxHeightPx = boxWidthPx; // square target

          const boxXPx = Math.max(0, (vWidth * targetBoxPos.x) / 100 - boxWidthPx / 2);
          const boxYPx = Math.max(0, (vHeight * targetBoxPos.y) / 100 - boxHeightPx / 2);

          // Draw cropped target box onto sample canvas
          ctx.drawImage(
            video,
            boxXPx, boxYPx, boxWidthPx, boxHeightPx,
            0, 0, sampleW, sampleH
          );

          const imgData = ctx.getImageData(0, 0, sampleW, sampleH);
          const pixels = imgData.data;

          if (prevImageDataRef.current && prevImageDataRef.current.length === pixels.length) {
            let totalDelta = 0;
            const pixelCount = sampleW * sampleH;

            // Compare luminance change
            for (let i = 0; i < pixels.length; i += 4) {
              const rDiff = Math.abs(pixels[i] - prevImageDataRef.current[i]);
              const gDiff = Math.abs(pixels[i + 1] - prevImageDataRef.current[i + 1]);
              const bDiff = Math.abs(pixels[i + 2] - prevImageDataRef.current[i + 2]);
              totalDelta += (rDiff + gDiff + bDiff) / 3;
            }

            const avgPixelDelta = totalDelta / pixelCount;

            // Cooldown check (500ms between hits)
            if (avgPixelDelta > config.threshold && now - lastHitTimeRef.current > 500) {
              lastHitTimeRef.current = now;
              playHitSound();
              
              setIsFlashing(true);
              setTimeout(() => setIsFlashing(false), 200);

              setHits(prev => {
                const nextHits = prev + 1;
                // Instant Win if 30 hits reached early!
                if (nextHits >= 30) {
                  setTimeout(() => handleGameOver(), 300);
                }
                return nextHits;
              });
            }
          }

          // Save current frame for next comparison
          prevImageDataRef.current = new Uint8ClampedArray(pixels);
        }
      }

      animFrameIdRef.current = requestAnimationFrame(processMotionFrame);
    };

    animFrameIdRef.current = requestAnimationFrame(processMotionFrame);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [gameState, difficulty, targetBoxPos]);

  // Confetti Animation Effect
  const triggerConfetti = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces: Array<{
      x: number; y: number; vx: number; vy: number; color: string; size: number; rotation: number; rotSpeed: number;
    }> = [];

    const colors = ['#CCFF00', '#00A9FF', '#FF2E93', '#FFFFFF', '#FFC700'];
    for (let i = 0; i < 120; i++) {
      pieces.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.7) * 16,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 6,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10
      });
    }

    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.3; // gravity
        p.rotation += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      frame++;
      if (frame < 180) {
        requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    render();
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Handle Box Dragging for user positioning
  const handleTouchOrMouseDown = () => {
    if (gameState === 'intro') {
      setIsDragging(true);
    }
  };

  const shareResult = () => {
    const text = `🎾 הצלחתי ${hits} פגיעות באתגר הקיר של אריק מנדלבאום! נסו גם אתם: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: 'אתגר הקיר - טניס', text, url: window.location.href }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-slate-950 text-white font-sans overflow-hidden flex flex-col justify-between" dir="rtl">
      
      {/* Background Camera Video Stream */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          gameState === 'playing' || gameState === 'calibrating' ? 'opacity-100 scale-x-[-1]' : 'opacity-20 pointer-events-none'
        }`}
      />

      {/* Confetti Overlay Canvas */}
      <canvas ref={overlayCanvasRef} className="absolute inset-0 pointer-events-none z-40" />

      {/* STAGE 1 — INTRO SCREEN */}
      {gameState === 'intro' && (
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center p-4 md:p-8 max-w-2xl mx-auto text-center my-auto animate-fade-in">
          
          <button
            onClick={onBackToGames}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full border border-white/20 text-xs font-bold transition-all flex items-center gap-1"
          >
            ← חזרה למשחקים
          </button>

          <div className="w-20 h-20 bg-[#CCFF00]/20 border-2 border-[#CCFF00] rounded-3xl flex items-center justify-center text-4xl mb-4 shadow-[0_0_30px_rgba(204,255,0,0.4)] animate-bounce">
            🧱
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-2">
            אתגר הקיר בזמן אמת
          </h1>
          <p className="text-sm md:text-base text-gray-300 mb-6 max-w-lg leading-relaxed">
            העמידו את המכשיר מול הקיר, הציבו את הריבוע הירוק ופגעו בו עם כדור הטניס <strong className="text-[#CCFF00]">30 פעמים תוך 90 שניות</strong>!
          </p>

          {/* Difficulty Level Selector */}
          <div className="w-full bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 mb-6 shadow-xl">
            <label className="block text-xs font-bold text-gray-400 mb-3 text-right">
              רמת קושי (גודל מטרה ורגישות):
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(DIFFICULTIES) as DifficultyLevel[]).map(lvl => {
                const cfg = DIFFICULTIES[lvl];
                const isSel = difficulty === lvl;
                return (
                  <button
                    key={lvl}
                    onClick={() => setDifficulty(lvl)}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs transition-all border ${
                      isSel
                        ? 'bg-[#CCFF00] text-slate-950 border-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.5)] scale-105'
                        : 'bg-black/40 text-gray-300 border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div>{cfg.name}</div>
                    <div className="text-[10px] opacity-80 font-normal">{cfg.boxLabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Goal & Reward Banner */}
          <div className="w-full bg-gradient-to-r from-lime-500/20 via-[#CCFF00]/10 to-lime-500/20 border border-[#CCFF00]/40 rounded-2xl p-3 mb-6 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-xl">🏆</span>
              <span className="font-bold text-white text-right">השלימו 30 פגיעות וקבלו +20 נקודות למאגר האישי!</span>
            </div>
            {bestScore > 0 && (
              <span className="text-[#CCFF00] font-black bg-black/40 px-2.5 py-1 rounded-full border border-[#CCFF00]/30">
                שיא: {bestScore}
              </span>
            )}
          </div>

          {cameraError && (
            <div className="w-full bg-red-500/20 border border-red-500 text-red-200 p-3 rounded-xl text-xs mb-4">
              {cameraError}
            </div>
          )}

          {/* Start Button */}
          <button
            onClick={startChallenge}
            className="w-full py-4 bg-[#CCFF00] text-slate-950 font-black text-lg rounded-full shadow-[0_0_30px_rgba(204,255,0,0.6)] hover:bg-lime-300 transition-all hover:scale-105 cursor-pointer flex items-center justify-center gap-2"
          >
            <span>📹 פתח מצלמה והתחל אתגר</span>
          </button>
        </div>
      )}

      {/* STAGE 2 — CALIBRATING (3s Countdown Overlay) */}
      {gameState === 'calibrating' && (
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="text-center space-y-4">
            <div className="text-xs uppercase tracking-widest text-[#CCFF00] font-bold">
              כוון את המצלמה אל הקיר
            </div>
            <div className="text-8xl font-black text-white animate-ping drop-shadow-[0_0_30px_rgba(204,255,0,0.8)]">
              {countdown}
            </div>
            <p className="text-sm text-gray-200 font-medium">המשחק מתחיל מיד...</p>
          </div>
        </div>
      )}

      {/* STAGE 3 — ACTIVE GAME HUD */}
      {(gameState === 'playing' || gameState === 'calibrating') && (
        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 md:p-6">
          
          {/* Top HUD: Time & Progress */}
          <div className="w-full max-w-xl mx-auto bg-slate-950/80 backdrop-blur-md border border-white/20 rounded-2xl p-3 shadow-2xl flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-2">
              <span className="text-lg">⏱️</span>
              <div className="text-right">
                <div className="text-[10px] text-gray-400 font-bold">זמן נותר</div>
                <div className={`text-xl font-black ${timeLeft <= 15 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                  {timeLeft} שניות
                </div>
              </div>
            </div>

            {/* Time Progress Bar */}
            <div className="flex-1 max-w-[140px] mx-3">
              <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden border border-white/10">
                <div
                  className={`h-full transition-all duration-300 ${
                    timeLeft <= 15 ? 'bg-red-500' : 'bg-[#CCFF00]'
                  }`}
                  style={{ width: `${(timeLeft / 90) * 100}%` }}
                />
              </div>
            </div>

            {/* Goal Progress */}
            <div className="text-left">
              <div className="text-[10px] text-gray-400 font-bold">יעד</div>
              <div className="text-xl font-black text-[#CCFF00]">30 פגיעות</div>
            </div>
          </div>

          {/* TARGET BOX OVERLAY ON SCREEN */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl transition-all duration-150 flex items-center justify-center pointer-events-none"
            style={{
              left: `${targetBoxPos.x}%`,
              top: `${targetBoxPos.y}%`,
              width: `${DIFFICULTIES[difficulty].sizePercent}%`,
              aspectRatio: '1/1',
              border: isFlashing ? '6px solid #FFFFFF' : '4px solid #CCFF00',
              backgroundColor: isFlashing ? 'rgba(204,255,0,0.5)' : 'rgba(204,255,0,0.08)',
              boxShadow: isFlashing
                ? '0 0 60px rgba(255,255,255,0.9), inset 0 0 40px rgba(204,255,0,0.8)'
                : '0 0 30px rgba(204,255,0,0.5), inset 0 0 20px rgba(204,255,0,0.15)',
              transform: `translate(-50%, -50%) scale(${isFlashing ? 1.12 : 1})`
            }}
          >
            <div className="text-center select-none opacity-80">
              <div className="text-2xl">🎯</div>
              <div className="text-[10px] font-black text-[#CCFF00] bg-black/60 px-2 py-0.5 rounded-full mt-1 border border-[#CCFF00]/40">
                אזור פגיעה
              </div>
            </div>
          </div>

          {/* Bottom HUD: Hit Counter */}
          <div className="w-full max-w-sm mx-auto bg-slate-950/80 backdrop-blur-md border border-white/20 rounded-2xl p-3 text-center shadow-2xl pointer-events-auto flex items-center justify-around">
            <div>
              <div className="text-[10px] text-gray-400 font-bold">פגיעות שעשית</div>
              <div className="text-4xl font-black text-[#CCFF00] tracking-tight">
                {hits} <span className="text-sm font-normal text-gray-300">/ 30</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  stopCamera();
                  onBackToGames();
                }}
                className="px-3 py-1.5 bg-red-600/80 hover:bg-red-600 border border-red-400 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-1"
              >
                <span>⬅️ יציאה למשחקים</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 4 — GAME OVER OVERLAY */}
      {gameState === 'gameover' && (
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-fade-in" dir="rtl">
          <div className="max-w-md w-full bg-slate-900 border border-white/20 rounded-3xl p-6 md:p-8 text-center space-y-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            
            {hits >= 30 ? (
              <div>
                <div className="text-6xl mb-2 animate-bounce">🏆</div>
                <h2 className="text-3xl font-black text-[#CCFF00]">אלופים! השלמתם את האתגר!</h2>
                <p className="text-sm text-gray-300 mt-2">
                  פגעתם בראשי הקיר <strong className="text-white">{hits} פעמים</strong> ב-90 שניות!
                </p>
                <div className="mt-3 p-3 bg-[#CCFF00]/20 border border-[#CCFF00] rounded-2xl text-[#CCFF00] font-black text-xs">
                  🎉 זכיתם ב-+20 נקודות למאגר האישי!
                </div>
              </div>
            ) : (
              <div>
                <div className="text-6xl mb-2">🎾</div>
                <h2 className="text-2xl font-black text-white">כל הכבוד על המאמץ!</h2>
                <p className="text-sm text-gray-300 mt-2">
                  הצלחתם להגיע ל-<strong className="text-[#CCFF00] text-lg">{hits} פגיעות</strong> מתוך 30 היעד.
                </p>
                <p className="text-xs text-gray-400 mt-1">אימון יומי בקיר הוא המפתח לדיוק מושלם על המגרש!</p>
              </div>
            )}

            {/* Score summary stats */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-black/40 border border-gray-800 rounded-2xl text-xs">
              <div>
                <span className="text-gray-400 block">תוצאה נוכחית:</span>
                <strong className="text-xl text-[#CCFF00] font-black">{hits} פגיעות</strong>
              </div>
              <div>
                <span className="text-gray-400 block">שיא אישי:</span>
                <strong className="text-xl text-white font-black">{bestScore} פגיעות</strong>
              </div>
            </div>

            {/* Buttons */}
            <div className="space-y-3 pt-2">
              <button
                onClick={startChallenge}
                className="w-full py-3.5 bg-[#CCFF00] text-slate-950 font-black rounded-full hover:bg-lime-300 transition-all shadow-[0_0_20px_rgba(204,255,0,0.4)]"
              >
                🔄 נסה שוב
              </button>

              <button
                onClick={shareResult}
                className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-full border border-white/20 transition-all text-xs flex items-center justify-center gap-2"
              >
                <span>📲 שתף תוצאה ב-WhatsApp</span>
              </button>

              <button
                onClick={onBackToGames}
                className="w-full py-2.5 text-gray-400 hover:text-white text-xs font-bold transition-all"
              >
                חזרה לתפריט המשחקים
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WallChallenge;
