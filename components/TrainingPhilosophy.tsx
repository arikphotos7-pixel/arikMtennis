import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Activity, 
  Target, 
  Video, 
  Share2, 
  Sparkles, 
  Award, 
  Layers, 
  X 
} from 'lucide-react';

interface PhilosophyItem {
  id: string;
  title: string;
  shortName: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const philosophyFeatures: PhilosophyItem[] = [
  {
    id: 'personal',
    title: 'יחס אישי',
    shortName: 'יחס אישי',
    description: 'כל שחקן הוא עולם ומלואו. אני בונה תוכנית אימונים מותאמת אישית המתחשבת בסגנון המשחק, ברמת הכושר, ביכולות הפיזיות ובשאיפות שלך, ומלווה אותך באופן הדוק וממוקד בכל שלב ושלב על המגרש.',
    icon: User,
  },
  {
    id: 'coordination',
    title: 'שיפור קואורדינציה',
    shortName: 'קואורדינציה',
    description: 'הבסיס לחבטה מושלמת מתחיל בתנועה נכונה ובתזמון מדויק. דרך תרגילים ממוקדים נשפר את זריזות הרגליים, שיווי המשקל והתיאום בין העין ליד כדי לייצר עוצמה ודיוק מרביים ללא מאמץ מיותר.',
    icon: Activity,
  },
  {
    id: 'strengths',
    title: 'חוזקות וחולשות',
    shortName: 'חוזקות וחולשות',
    description: 'אסטרטגיה מנצחת מבוססת על מודעות עצמית. ננתח יחד את סגנון המשחק שלך, נטפח ונשפר את הנשק העיקרי שלך, ובמקביל נחזק ונסגור פערים בחולשות כדי שלא ישמשו מטרה קלה ליריבים.',
    icon: Target,
  },
  {
    id: 'video',
    title: 'צילום וניתוח וידאו',
    shortName: 'ניתוח וידאו',
    description: 'העין לא תמיד תופסת את מה שהמצלמה רואה. שימוש קבוע בצילומי וידאו בהילוך איטי מאפשר לנו לפרק לגורמים את הביומכניקה של החבטה, להבין בדיוק אילו תיקונים נדרשים ולשפר את הטכניקה במהירות.',
    icon: Video,
  },
  {
    id: 'social',
    title: 'סרטון לרשתות החברתיות',
    shortName: 'סרטון לרשתות',
    description: 'להראות לעולם את ההתקדמות שלך! בסיום האימון נפיק עבורך סרטון וידאו קצר, אנרגטי וערוך בצורה מקצועית עם נקודות יפות וביצועים מרשימים, שתוכל לשתף בגאווה ברשתות החברתיות או לשמור למזכרת.',
    icon: Share2,
  },
  {
    id: 'fun',
    title: 'אימונים דינמיים ומהנים',
    shortName: 'אימון דינמי',
    description: 'למידה אפקטיבית קורית כשאנחנו נהנים. האימונים משלבים אתגרים חיוביים, תרגילים מגוונים ואווירה תחרותית ובריאה שמשאירה אותך עם טעם של עוד וממלאת אותך באנרגיה ומוטיבציה בכל שבוע.',
    icon: Sparkles,
  },
  {
    id: 'professionalism',
    title: 'מקצוענות ברמה הגבוהה ביותר',
    shortName: 'מקצוענות שיא',
    description: 'בלי פשרות ובלי קיצורי דרך. הדרכה יסודית המשלבת ידע מעשי רב שנים, היכרות מעמיקה עם שיטות האימון החדשניות ביותר בעולם, והקפדה על כל פרט קטן – החל מאחיזת המחבט ועד לפן המנטלי.',
    icon: Award,
  },
  {
    id: 'varied',
    title: 'אימונים מגוונים',
    shortName: 'אימונים מגוונים',
    description: 'הדרך לשחקן שלם עוברת דרך גיוון. נשלב בין אימוני טכניקה מדויקים, סימולציות של מצבי משחק אמיתיים, אימוני כושר ספציפיים לטניס ותרגילים טקטיים שיכינו אותך לכל יריב ובכל סוג מגרש.',
    icon: Layers,
  },
];

const TrainingPhilosophy: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<PhilosophyItem | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  // Parallax Mouse Move Handler for 3D holographic tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1; // Range -1 to 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1; // Range -1 to 1
    setMousePos({ x, y });
  };

  return (
    <section 
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => {
        setIsHovering(false);
        setMousePos({ x: 0, y: 0 });
      }}
      id="training-philosophy" 
      className="py-24 sm:py-32 text-right relative overflow-hidden transition-colors duration-500" 
      style={{
        background: 'radial-gradient(circle at 50% 50%, #0c0c0c 0%, #000000 100%)',
      }}
      dir="rtl"
    >
      {/* Decorative premium court lighting elements */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#9EFF00]/3 rounded-full blur-[140px] pointer-events-none z-0"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Sleek Premium Header */}
        <motion.div 
          id="philosophy-header"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-6 sm:mb-8 relative z-20"
        >
          <span className="text-xs sm:text-sm font-black text-[#9EFF00] bg-[#9EFF00]/10 px-4.5 py-2 rounded-full border border-[#9EFF00]/20 uppercase tracking-widest inline-block mb-3 shadow-[0_0_15px_rgba(158,255,0,0.1)]">
            החזון והדרך שלי
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
            פילוסופיית האימון שלי
          </h2>
          <p className="max-w-2xl mx-auto mt-3 text-xs sm:text-sm md:text-base text-zinc-300 leading-relaxed">
            שילוב מנצח של טכניקה מלוטשת, טקטיקה חכמה וכושר פיזי על המגרש.
            <span className="text-[#9EFF00] font-black block mt-2 text-sm sm:text-base tracking-wide drop-shadow-[0_2px_8px_rgba(158,255,0,0.35)]">
              לחץ על חלקי המחבט היוקרתי כדי לגלות את העקרונות המובילים:
            </span>
          </p>
        </motion.div>

        {/* 3D Tennis Racket Exhibition Area */}
        <div className="flex flex-col items-center justify-start relative select-none pt-2 pb-12 max-w-[760px] mx-auto min-h-[580px] sm:min-h-[700px] w-full">
          
          {/* Authentic High-Fidelity Tennis Court Net Backdrop */}
          <div 
            id="tennis-net-backdrop"
            className="absolute inset-0 z-0 pointer-events-none mix-blend-screen opacity-15"
            style={{
              backgroundImage: `
                linear-gradient(45deg, #9EFF00 1.5px, transparent 1.5px),
                linear-gradient(-45deg, #9EFF00 1.5px, transparent 1.5px)
              `,
              backgroundSize: '40px 40px',
              backgroundPosition: 'center',
              maskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 90%)',
              WebkitMaskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 90%)',
            }}
          />

          {/* Studio floor shadow that dynamically responds to float + hover tilt */}
          <motion.div 
            id="racket-floor-shadow"
            animate={{ 
              scale: isHovering ? [1.02, 0.95, 1.02] : [1, 0.92, 1], 
              opacity: isHovering ? [0.4, 0.28, 0.4] : [0.45, 0.32, 0.45],
              x: isHovering ? mousePos.x * -18 : 0,
              y: isHovering ? mousePos.y * -8 : 0
            }}
            transition={{ 
              duration: 4.5, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="absolute bottom-[-20px] w-64 xs:w-72 sm:w-80 h-9 bg-black rounded-full blur-2xl pointer-events-none z-0"
            style={{
              boxShadow: '0 30px 50px rgba(0, 0, 0, 0.98)'
            }}
          />

          {/* Luxury reflection under the racket (Showroom mirror effect) */}
          <motion.div 
            id="racket-reflection-floor"
            animate={{ 
              opacity: isHovering ? [0.08, 0.05, 0.08] : [0.1, 0.06, 0.1],
              x: isHovering ? mousePos.x * 12 : 0,
              y: isHovering ? mousePos.y * 5 : 0
            }}
            transition={{ 
              duration: 4.5, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="absolute bottom-[-130px] w-56 xs:w-64 sm:w-72 aspect-[1/1.22] rounded-[50%/41%] pointer-events-none z-0 blur-[5px] hidden sm:block"
            style={{
              background: 'linear-gradient(to bottom, rgba(158, 255, 0, 0.1), transparent 75%)',
              transform: 'scaleY(-0.35) skewX(6deg)',
            }}
          />

          {/* 3D Tennis Racket Wrapper - Responsive 3D float + Interactive tilt matching the high-fidelity image */}
          <motion.div 
            id="3d-racket-wrapper"
            animate={{ 
              y: [0, -8, 0],
              rotateX: isHovering ? mousePos.y * 10 : 0,
              rotateY: isHovering ? mousePos.x * -10 : 0,
              rotateZ: isHovering ? mousePos.x * 2 : 0,
              scale: isHovering ? 1.04 : 1
            }}
            transition={{ 
              y: {
                duration: 4.5, 
                repeat: Infinity, 
                ease: "easeInOut" 
              },
              rotateX: { type: "spring", stiffness: 120, damping: 25 },
              rotateY: { type: "spring", stiffness: 120, damping: 25 },
              rotateZ: { type: "spring", stiffness: 120, damping: 25 },
              scale: { type: "spring", stiffness: 150, damping: 25 }
            }}
            style={{
              transformStyle: 'preserve-3d',
              perspective: '1200px'
            }}
            className="relative flex flex-col items-center z-10 w-full max-w-[600px] sm:max-w-[680px] mx-auto"
          >
            
            {/* The Real High-Fidelity 3D Neon Minimalist Racket Image */}
            <img
              id="premium-racket-img"
              src="https://res.cloudinary.com/dgajzjnvr/image/upload/v1784751544/ChatGPT_Image_Jul_22_2026_at_10_58_38_PM_cwdgy2.png"
              alt="מטמון הטניס היוקרתי של אריק"
              className="w-full h-auto filter drop-shadow-[0_25px_60px_rgba(0,0,0,0.95)]"
              referrerPolicy="no-referrer"
            />

            {/* INTERACTIVE 8 CELLS OVERLAY */}
            <div
              id="interactive-string-grid-container"
              className="absolute z-30 overflow-hidden rounded-[50%/44%] border-2 border-[#9EFF00]/30 shadow-[inset_0_0_25px_rgba(0,0,0,0.85)]"
              style={{
                top: '11.2%',
                height: '41.5%',
                left: '15.2%',
                width: '52.6%',
                transform: 'rotate(-23.5deg)',
              }}
            >
              {/* Symmetrical, borderless floating interaction grid overlaying the racket face */}
              <div 
                id="interactive-grid"
                className="grid grid-cols-2 grid-rows-4 w-full h-full gap-[1.5px] bg-[#9EFF00]/25"
              >
                {philosophyFeatures.map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <motion.div
                      key={item.id}
                      id={`cell-${item.id}`}
                      whileHover={{ 
                        backgroundColor: 'rgba(158, 255, 0, 0.15)',
                      }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedItem(item)}
                      className="cursor-pointer bg-black/40 hover:bg-[#9EFF00]/10 backdrop-blur-[0.5px] flex flex-col items-center justify-center text-center p-2 transition-all duration-300 group text-zinc-300 hover:text-[#9EFF00] relative select-none"
                    >
                      {/* Discrete sequential number indicator */}
                      <span className="absolute top-1.5 right-2.5 text-[8px] sm:text-[10px] font-black text-[#9EFF00]/40 group-hover:text-[#9EFF00] transition-colors select-none">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      {/* Cell Icon Container (white by default, glowing neon on hover) */}
                      <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-black/50 group-hover:bg-[#9EFF00]/20 border border-[#9EFF00]/10 group-hover:border-[#9EFF00]/40 flex items-center justify-center text-zinc-400 group-hover:text-[#9EFF00] transition-all duration-300 mb-1 shadow-sm group-hover:shadow-[0_0_12px_rgba(158,255,0,0.25)] z-10">
                        <IconComponent className="w-3.8 h-3.8 sm:w-5 sm:h-5 stroke-[2] group-hover:stroke-[2.5]" />
                      </div>

                      {/* Cell Short Title */}
                      <span className="text-[9.5px] xs:text-[10.5px] sm:text-[13px] font-black tracking-wide leading-tight px-1 select-none text-zinc-200 group-hover:text-white transition-colors duration-300 z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                        {item.shortName}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

          </motion.div>

        </div>

      </div>

      {/* Philosophy Detailed Modal Overlay - Solid #111111 Background / border: 1.5px solid #9EFF00 */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            
            {/* High-end cinematic dark blur backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.88 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
              id="philosophy-modal"
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-[#111111] border border-[#9EFF00] rounded-3xl p-6 sm:p-8 max-w-md w-full relative z-10 shadow-[0_25px_60px_rgba(0,0,0,0.95)] overflow-hidden"
            >
              {/* Decorative side accent lines in green */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#9EFF00] opacity-80"></div>

              {/* Close Button - White X with green hover transition */}
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/5 hover:bg-[#9EFF00]/10 text-white hover:text-[#9EFF00] flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                title="סגור"
              >
                <X className="w-5 h-5 stroke-[2]" />
              </button>

              {/* Glowing Green Icon Header */}
              <div className="mt-4 flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#9EFF00]/10 border border-[#9EFF00]/25 text-[#9EFF00] flex items-center justify-center shadow-[0_0_20px_rgba(158,255,0,0.2)] animate-pulse">
                  {React.createElement(selectedItem.icon, { className: "w-8 h-8 stroke-[2]" })}
                </div>
              </div>

              {/* Title - Signature Green #9EFF00 */}
              <h3 className="text-2xl sm:text-3xl font-black text-[#9EFF00] text-center tracking-tight mb-2">
                {selectedItem.title}
              </h3>

              {/* Fine Green Divider Line */}
              <div className="w-16 h-0.5 bg-[#9EFF00] mx-auto mb-6 opacity-75"></div>

              {/* Detailed Description - Crisp White */}
              <p className="text-white text-sm sm:text-base leading-relaxed text-center font-medium px-3 text-zinc-200">
                {selectedItem.description}
              </p>

              {/* Solid Close CTA Button */}
              <button
                id="modal-close-btn"
                onClick={() => setSelectedItem(null)}
                className="w-full py-3.5 sm:py-4 bg-[#9EFF00] hover:bg-white text-black font-black rounded-xl transition-all text-xs sm:text-sm mt-8 shadow-[0_4px_25px_rgba(158,255,0,0.25)] flex items-center justify-center tracking-wider cursor-pointer active:scale-98"
              >
                <span>הבנתי, תודה</span>
              </button>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </section>
  );
};

export default TrainingPhilosophy;
