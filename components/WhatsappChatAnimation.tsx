
import React from 'react';
import Logo from './Logo';

const profilePicUrl = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9InByb2ZpbGVHcmFkIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojOUVGRjAwOyIgLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMwMEE5RkY7IiAvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjUwIiBmaWxsPSIjMjAyYzMzIiAvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkhlZWJvLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjUwIiBmb250LXdlaWdodD0iODAwIiBmaWxsPSJ1cmwoI3Byb2ZpbGVHcmFkKSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9ImNlbnRyYWwiPkFNPC90ZXh0Pjwvc3ZnPg==`;

const logoSvgForBg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="50" font-family="Heebo, sans-serif" font-size="60" font-weight="800" fill="rgba(255, 255, 255, 0.05)" text-anchor="middle" dominant-baseline="central">AM</text></svg>`;
const backgroundUrl = `url("data:image/svg+xml,${encodeURIComponent(logoSvgForBg)}")`;

const WhatsappChatAnimation: React.FC = () => {
  return (
    <div className="relative flex justify-center" style={{ perspective: '1000px' }}>
      <style>{`
        @keyframes float-3d {
          0% { transform: translateY(0) rotateX(5deg) rotateY(-5deg); }
          50% { transform: translateY(-15px) rotateX(-2deg) rotateY(5deg); }
          100% { transform: translateY(0) rotateX(5deg) rotateY(-5deg); }
        }
        .phone-container {
          animation: float-3d 8s ease-in-out infinite;
          transform-style: preserve-3d;
          box-shadow: 20px 20px 50px rgba(0,0,0,0.5), -5px -5px 20px rgba(255,255,255,0.05) inset;
        }
        @keyframes slide-in-bottom {
          0% {
            transform: translateY(20px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .chat-bubble {
          animation: slide-in-bottom 0.5s cubic-bezier(0.250, 0.460, 0.450, 0.940) both;
        }
        /* Hide scrollbar for Chrome, Safari and Opera */
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        /* Hide scrollbar for IE, Edge and Firefox */
        .no-scrollbar {
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none;  /* Firefox */
        }
      `}</style>

      {/* Phone Bezel */}
      <div className="phone-container w-[300px] h-[600px] bg-[#121212] rounded-[45px] p-3 relative border-[6px] border-[#2a2a2a]">
        
        {/* Power/Volume Buttons */}
        <div className="absolute -right-[8px] top-32 w-[8px] h-16 bg-[#2a2a2a] rounded-r-md"></div>
        <div className="absolute -left-[8px] top-24 w-[8px] h-24 bg-[#2a2a2a] rounded-l-md"></div>

        {/* Screen */}
        <div className="w-full h-full bg-[#0b141a] rounded-[35px] overflow-hidden relative flex flex-col">
            
            {/* Notch/Dynamic Island */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-28 h-7 bg-black rounded-b-2xl z-50 flex justify-center items-center">
                <div className="w-12 h-1.5 bg-[#1a1a1a] rounded-full"></div>
            </div>

            {/* Status Bar Area */}
            <div className="h-8 w-full bg-[#1f2c34] z-10"></div>

            {/* Chat Header */}
            <div className="relative z-20 bg-[#1f2c34] px-3 py-2 flex items-center gap-3 shadow-md" style={{ direction: 'ltr' }}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#00A9FF] cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                <div className="relative">
                    <div className="w-9 h-9 rounded-full border border-gray-600 bg-black flex items-center justify-center overflow-hidden">
                        <Logo className="w-8 h-8 object-contain" />
                    </div>
                </div>
                <div className="flex-grow text-right cursor-pointer">
                    <p className="font-bold text-gray-100 text-sm leading-tight">אריק מנדלבאום</p>
                    <p className="text-[10px] text-[#9EFF00]">מחובר</p>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#00A9FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#00A9FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            </div>

            {/* Chat Background & Body */}
            <div className="flex-1 relative overflow-hidden flex flex-col bg-[#0b141a]">
                <div className="absolute inset-0 opacity-100 pointer-events-none" style={{ backgroundImage: backgroundUrl, backgroundRepeat: 'repeat', backgroundSize: '150px' }}></div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-3 z-10 no-scrollbar" dir="rtl">
                     {/* Date Divider */}
                     <div className="flex justify-center my-2">
                        <span className="bg-[#1f2c34] text-[#8696a0] text-[10px] px-2 py-1 rounded-lg shadow-sm">היום</span>
                     </div>

                    {/* Message 1 - Client */}
                    <div className="flex justify-end">
                        <div className="chat-bubble bg-[#005c4b] text-gray-100 p-2 px-3 rounded-lg rounded-tl-none max-w-[85%] shadow-sm relative" style={{ animationDelay: '0.5s' }}>
                            <p className="text-sm leading-snug">היי אריק, מה כולל הליווי בווצאפ?</p>
                            <span className="text-[9px] text-gray-300 block text-left mt-1 flex justify-end items-center gap-0.5">
                                10:30 <span className="text-[#53bdeb]">✓✓</span>
                            </span>
                        </div>
                    </div>

                    {/* Message 2 - Coach */}
                     <div className="flex justify-start">
                        <div className="chat-bubble bg-[#202c33] text-gray-100 p-2 px-3 rounded-lg rounded-tr-none max-w-[85%] shadow-sm relative" style={{ animationDelay: '1.5s' }}>
                            <p className="text-sm leading-snug">זמינות 24/7 להתייעצות מקצועית, ולא רק כשצריך עזרה טכנית.</p>
                            <span className="text-[9px] text-gray-400 block text-left mt-1">10:31</span>
                        </div>
                    </div>

                     {/* Message 3 - Coach */}
                    <div className="flex justify-start">
                        <div className="chat-bubble bg-[#202c33] text-gray-100 p-2 px-3 rounded-lg rounded-tr-none max-w-[85%] shadow-sm relative" style={{ animationDelay: '3.0s' }}>
                            <p className="text-sm leading-snug">אני כאן כדי לתמוך בך בכל שלב, לוודא שתמצה את הפוטנציאל שלך ותקבל תשובות לכל שאלה.</p>
                             <span className="text-[9px] text-gray-400 block text-left mt-1">10:31</span>
                        </div>
                    </div>

                     {/* Typing Indicator */}
                     <div className="flex justify-start opacity-0" style={{ animation: 'slide-in-bottom 0.5s 4.5s both' }}>
                         <div className="bg-[#202c33] p-2 rounded-lg rounded-tr-none flex items-center gap-1 h-8 w-12 justify-center">
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chat Input */}
            <div className="relative z-20 bg-[#1f2c34] p-2 pb-4 flex items-end gap-2" style={{ direction: 'ltr' }}>
                <div className="w-8 h-8 text-gray-400 flex items-center justify-center mb-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </div>
                <div className="flex-grow bg-[#2a3942] rounded-2xl min-h-[36px] flex items-center px-3 py-1.5">
                    <p className="text-gray-400 text-sm">הודעה</p>
                </div>
                <div className="w-8 h-8 text-gray-400 flex items-center justify-center mb-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                 <div className="w-10 h-10 bg-[#00A9FF] rounded-full flex items-center justify-center text-black shadow-md mb-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                </div>
            </div>
            
            {/* Home Bar */}
            <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gray-500 rounded-full z-50"></div>

        </div>
      </div>
    </div>
  );
};

export default WhatsappChatAnimation;
