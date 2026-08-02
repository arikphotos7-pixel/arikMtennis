
import React, { useState, useMemo } from 'react';

const ChevronLeftIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || 'w-6 h-6'}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
);

const ChevronRightIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || 'w-6 h-6'}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
);


const COACH_PHONE = '972549827437'; // 054-982-7437

const BookingCalendar: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [bookingConfirmed, setBookingConfirmed] = useState(false);

    // Form States
    const [clientName, setClientName] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [clientEmail, setClientEmail] = useState('');
    const [clientNotes, setClientNotes] = useState('');
    const [formError, setFormError] = useState('');

    const daysOfWeek = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
    const timeSlots = Array.from({ length: 18 }, (_, i) => `${(i + 6).toString().padStart(2, '0')}:00`); // 6 AM to 11 PM

    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const startingDay = firstDayOfMonth.getDay();

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
        setSelectedDate(null);
        setSelectedTime(null);
        setBookingConfirmed(false);
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
        setSelectedDate(null);
        setSelectedTime(null);
        setBookingConfirmed(false);
    };

    const handleDateClick = (day: number) => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        if (date < new Date(new Date().toDateString())) return; // Disable past dates
        setSelectedDate(date);
        setSelectedTime(null);
        setBookingConfirmed(false);
    };

    const handleTimeClick = (time: string) => {
        setSelectedTime(time);
        setBookingConfirmed(false);
    };

    const getMessageText = () => {
        if (!selectedDate || !selectedTime) return '';
        const formattedDate = selectedDate.toLocaleDateString('he-IL', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        return `שלום אריק! אני רוצה להזמין אימון טניס אישי.
📅 תאריך: ${formattedDate}
⏰ שעה: ${selectedTime}
👤 שם מלא: ${clientName}
📞 טלפון: ${clientPhone}
${clientEmail.trim() ? `📧 אימייל: ${clientEmail}\n` : ''}${clientNotes.trim() ? `📝 הערות/בקשות: ${clientNotes}` : ''}`;
    };

    const getWhatsAppLink = () => {
        return `https://wa.me/${COACH_PHONE}?text=${encodeURIComponent(getMessageText())}`;
    };

    const getSMSLink = () => {
        return `sms:${COACH_PHONE}?body=${encodeURIComponent(getMessageText())}`;
    };

    const handleBooking = (e: React.FormEvent) => {
        e.preventDefault();
        if (!clientName.trim() || !clientPhone.trim()) {
            setFormError('אנא מלאו את שדות החובה (שם מלא ומספר טלפון).');
            return;
        }
        setFormError('');
        setBookingConfirmed(true);

        // Try to trigger automatic redirection to WhatsApp to make it smooth
        const waLink = getWhatsAppLink();
        window.open(waLink, '_blank');
    };
    
    const renderCalendar = () => {
        const today = new Date();
        const calendarDays = [];

        // Add empty cells for days before the start of the month
        for (let i = 0; i < startingDay; i++) {
            calendarDays.push(<div key={`empty-${i}`} className="p-2"></div>);
        }

        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const isToday = date.toDateString() === today.toDateString();
            const isSelected = selectedDate?.toDateString() === date.toDateString();
            const isPast = date < new Date(today.toDateString());

            const baseClasses = "w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300";
            const stateClasses = isPast
                ? "text-gray-600 cursor-not-allowed"
                : isSelected
                ? "bg-[#00A9FF] text-black font-bold shadow-lg"
                : isToday
                ? "border-2 border-[#9EFF00] text-[#9EFF00]"
                : "text-gray-300 hover:bg-gray-700 hover:text-white";

            calendarDays.push(
                <div key={day} className="flex justify-center items-center">
                    <button onClick={() => handleDateClick(day)} disabled={isPast} className={`${baseClasses} ${stateClasses}`}>
                        {day}
                    </button>
                </div>
            );
        }
        return calendarDays;
    };
    
    return (
        <section id="booking-section" className="py-20 sm:py-28 bg-black text-right" dir="rtl">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">הזמינו אימון אישי</h2>
                    <p className="max-w-3xl mx-auto mt-4 text-lg text-gray-400">בחרו תאריך ושעה פנויים כדי לקבוע את האימון שלכם.</p>
                </div>

                <div className="max-w-4xl mx-auto bg-gray-900/50 border border-gray-800 rounded-2xl shadow-2xl shadow-gray-900/50 backdrop-blur-sm p-6 md:p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Calendar */}
                        <div>
                            <div className="flex items-center justify-between mb-4" dir="ltr">
                                <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                                    <ChevronRightIcon className="w-5 h-5" />
                                </button>
                                <h3 className="text-xl font-semibold w-45 text-center text-white">{currentDate.toLocaleString('he-IL', { month: 'long', year: 'numeric' })}</h3>
                                <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                                    <ChevronLeftIcon className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="grid grid-cols-7 gap-2 text-center text-gray-400 text-sm mb-2">
                                {daysOfWeek.map(day => <div key={day}>{day}</div>)}
                            </div>
                            <div className="grid grid-cols-7 gap-y-2">
                                {renderCalendar()}
                            </div>
                        </div>

                        {/* Time Slots */}
                        <div className="flex flex-col">
                            {selectedDate ? (
                                <>
                                    <h3 className="text-xl font-semibold mb-2 text-center md:text-right text-white">שעות פנויות ב- <br/> <span className="text-[#00A9FF]">{selectedDate.toLocaleDateString('he-IL', { weekday: 'long', month: 'long', day: 'numeric' })}</span></h3>
                                    
                                    {selectedDate.getMonth() === 6 && selectedDate.getDay() === 5 ? (
                                        <div className="text-xs font-bold text-[#9EFF00] mb-4 bg-[#9EFF00]/10 border border-[#9EFF00]/20 rounded-xl p-3 text-right">
                                            ☀️ זמינות מיוחדת בימי שישי ביולי: כל השעות פנויות!
                                        </div>
                                    ) : selectedDate.getMonth() === 6 && selectedDate.getDay() === 6 ? (
                                        <div className="text-xs font-bold text-[#9EFF00] mb-4 bg-[#9EFF00]/10 border border-[#9EFF00]/20 rounded-xl p-3 text-right">
                                            ☀️ זמינות מיוחדת בימי שבת ביולי: פתוח בכל השעות עד 16:00!
                                        </div>
                                    ) : selectedDate.getMonth() === 7 ? (
                                        <div className="text-xs font-bold text-[#9EFF00] mb-4 bg-[#9EFF00]/10 border border-[#9EFF00]/20 rounded-xl p-3 text-right">
                                            ☀️ זמינות מיוחדת לאוגוסט: כל המגרשים זמינים בכל השעות!
                                        </div>
                                    ) : (
                                        <div className="text-xs font-bold text-[#00A9FF] mb-4 bg-[#00A9FF]/10 border border-[#00A9FF]/20 rounded-xl p-3 text-right">
                                            📅 שעות פעילות: זמינות מלאה בכל השעות, למעט בין 16:00 ל-20:00 (4 עד 8 בערב).
                                        </div>
                                    )}

                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 overflow-y-auto max-h-64 pl-2">
                                        {timeSlots.map(time => {
                                            const month = selectedDate.getMonth();
                                            const dayOfWeek = selectedDate.getDay();
                                            const hour = parseInt(time.split(':')[0], 10);

                                            let isBlockedTime = false;
                                            if (month === 6) { // July (0-indexed)
                                                if (dayOfWeek === 5) { // Friday
                                                    isBlockedTime = false;
                                                } else if (dayOfWeek === 6) { // Saturday
                                                    isBlockedTime = hour >= 16;
                                                } else {
                                                    isBlockedTime = ['16:00', '17:00', '18:00', '19:00', '20:00'].includes(time);
                                                }
                                            } else if (month === 7) { // August
                                                isBlockedTime = false;
                                            } else {
                                                isBlockedTime = ['16:00', '17:00', '18:00', '19:00', '20:00'].includes(time);
                                            }
                                            
                                            return (
                                                <button
                                                    key={time}
                                                    disabled={isBlockedTime}
                                                    onClick={() => handleTimeClick(time)}
                                                    className={`p-2 rounded-lg text-sm transition-all duration-200 ${
                                                        isBlockedTime 
                                                            ? 'bg-gray-800/40 text-gray-600 cursor-not-allowed line-through border border-gray-800/20' 
                                                            : selectedTime === time 
                                                            ? 'bg-[#9EFF00] text-black font-bold scale-105'
                                                            : 'bg-gray-700 hover:bg-gray-600 hover:scale-105 text-white'
                                                    }`}
                                                >
                                                    {time}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500 text-center">
                                    <p>אנא בחרו תאריך מהלוח כדי לראות שעות פנויות.</p>
                                </div>
                            )}
                        </div>
                    </div>
                    {selectedDate && selectedTime && (
                         <div className="mt-8 pt-6 border-t border-gray-800">
                             {bookingConfirmed ? (
                                <div className="text-center p-6 rounded-2xl bg-green-950/40 border border-green-500/50 text-gray-100 space-y-6 animate-fade-in">
                                    <div className="w-16 h-16 bg-[#9EFF00] text-black rounded-full flex items-center justify-center mx-auto text-3xl font-bold shadow-[0_0_20px_rgba(158,255,0,0.4)]">
                                        ✓
                                    </div>
                                    <div>
                                        <h4 className="font-black text-2xl text-[#9EFF00]">בקשת ההזמנה נקלטה!</h4>
                                        <p className="mt-2 text-gray-300">האימון נקבע לתאריך <span className="font-bold text-[#00A9FF]">{selectedDate.toLocaleDateString('he-IL')}</span> בשעה <span className="font-bold text-[#9EFF00]">{selectedTime}</span>.</p>
                                        <p className="text-sm text-gray-400 mt-2">על מנת להבטיח את אישור האימון, נשלח כעת דיווח ישיר לטלפון של אריק ב-SMS וב-WhatsApp.</p>
                                    </div>

                                    <div className="p-4 bg-black/40 rounded-xl border border-gray-800 text-right space-y-2 max-w-md mx-auto">
                                        <p className="text-xs text-gray-400 font-bold">פרטי ההזמנה שנשלחו לאריק:</p>
                                        <div className="text-sm text-gray-300 font-mono whitespace-pre-line leading-relaxed">
                                            {getMessageText()}
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-2">
                                        <a 
                                            href={getWhatsAppLink()} 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="w-full sm:w-auto px-8 py-3 text-sm font-black bg-[#25D366] text-white rounded-full hover:bg-[#1ebd59] transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(37,211,102,0.3)] hover:scale-105"
                                        >
                                            <span>שלח שוב ב-WhatsApp 💬</span>
                                        </a>
                                        <a 
                                            href={getSMSLink()} 
                                            className="w-full sm:w-auto px-8 py-3 text-sm font-black bg-[#007AFF] text-white rounded-full hover:bg-[#0062cc] transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,122,255,0.3)] hover:scale-105"
                                        >
                                            <span>שלח שוב ב-SMS 📱</span>
                                        </a>
                                    </div>
                                    
                                    <button 
                                        onClick={() => {
                                            setSelectedDate(null);
                                            setSelectedTime(null);
                                            setBookingConfirmed(false);
                                            setClientName('');
                                            setClientPhone('');
                                            setClientEmail('');
                                            setClientNotes('');
                                        }} 
                                        className="text-xs text-gray-400 hover:text-white underline block mx-auto pt-4"
                                    >
                                        הזמן אימון נוסף
                                    </button>
                                </div>
                             ) : (
                                <form onSubmit={handleBooking} className="space-y-6 max-w-xl mx-auto">
                                    <div className="p-4 bg-[#00A9FF]/10 border-r-4 border-[#00A9FF] rounded-xl mb-6 text-right">
                                        <p className="text-white font-bold text-base">פרטי האימון שבחרתם:</p>
                                        <p className="text-gray-300 text-sm mt-1">יום <span className="font-bold text-[#00A9FF]">{selectedDate.toLocaleDateString('he-IL', { weekday: 'long' })}</span>, {selectedDate.toLocaleDateString('he-IL')} בשעה <span className="font-bold text-[#9EFF00]">{selectedTime}</span></p>
                                    </div>

                                    <h4 className="text-lg font-bold text-white border-b border-gray-800 pb-2">מלאו את פרטיכם כדי לקבל אישור ישיר מאריק:</h4>

                                    {formError && (
                                        <div className="p-3 bg-red-950/40 border border-red-500 rounded-lg text-red-400 text-sm font-bold">
                                            {formError}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1.5">שם מלא <span className="text-red-500">*</span></label>
                                            <input 
                                                type="text" 
                                                required
                                                value={clientName}
                                                onChange={(e) => setClientName(e.target.value)}
                                                placeholder="ישראל ישראלי"
                                                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] text-right"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1.5">מספר טלפון <span className="text-red-500">*</span></label>
                                            <input 
                                                type="tel" 
                                                required
                                                value={clientPhone}
                                                onChange={(e) => setClientPhone(e.target.value)}
                                                placeholder="054-1234567"
                                                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] text-left"
                                                dir="ltr"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1.5">כתובת אימייל (אופציונלי)</label>
                                        <input 
                                            type="email" 
                                            value={clientEmail}
                                            onChange={(e) => setClientEmail(e.target.value)}
                                            placeholder="yourname@example.com"
                                            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] text-left"
                                            dir="ltr"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1.5">הערות / בקשות מיוחדות או סוג האימון המבוקש (אופציונלי)</label>
                                        <textarea 
                                            rows={3}
                                            value={clientNotes}
                                            onChange={(e) => setClientNotes(e.target.value)}
                                            placeholder="לדוגמה: שיפור חבטת פורהנד, אימון זוגי, הכנה לטורניר וכדומה..."
                                            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] text-right"
                                        />
                                    </div>

                                    <div className="text-center pt-4">
                                        <button 
                                            type="submit" 
                                            className="w-full sm:w-auto px-12 py-4 text-lg font-black text-black bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-full hover:scale-105 hover:opacity-90 transition-all shadow-[0_0_20px_rgba(158,255,0,0.3)]"
                                        >
                                            אישור הזמנה ושליחה לאריק 🚀
                                        </button>
                                        <p className="text-xs text-gray-500 mt-2">בלחיצה על אישור, תיפתח אפליקציית ה-WhatsApp או ה-SMS לשליחת פרטי האימון ישירות למאמן אריק.</p>
                                    </div>
                                </form>
                             )}
                         </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default BookingCalendar;