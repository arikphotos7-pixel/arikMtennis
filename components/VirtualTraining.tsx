
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";

interface Annotation {
  frameIndex: number;
  label: string;
  description: string;
  x: number; 
  y: number; 
  type: 'good' | 'improvement';
  biomechanicNote: string;
}

interface AnalysisResult {
  overallFeedback: string;
  proComparisonSummary: string;
  annotations: Annotation[];
  techniqueScore: number;
  kineticChainAnalysis: string;
  generalCorrections: string[];
}

interface VirtualTrainingProps {
  onBack?: () => void;
}

const VirtualTraining: React.FC<VirtualTrainingProps> = ({ onBack }) => {
  const [hasKey, setHasKey] = useState(false);
  const [shotType, setShotType] = useState<'Forehand' | 'Backhand' | 'Serve' | null>(null);
  const [mode, setMode] = useState<'shot-selection' | 'selection' | 'camera' | 'upload' | 'analyzing' | 'result'>('shot-selection');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [extractedFrames, setExtractedFrames] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [activeFrameIdx, setActiveFrameIdx] = useState<number>(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if ((window as any).aistudio) {
      const has = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(has);
    }
  };

  const handleSelectKey = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', aspectRatio: 1.777777778 }, 
        audio: false 
      });
      setStream(s);
      setMode('camera');
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (err) {
      alert("שגיאה בגישה למצלמה.");
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
    setStream(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVideoUrl(URL.createObjectURL(file));
      setMode('upload');
    }
  };

  const startRecording = () => {
    if (!stream) return;
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev === 1) {
          clearInterval(timer);
          initiateActualRecording();
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 1000);
  };

  const initiateActualRecording = () => {
    if (!stream) return;
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;
    chunksRef.current = [];
    recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
    recorder.onstop = () => {
      setVideoUrl(URL.createObjectURL(new Blob(chunksRef.current, { type: 'video/mp4' })));
      setMode('upload');
      stopCamera();
    };
    recorder.start();
    setIsRecording(true);
    setTimeout(() => { if (recorder.state !== 'inactive') recorder.stop(); setIsRecording(false); }, 5000); 
  };

  const analyzeVideo = async () => {
    setMode('analyzing');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const frames = await extractFrames(videoUrl!);
      setExtractedFrames(frames);
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          { text: `Analyze these 8 tennis frames for biomechanical efficiency of a ${shotType} shot vs ATP/WTA pros. 
          Focus specifically on identifying technical flaws and areas for improvement. 
          Return JSON with:
          - overallFeedback (General summary)
          - proComparisonSummary (Comparison to pros)
          - techniqueScore (0-100)
          - kineticChainAnalysis (Analysis of energy transfer)
          - generalCorrections (Array of 3-5 specific actionable tips to improve this shot)
          - annotations (Array of objects: frameIndex, label, description, x, y, type ['good' | 'improvement'], biomechanicNote).
          
          For 'improvement' type annotations, place the (x, y) coordinates exactly on the body part, racket, or ball position that needs correction.
          All text must be in Hebrew.` },
          ...frames.map(f => ({ inlineData: { mimeType: 'image/jpeg', data: f } }))
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallFeedback: { type: Type.STRING },
              proComparisonSummary: { type: Type.STRING },
              techniqueScore: { type: Type.NUMBER },
              kineticChainAnalysis: { type: Type.STRING },
              generalCorrections: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              annotations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    frameIndex: { type: Type.INTEGER },
                    label: { type: Type.STRING },
                    description: { type: Type.STRING },
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER },
                    type: { type: Type.STRING, description: "'good' or 'improvement'" },
                    biomechanicNote: { type: Type.STRING }
                  },
                  required: ["frameIndex", "label", "description", "x", "y", "type", "biomechanicNote"]
                }
              }
            },
            required: ["overallFeedback", "proComparisonSummary", "techniqueScore", "kineticChainAnalysis", "generalCorrections", "annotations"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}") as AnalysisResult;
      setAnalysis(result);
      setMode('result');
      setActiveFrameIdx(0);
    } catch (err: any) {
      console.error("Analysis error:", err);
      const isAuthError = err.message?.includes("403") || err.message?.includes("permission") || err.message?.includes("not found");
      if (isAuthError) {
        setHasKey(false);
      }
      alert("אירעה שגיאה בניתוח. וודאו שמפתח ה-API תקין ושיש לכם הרשאות למודל Gemini 3 Pro.");
      setMode('selection');
    }
  };

  const extractFrames = (url: string): Promise<string[]> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.src = url;
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.play();
      const frames: string[] = [];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      video.onloadedmetadata = () => {
        const duration = video.duration;
        const interval = duration / 8; 
        let currentTime = 0;
        const capture = () => {
          if (currentTime < duration && frames.length < 8) { video.currentTime = currentTime; } 
          else { video.pause(); resolve(frames); }
        };
        video.onseeked = () => {
          canvas.width = 1280; canvas.height = 720;
          ctx?.drawImage(video, 0, 0, 1280, 720);
          frames.push(canvas.toDataURL('image/jpeg', 0.6).split(',')[1]);
          currentTime += interval; capture();
        };
        capture();
      };
    });
  };

  if (!hasKey) {
    return (
      <section className="py-20 sm:py-28 bg-black min-h-screen flex flex-col items-center justify-center text-center px-4">
        <div className="bg-[#00A9FF]/10 border border-[#00A9FF]/30 p-8 rounded-3xl max-w-2xl backdrop-blur-md">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-6">
             ניתוח ביומכני AI
          </h2>
          <p className="text-lg text-gray-300 mb-8">
            כדי להשתמש בניתוח הוידאו המתקדם, יש לחבר מפתח API המאפשר גישה למודל <b>Gemini 3 Pro</b>.
          </p>
          <button
            onClick={handleSelectKey}
            className="px-10 py-5 text-xl font-bold text-black bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-full hover:scale-105 transition-transform shadow-[0_0_30px_rgba(0,169,255,0.4)]"
          >
            חברו מפתח API
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 sm:py-28 bg-black min-h-screen text-right" dir="rtl">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            {onBack && (
              <button 
                onClick={onBack}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>חזרה</span>
              </button>
            )}
            <h2 className="text-4xl md:text-6xl font-black text-white text-center flex-1">
              ניתוח <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9EFF00] to-[#00A9FF]">ביומכני {shotType ? `(${shotType === 'Forehand' ? 'פורהנד' : shotType === 'Backhand' ? 'בקהנד' : 'סרב'})` : ''}</span>
            </h2>
            <div className="w-20"></div> {/* Spacer for symmetry */}
          </div>

          {mode === 'shot-selection' && (
            <div className="max-w-4xl mx-auto mt-12">
              <h3 className="text-2xl font-bold text-white mb-8 text-center">בחר את סוג החבטה לניתוח:</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { id: 'Forehand', label: 'פורהנד (Forehand)', icon: '🎾' },
                  { id: 'Backhand', label: 'בקהנד (Backhand)', icon: '🎾' },
                  { id: 'Serve', label: 'סרב (Serve)', icon: '🎾' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setShotType(item.id as any);
                      setMode('selection');
                    }}
                    className="bg-gray-900/40 border border-gray-800 p-10 rounded-[2rem] flex flex-col items-center hover:border-[#9EFF00]/50 transition-all hover:scale-105"
                  >
                    <span className="text-5xl mb-4">{item.icon}</span>
                    <span className="text-xl font-bold text-white">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'selection' && (
            <div className="max-w-4xl mx-auto mt-12">
              <button 
                onClick={() => setMode('shot-selection')}
                className="mb-6 text-gray-400 hover:text-white flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>שינוי סוג חבטה</span>
              </button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <button onClick={startCamera} className="bg-gray-900/40 border border-gray-800 p-8 rounded-[2rem] flex flex-col items-center hover:border-[#9EFF00]/50 aspect-video justify-center">
                  <div className="w-20 h-20 bg-[#9EFF00] rounded-full flex items-center justify-center text-black mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white">מצב חצובה</h3>
                </button>
                <div className="relative group aspect-video">
                  <input type="file" accept="video/*" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className="bg-gray-900/40 border border-gray-800 p-8 rounded-[2rem] flex flex-col items-center group-hover:border-[#00A9FF]/50 h-full justify-center">
                    <div className="w-20 h-20 bg-[#00A9FF] rounded-full flex items-center justify-center text-black mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white">העלאת Slow-Mo</h3>
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'camera' && (
            <div className="relative aspect-video bg-gray-900 rounded-[2.5rem] overflow-hidden border-2 border-gray-800 mt-8 shadow-2xl mx-auto max-w-5xl">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              {countdown !== null && <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-md z-20"><span className="text-[12rem] font-black text-[#9EFF00] animate-ping">{countdown}</span></div>}
              {isRecording && <div className="absolute top-8 left-8 flex items-center gap-3 bg-red-600 px-6 py-3 rounded-full animate-pulse z-20"><div className="w-4 h-4 bg-white rounded-full"></div><span className="text-white font-black text-lg">REC</span></div>}
              <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-6 z-20 px-4">
                {!isRecording && countdown === null && <button onClick={startRecording} className="px-12 py-4 bg-[#9EFF00] text-black font-black rounded-full shadow-2xl hover:scale-105 transition-transform text-lg">הקלט חבטה</button>}
                <button onClick={() => { stopCamera(); setMode('selection'); }} className="px-12 py-4 bg-white/10 backdrop-blur-xl text-white rounded-full text-lg border border-white/20">ביטול</button>
              </div>
            </div>
          )}

          {mode === 'upload' && videoUrl && (
            <div className="space-y-8 animate-fade-in mt-8 max-w-5xl mx-auto">
              <div className="aspect-video bg-gray-900 rounded-[2.5rem] overflow-hidden border-2 border-[#9EFF00]/30 shadow-2xl relative">
                <video src={videoUrl} controls className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <button onClick={analyzeVideo} className="px-16 py-5 bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] text-black font-black rounded-full shadow-[0_0_40px_rgba(158,255,0,0.5)] hover:scale-105 transition-transform text-xl">התחל ניתוח ביומכני</button>
                <button onClick={() => { setVideoUrl(null); setMode('selection'); }} className="px-16 py-5 border-2 border-gray-700 text-gray-400 font-bold rounded-full hover:bg-white/5">החלף סרטון</button>
              </div>
            </div>
          )}

          {mode === 'analyzing' && <div className="flex flex-col items-center justify-center py-40 space-y-12"><div className="relative w-40 h-40"><div className="absolute inset-0 border-[6px] border-gray-800 rounded-full"></div><div className="absolute inset-0 border-[6px] border-t-[#9EFF00] border-r-[#00A9FF] rounded-full animate-spin"></div></div><h3 className="text-4xl font-black text-white mb-4 text-center">מנתח חבטה ברמת פרו...</h3></div>}

          {mode === 'result' && analysis && (
            <div className="animate-fade-in mt-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-gray-900/50 border border-gray-800 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group">
                  <h3 className="text-2xl font-black text-white mb-4">סיכום ביומכני</h3>
                  <p className="text-gray-300 leading-relaxed text-lg">{analysis.overallFeedback}</p>
                </div>
                <div className="bg-gray-900/50 border border-gray-800 rounded-[2rem] p-8 shadow-2xl flex flex-col items-center justify-center text-center">
                   <h3 className="text-xl font-bold text-gray-400 mb-6">ציון טכני (Pro Score)</h3>
                   <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#9EFF00] to-[#00A9FF]">{analysis.techniqueScore}%</span>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-6">
                  <div className="relative aspect-video bg-gray-900 rounded-[2rem] overflow-hidden border-2 border-[#9EFF00]/30">
                    <img src={`data:image/jpeg;base64,${extractedFrames[activeFrameIdx]}`} className="w-full h-full object-cover" />
                    {analysis.annotations.filter(a => a.frameIndex === activeFrameIdx).map((ann, i) => (
                      <div key={i} className="absolute group/ann" style={{ left: `${ann.x}%`, top: `${ann.y}%` }}>
                        <div className={`w-10 h-10 -ml-5 -mt-5 rounded-full flex items-center justify-center text-black font-black shadow-lg transition-transform hover:scale-125 cursor-help ${
                          ann.type === 'improvement' 
                            ? 'bg-[#9EFF00] shadow-[0_0_20px_rgba(158,255,0,1)] animate-pulse' 
                            : 'bg-[#00A9FF] shadow-[0_0_20px_rgba(0,169,255,1)]'
                        }`}>
                          {ann.type === 'improvement' ? '!' : '✓'}
                        </div>
                        <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-64 p-4 bg-black/95 text-white text-sm rounded-2xl opacity-0 group-hover:opacity-100 border border-white/20 z-50 transition-opacity pointer-events-none shadow-2xl">
                          <div className={`font-bold mb-1 ${ann.type === 'improvement' ? 'text-[#9EFF00]' : 'text-[#00A9FF]'}`}>
                            {ann.label}
                          </div>
                          {ann.description}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                    {extractedFrames.map((frame, idx) => (
                        <button key={idx} onClick={() => setActiveFrameIdx(idx)} className={`relative flex-shrink-0 w-40 sm:w-52 aspect-video rounded-2xl overflow-hidden border-2 transition-all ${activeFrameIdx === idx ? 'border-[#9EFF00] scale-105' : 'border-gray-800 opacity-40 hover:opacity-100'}`}><img src={`data:image/jpeg;base64,${frame}`} className="w-full h-full object-cover" /></button>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-gray-900/40 border border-gray-800 rounded-[2rem] p-6">
                      <h4 className="text-xl font-black text-white border-b border-gray-800 pb-4 mb-4">תיקונים כלליים</h4>
                      <ul className="space-y-3">
                        {analysis.generalCorrections.map((corr, i) => (
                          <li key={i} className="flex items-start gap-3 text-gray-300 text-sm">
                            <span className="text-[#9EFF00] mt-1">•</span>
                            {corr}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="bg-gray-900/40 border border-gray-800 rounded-[2rem] p-6 h-fit max-h-[400px] overflow-y-auto space-y-6">
                        <h4 className="text-xl font-black text-white border-b border-gray-800 pb-4">דגשים בפריים זה</h4>
                        {analysis.annotations.filter(a => a.frameIndex === activeFrameIdx).map((ann, i) => (
                          <div key={i} className={`p-5 rounded-2xl border ${ann.type === 'improvement' ? 'bg-[#9EFF00]/5 border-[#9EFF00]/20' : 'bg-[#00A9FF]/5 border-[#00A9FF]/20'}`}>
                            <h5 className={`font-bold mb-2 ${ann.type === 'improvement' ? 'text-[#9EFF00]' : 'text-[#00A9FF]'}`}>
                              {ann.label} {ann.type === 'improvement' ? '(לשיפור)' : '(ביצוע טוב)'}
                            </h5>
                            <p className="text-gray-400 text-sm">{ann.description}</p>
                          </div>
                        ))}
                    </div>
                </div>
              </div>
              <div className="flex justify-center pt-12 pb-12"><button onClick={() => { setMode('selection'); setAnalysis(null); }} className="px-16 py-5 bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] text-black font-black rounded-full hover:scale-105 transition-transform text-xl">ניתוח חבטה נוספת</button></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default VirtualTraining;
