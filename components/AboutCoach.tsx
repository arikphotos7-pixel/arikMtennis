
import React from 'react';

const AboutCoach: React.FC = () => {
    return (
        <section className="py-20 sm:py-32 bg-black overflow-hidden">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    {/* Image Side */}
                    <div className="relative w-full lg:w-1/2 group">
                        <div className="absolute -inset-4 bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                        <div className="relative aspect-[4/5] md:aspect-square overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                            <img 
                                src="https://images.unsplash.com/photo-1622279457486-62dcc4a4bd13?q=80&w=2070&auto=format&fit=crop" 
                                alt="אריק מנדלבאום באימון" 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent">
                                <p className="text-[#9EFF00] font-bold text-lg">Arik Mandelbaum</p>
                                <p className="text-gray-300 text-sm">Professional Tennis Coach</p>
                            </div>
                        </div>
                    </div>

                    {/* Text Side */}
                    <div className="w-full lg:w-1/2 text-right">
                        <span className="inline-block px-4 py-1 rounded-full bg-[#9EFF00]/10 border border-[#9EFF00]/30 text-[#9EFF00] text-sm font-bold mb-6">
                            המאמן שלכם להצלחה
                        </span>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-8 leading-tight">
                            הכירו את <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9EFF00] to-[#00A9FF]">אריק מנדלבאום</span>
                        </h2>
                        <div className="space-y-6 text-lg text-gray-400">
                            <p>
                                עם למעלה מ-10 שנות ניסיון על המגרש, אני מביא גישה חדשנית לאימון טניס. התמונה שאתם רואים כאן היא לא רק רגע של משחק - היא מייצגת את הריכוז, הטכניקה והתשוקה שאני מעביר לכל אחד מהמתאמנים שלי.
                            </p>
                            <p>
                                הפילוסופיה שלי פשוטה: כל אחד יכול לשפר את המשחק שלו. בין אם אתם מתחילים שמעולם לא החזיקו מחבט, או שחקנים תחרותיים שמחפשים את היתרון הקטן שיביא לניצחון הבא - אני כאן כדי לבנות לכם את הדרך הנכונה.
                            </p>
                            <div className="grid grid-cols-2 gap-6 pt-6">
                                <div className="p-4 bg-gray-900/50 rounded-xl border border-white/5">
                                    <h4 className="text-white font-bold text-xl mb-1">+500</h4>
                                    <p className="text-sm text-gray-500">מתאמנים מרוצים</p>
                                </div>
                                <div className="p-4 bg-gray-900/50 rounded-xl border border-white/5">
                                    <h4 className="text-white font-bold text-xl mb-1">10+</h4>
                                    <p className="text-sm text-gray-500">שנות ניסיון</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutCoach;
