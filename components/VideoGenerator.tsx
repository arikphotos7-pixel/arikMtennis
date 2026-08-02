
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

const VideoGenerator: React.FC = () => {
  const [hasKey, setHasKey] = useState(false);
  const [shotType, setShotType] = useState('Forehand');
  const [intensity, setIntensity] = useState('High');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('');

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
      // Assume success and proceed per guidelines
      setHasKey(true);
    }
  };

  const generateVideo = async () => {
    setIsGenerating(true);
    setVideoUrl(null);
    setLoadingMessage('מכין את הציוד לצילום...');

    try {
      // Create a fresh instance to ensure the latest API key is used
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `Cinematic professional tennis shot of a player executing a perfect ${shotType} hit, slow motion, ${intensity} intensity match atmosphere, 4k sports cinematography, dramatic lighting, detailed muscle movement, particle effects from the ball impact.`;

      setLoadingMessage('ה-AI מנתח את התנועה שלך...');

      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      setLoadingMessage('מייצר את סרטון ההתקדמות... (זה עשוי לקחת דקה)');

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      if (operation.response?.generatedVideos?.[0]?.video?.uri) {
        const downloadLink = operation.response.generatedVideos[0].video.uri;
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) throw new Error("Failed to fetch video content");
        const blob = await videoResponse.blob();
        const localUrl = URL.createObjectURL(blob);
        setVideoUrl(localUrl);
      } else {
        throw new Error("No video URI in response");
      }

    } catch (error: any) {
      console.error("Video generation error details:", error);
      
      const errorMsg = error.message || "";
      const isAuthError = errorMsg.includes("403") || 
                         errorMsg.includes("permission") || 
                         errorMsg.includes("not found") ||
                         errorMsg.includes("PERMISSION_DENIED");

      if (isAuthError) {
         setHasKey(false);
         alert("שגיאת הרשאה: מודל הוידאו Veo דורש פרויקט GCP עם הגדרת תשלום (Paid Project). וודאו שבחרתם מפתח תקין מפרויקט מתאים.");
      } else {
         alert("אירעה שגיאה בתקשורת עם השרת. וודא שחיבור האינטרנט תקין ושבחרת מפתח API מתאים.");
      }
    } finally {
      setIsGenerating(false);
      setLoadingMessage('');
    }
  };

  if (!hasKey) {
    return (
      <section className="py-20 sm:py-28 bg-black min-h-screen flex flex-col items-center justify-center text-center px-4">
        <div className="bg-[#9EFF00]/10 border border-[#9EFF00]/30 p-8 rounded-3xl max-w-2xl backdrop-blur-md">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-6">
             סימולציית וידאו AI
          </h2>
          <p className="text-lg text-gray-300 mb-8">
            כדי ליצור סרטוני הדמיה באמצעות מודל <b>Veo</b>, עליך להשתמש במפתח API מפרויקט עם חיוב מופעל (Paid Billing).
          </p>
          <button
            onClick={handleSelectKey}
            className="px-10 py-5 text-xl font-bold text-black bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-full hover:scale-105 transition-transform shadow-[0_0_30px_rgba(158,255,0,0.4)] mb-6"
          >
            חברו מפתח API (נדרש Veo)
          </button>
          <div className="space-y-2">
            <p className="text-sm text-gray-500">
               <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-white">מידע על חיוב ותמחור ב-Google AI Studio</a>
            </p>
            <p className="text-xs text-gray-600">שגיאת 403 מעידה בדרך כלל על היעדר הגדרת תשלום בפרויקט.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 sm:py-28 bg-black min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            המחשת התקדמות בוידאו
          </h2>
          <p className="max-w-3xl mx-auto text-lg text-gray-400">
            סיימת אימון? תן לבינה המלאכותית ליצור עבורך סרטון היילייט קולנועי שממחיש את הטכניקה המושלמת שעבדנו עליה.
          </p>
        </div>

        <div className="max-w-3xl mx-auto bg-gray-900/50 border border-gray-800 rounded-2xl p-6 md:p-10 shadow-2xl">
          
          {!videoUrl && !isGenerating && (
            <div className="space-y-8">
              <div>
                <label className="block text-lg font-medium text-white mb-4">על איזו חבטה עבדנו היום?</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['Forehand', 'Backhand', 'Serve', 'Volley'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setShotType(type)}
                      className={`py-3 px-4 rounded-xl border transition-all duration-300 font-bold ${
                        shotType === type 
                          ? 'bg-[#9EFF00] text-black border-[#9EFF00]' 
                          : 'bg-black text-gray-300 border-gray-700 hover:border-gray-500'
                      }`}
                    >
                      {type === 'Forehand' ? 'כף יד' : type === 'Backhand' ? 'גב יד' : type === 'Serve' ? 'הגשה' : 'וולי'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-lg font-medium text-white mb-4">אינטנסיביות האימון</label>
                <div className="flex gap-4">
                   {['Low', 'Medium', 'High'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setIntensity(level)}
                         className={`flex-1 py-3 px-4 rounded-xl border transition-all duration-300 font-bold ${
                        intensity === level 
                          ? 'bg-[#00A9FF] text-black border-[#00A9FF]' 
                          : 'bg-black text-gray-300 border-gray-700 hover:border-gray-500'
                      }`}
                      >
                         {level === 'Low' ? 'רגוע' : level === 'Medium' ? 'בינוני' : 'גבוה'}
                      </button>
                   ))}
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={generateVideo}
                  className="w-full py-4 text-xl font-bold text-black bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-full hover:opacity-90 transition-all transform hover:scale-[1.02] shadow-[0_0_20px_rgba(0,169,255,0.4)]"
                >
                  צור סרטון היילייט (Veo AI)
                </button>
              </div>
            </div>
          )}

          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-12 space-y-6">
              <div className="relative w-24 h-24">
                 <div className="absolute inset-0 rounded-full border-4 border-gray-800"></div>
                 <div className="absolute inset-0 rounded-full border-4 border-t-[#9EFF00] border-r-[#00A9FF] border-b-transparent border-l-transparent animate-spin"></div>
              </div>
              <p className="text-xl text-white font-medium animate-pulse">{loadingMessage}</p>
              <p className="text-sm text-gray-500">תהליך זה לוקח כדקה-שתיים, ה-AI עובד קשה...</p>
            </div>
          )}

          {videoUrl && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-2xl font-bold text-white text-center">הסרטון שלך מוכן!</h3>
              <div className="relative rounded-xl overflow-hidden border-2 border-[#9EFF00] shadow-[0_0_30px_rgba(158,255,0,0.2)]">
                <video 
                  src={videoUrl} 
                  controls 
                  autoPlay 
                  className="w-full aspect-video object-cover"
                />
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setVideoUrl(null)}
                  className="flex-1 py-3 text-white border border-gray-600 rounded-full hover:bg-gray-800 transition-colors"
                >
                  צור סרטון חדש
                </button>
                <a
                  href={videoUrl}
                  download="tennis-highlight.mp4"
                  className="flex-1 py-3 text-center font-bold text-black bg-[#9EFF00] rounded-full hover:opacity-90 transition-colors"
                >
                  הורד סרטון
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default VideoGenerator;
