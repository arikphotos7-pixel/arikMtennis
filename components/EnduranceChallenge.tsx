import React, { useState, useEffect, useRef } from 'react';

interface EnduranceChallengeProps {
  onBackToGames: () => void;
  onAddPoints?: (points: number, reason: string) => void;
}

interface AttemptHistoryItem {
  id: string;
  date: string;
  seconds: number;
  isNewBest: boolean;
}

export const EnduranceChallenge: React.FC<EnduranceChallengeProps> = ({ onBackToGames, onAddPoints }) => {
  // Game States: 'intro' | 'countdown' | 'playing' | 'ended'
  const [gameState, setGameState] = useState<'intro' | 'countdown' | 'playing' | 'ended'>('intro');
  const [countdown, setCountdown] = useState<number>(3);
  
  // Timer (counts UP in seconds)
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isNewRecordAchieved, setIsNewRecordAchieved] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // History & Best Score in localStorage
  const [bestSeconds, setBestSeconds] = useState<number>(() => {
    const saved = localStorage.getItem('endurance_challenge_best');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [history, setHistory] = useState<AttemptHistoryItem[]>(() => {
    const saved = localStorage.getItem('endurance_challenge_history');
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  });

  // Motion Detection & Camera Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const lastMotionTimeRef = useRef<number>(0);
  const [motionIntensity, setMotionIntensity] = useState<number>(0);

  // Audio synthesizer sounds
  const playBeep = (freq: number = 440, duration: number = 0.1) => {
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
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.error(e);
    }
  };

  const playRecordFanfare = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.3, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.3);
      });
    } catch (e) {}
  };

  // Format seconds to MM:SS
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Init Camera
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
        } catch (pErr: any) {
          if (pErr.name !== 'AbortError') console.warn('Video play interrupted:', pErr);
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
        setCameraError('לא ניתן לטעון את המצלמה. לחץ/י על "התחל" שוב או ודא/י שהענקת הרשאה בדפדפן.');
        return false;
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  };

  // Start Flow
  const handleStartChallenge = async () => {
    const success = await initCamera();
    if (!success) return;

    setElapsedSeconds(0);
    setIsNewRecordAchieved(false);
    setCountdown(3);
    setGameState('countdown');
  };

  // Countdown timer (3 -> 2 -> 1)
  useEffect(() => {
    if (gameState === 'countdown') {
      playBeep(600, 0.15);
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            playBeep(1200, 0.3);
            setGameState('playing');
            return 0;
          }
          playBeep(600, 0.15);
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  // Main Playing Stopwatch
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'playing') {
      timer = setInterval(() => {
        setElapsedSeconds(prev => {
          const nextVal = prev + 1;
          
          // Check if breaking record
          if (bestSeconds > 0 && nextVal > bestSeconds && !isNewRecordAchieved) {
            setIsNewRecordAchieved(true);
            playRecordFanfare();
            triggerMiniConfetti();
          }

          return nextVal;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, bestSeconds, isNewRecordAchieved]);

  // Motion Detection Loop (Visual Pulse indicator)
  useEffect(() => {
    if (gameState !== 'playing') return;

    let lastCheckTime = performance.now();

    const processMotion = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        const now = performance.now();
        if (now - lastCheckTime >= 120) {
          lastCheckTime = now;

          const pCanvas = canvasRef.current || document.createElement('canvas');
          canvasRef.current = pCanvas;
          pCanvas.width = 60;
          pCanvas.height = 60;
          const ctx = pCanvas.getContext('2d', { willReadFrequently: true });

          if (ctx) {
            ctx.drawImage(video, 0, 0, 60, 60);
            const imgData = ctx.getImageData(0, 0, 60, 60);
            const pixels = imgData.data;

            if (prevFrameRef.current && prevFrameRef.current.length === pixels.length) {
              let diffSum = 0;
              for (let i = 0; i < pixels.length; i += 4) {
                const rDiff = Math.abs(pixels[i] - prevFrameRef.current[i]);
                const gDiff = Math.abs(pixels[i + 1] - prevFrameRef.current[i + 1]);
                const bDiff = Math.abs(pixels[i + 2] - prevFrameRef.current[i + 2]);
                diffSum += (rDiff + gDiff + bDiff) / 3;
              }
              const avgDiff = diffSum / (60 * 60);
              setMotionIntensity(Math.min(100, Math.floor(avgDiff * 3)));
            }

            prevFrameRef.current = new Uint8ClampedArray(pixels);
          }
        }
      }
      animFrameRef.current = requestAnimationFrame(processMotion);
    };

    animFrameRef.current = requestAnimationFrame(processMotion);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState]);

  // Handle Stopping Challenge
  const handleStopChallenge = () => {
    stopCamera();
    setGameState('ended');

    const isNewBest = elapsedSeconds > bestSeconds;
    if (isNewBest) {
      setBestSeconds(elapsedSeconds);
      localStorage.setItem('endurance_challenge_best', elapsedSeconds.toString());
      playRecordFanfare();
      triggerMiniConfetti();
    }

    // Save to attempt history (keep last 5)
    const newHistoryItem: AttemptHistoryItem = {
      id: Date.now().toString(),
      date: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }),
      seconds: elapsedSeconds,
      isNewBest
    };

    const updatedHistory = [newHistoryItem, ...history].slice(0, 5);
    setHistory(updatedHistory);
    localStorage.setItem('endurance_challenge_history', JSON.stringify(updatedHistory));

    // Award Points
    const earnedPoints = Math.min(25, Math.floor(elapsedSeconds / 5));
    if (earnedPoints > 0) {
      if (onAddPoints) {
        onAddPoints(earnedPoints, `אתגר סיבולת (${elapsedSeconds} שניות)`);
      } else {
        const saved = localStorage.getItem('arik_accumulated_points');
        const curr = saved ? parseInt(saved, 10) : 0;
        const newTotal = curr + earnedPoints;
        localStorage.setItem('arik_accumulated_points', newTotal.toString());
        window.dispatchEvent(new CustomEvent('arik_points_changed', { detail: { newTotal } }));
      }
    }
  };

  // Mini Confetti for Records
  const triggerMiniConfetti = () => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces: Array<{
      x: number; y: number; vx: number; vy: number; color: string; size: number;
    }> = [];

    const colors = ['#CCFF00', '#9EFF00', '#00A9FF', '#FF2E93', '#FFFFFF'];
    for (let i = 0; i < 90; i++) {
      pieces.push({
        x: canvas.width / 2,
        y: canvas.height / 3,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.6) * 14,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4
      });
    }

    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      });

      frame++;
      if (frame < 120) {
        requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    render();
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const shareResult = () => {
    const text = `🎾 החזקתי ${elapsedSeconds} שניות ברצף באתגר הסיבולת של אריק מנדלבאום! הצליחו לנצח אותי? ${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: 'אתגר הסיבולת - טניס', text, url: window.location.href }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-slate-950 text-white font-sans overflow-hidden flex flex-col justify-between" dir="rtl">
      
      {/* Background Camera Feed */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          gameState === 'playing' || gameState === 'countdown' ? 'opacity-100 scale-x-[-1]' : 'opacity-20 pointer-events-none'
        }`}
      />

      {/* Confetti Overlay */}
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

          <div className="w-20 h-20 bg-[#CCFF00]/20 border-2 border-[#CCFF00] rounded-3xl flex items-center justify-center text-4xl mb-4 shadow-[0_0_30px_rgba(204,255,0,0.4)] animate-pulse">
            💪
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-2">
            אתגר הסיבולת 💪
          </h1>
          <p className="text-sm md:text-base text-gray-300 mb-6 max-w-lg leading-relaxed">
            חבוט לקיר ברצף בלי שהכדור יפול! האפליקציה תמדוד את אורך הרצף בשניות ותשמור את השיא האישי שלך.
          </p>

          {/* Large Best Score Card */}
          <div className="w-full bg-slate-900/90 backdrop-blur-md border border-white/15 rounded-3xl p-6 mb-6 shadow-2xl text-center relative overflow-hidden">
            <div className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-1">
              שיא אישי נוכחי
            </div>
            {bestSeconds > 0 ? (
              <div>
                <div className="text-5xl md:text-6xl font-black text-[#CCFF00] tracking-tight drop-shadow-[0_0_20px_rgba(204,255,0,0.5)]">
                  {formatTime(bestSeconds)}
                </div>
                <div className="text-xs text-gray-300 mt-1">({bestSeconds} שניות רצופות בקיר)</div>
              </div>
            ) : (
              <div className="text-lg font-bold text-gray-300 py-2">
                אין שיא עדיין — התחל עכשיו! 🚀
              </div>
            )}
          </div>

          {/* Last 5 Attempts History */}
          {history.length > 0 && (
            <div className="w-full bg-black/50 border border-white/10 rounded-2xl p-4 mb-6 text-right">
              <div className="text-xs font-bold text-gray-400 mb-2 flex justify-between items-center">
                <span>📊 5 ניסיונות אחרונים:</span>
                <span className="text-[10px] text-[#CCFF00]">נשמר אוטומטית</span>
              </div>
              <div className="space-y-2">
                {history.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-xs p-2 bg-slate-900/80 rounded-xl border border-gray-800">
                    <span className="text-gray-400">{item.date}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white">{formatTime(item.seconds)}</span>
                      {item.isNewBest && (
                        <span className="bg-[#CCFF00] text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full">
                          שיא! 🏆
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cameraError && (
            <div className="w-full bg-red-500/20 border border-red-500 text-red-200 p-3 rounded-xl text-xs mb-4">
              {cameraError}
            </div>
          )}

          {/* Big Start Button */}
          <button
            onClick={handleStartChallenge}
            className="w-full py-4 bg-[#CCFF00] text-slate-950 font-black text-xl rounded-full shadow-[0_0_35px_rgba(204,255,0,0.6)] hover:bg-lime-300 transition-all hover:scale-105 cursor-pointer flex items-center justify-center gap-2"
          >
            <span>▶️ התחל אתגר סיבולת</span>
          </button>
        </div>
      )}

      {/* STAGE 2 — COUNTDOWN */}
      {gameState === 'countdown' && (
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="text-center space-y-4">
            <div className="text-sm uppercase tracking-widest text-[#CCFF00] font-bold">
              התכוננו עם הרקטה מול הקיר!
            </div>
            <div className="text-9xl font-black text-white animate-bounce drop-shadow-[0_0_40px_rgba(204,255,0,0.8)]">
              {countdown}
            </div>
            <p className="text-lg text-white font-black bg-black/60 px-6 py-2 rounded-full border border-white/20 shadow-xl">
              התחל לחבוט! 🎾
            </p>
          </div>
        </div>
      )}

      {/* STAGE 3 — ACTIVE GAME HUD */}
      {gameState === 'playing' && (
        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 md:p-8">
          
          {/* Top HUD: Stopwatch Timer */}
          <div className="w-full max-w-md mx-auto pointer-events-auto">
            <div className={`p-6 rounded-3xl text-center backdrop-blur-md transition-all duration-300 border ${
              isNewRecordAchieved 
                ? 'bg-gradient-to-r from-lime-500/30 via-[#CCFF00]/40 to-lime-500/30 border-[#CCFF00] shadow-[0_0_50px_rgba(204,255,0,0.8)] animate-pulse'
                : (bestSeconds > 0 && elapsedSeconds >= bestSeconds - 5)
                ? 'bg-yellow-500/30 border-yellow-400 shadow-[0_0_30px_rgba(234,179,8,0.5)]'
                : 'bg-slate-950/80 border-white/20 shadow-2xl'
            }`}>
              <div className="text-xs uppercase tracking-widest text-gray-300 font-bold mb-1 flex items-center justify-center gap-2">
                <span>⏱️ זמן רצף נוכחי</span>
                {bestSeconds > 0 && (
                  <span className="text-[10px] bg-black/40 text-gray-300 px-2 py-0.5 rounded-full border border-white/10">
                    שיא לשבור: {formatTime(bestSeconds)}
                  </span>
                )}
              </div>

              {/* Large Animated Stopwatch */}
              <div className={`text-6xl md:text-7xl font-mono font-black tracking-wider transition-all ${
                isNewRecordAchieved ? 'text-[#CCFF00] scale-105' : 'text-white'
              }`}>
                {formatTime(elapsedSeconds)}
              </div>

              {/* Record Broken Banner */}
              {isNewRecordAchieved && (
                <div className="mt-2 text-sm font-black text-[#CCFF00] animate-bounce">
                  🏆 שיא חדש! כל שנייה נוספת היא הישג מטורף!
                </div>
              )}
            </div>
          </div>

          {/* Middle Motion Indicator */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-xs font-bold text-gray-300">
              <span className={`w-3 h-3 rounded-full ${motionIntensity > 15 ? 'bg-[#CCFF00] animate-ping' : 'bg-gray-500'}`} />
              <span>זיהוי רצף חבטות בקיר</span>
            </div>
          </div>

          {/* Bottom Stop Button & Back Button */}
          <div className="w-full max-w-sm mx-auto text-center pointer-events-auto flex flex-col sm:flex-row gap-3 items-center justify-center">
            <button
              onClick={handleStopChallenge}
              className="flex-1 py-3.5 bg-red-600 hover:bg-red-500 text-white font-black text-base rounded-full shadow-[0_0_30px_rgba(239,68,68,0.6)] transition-all hover:scale-105 cursor-pointer flex items-center justify-center gap-2 border border-red-300/40"
            >
              <span>🛑 הכדור נפל / עצור</span>
            </button>
            <button
              onClick={() => {
                stopCamera();
                onBackToGames();
              }}
              className="py-3 px-5 bg-slate-900/90 hover:bg-slate-800 text-gray-200 hover:text-white font-bold text-xs rounded-full border border-white/20 transition-all cursor-pointer flex items-center gap-1 shadow-lg"
            >
              <span>⬅️ יציאה למשחקים</span>
            </button>
          </div>
        </div>
      )}

      {/* STAGE 4 — END SUMMARY OVERLAY */}
      {gameState === 'ended' && (
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-fade-in" dir="rtl">
          <div className="max-w-md w-full bg-slate-900 border border-white/20 rounded-3xl p-6 md:p-8 text-center space-y-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            
            {elapsedSeconds > bestSeconds - elapsedSeconds && elapsedSeconds >= bestSeconds ? (
              <div>
                <div className="text-6xl mb-2 animate-bounce">🏆</div>
                <h2 className="text-3xl font-black text-[#CCFF00]">שיא אישי חדש!</h2>
                <p className="text-sm text-gray-300 mt-2">
                  הצלחת להחזיק רצף חבטות מטורף של <strong className="text-white text-lg">{formatTime(elapsedSeconds)}</strong>!
                </p>
              </div>
            ) : (
              <div>
                <div className="text-6xl mb-2">🎾</div>
                <h2 className="text-2xl font-black text-white">כל הכבוד! סיימת את הרצף</h2>
                <p className="text-sm text-gray-300 mt-2">
                  זמן הרצף שלך: <strong className="text-[#CCFF00] text-lg">{formatTime(elapsedSeconds)}</strong> ({elapsedSeconds} שניות)
                </p>
              </div>
            )}

            {/* Score comparison stats */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-black/40 border border-gray-800 rounded-2xl text-xs">
              <div>
                <span className="text-gray-400 block">זמן הניסיון:</span>
                <strong className="text-xl text-white font-black">{formatTime(elapsedSeconds)}</strong>
              </div>
              <div>
                <span className="text-gray-400 block">שיא אישי:</span>
                <strong className="text-xl text-[#CCFF00] font-black">{formatTime(bestSeconds)}</strong>
              </div>
            </div>

            {/* Points earned notification */}
            {Math.floor(elapsedSeconds / 5) > 0 && (
              <div className="p-3 bg-[#CCFF00]/20 border border-[#CCFF00] rounded-2xl text-[#CCFF00] font-black text-xs flex items-center justify-center gap-2">
                <span>🎾</span>
                <span>הרווחת +{Math.min(25, Math.floor(elapsedSeconds / 5))} נקודות למאגר האישי!</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleStartChallenge}
                className="w-full py-3.5 bg-[#CCFF00] text-slate-950 font-black rounded-full hover:bg-lime-300 transition-all shadow-[0_0_20px_rgba(204,255,0,0.4)]"
              >
                🔄 התחל ניסיון חדש
              </button>

              <button
                onClick={shareResult}
                className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-full border border-white/20 transition-all text-xs flex items-center justify-center gap-2"
              >
                <span>📲 שתף שיא ב-WhatsApp</span>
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

export default EnduranceChallenge;
