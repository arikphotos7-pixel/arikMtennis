import React, { useState, useEffect, useRef } from 'react';
import { Star, Plus, X, MessageSquarePlus, CheckCircle2, Trash2 } from 'lucide-react';

export interface TestimonialItem {
  id: string;
  name: string;
  title: string;
  quote: string;
  rating: number; // 1 to 5 stars
  createdAt: string;
  image?: string;
}

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() => {
    try {
      const saved = localStorage.getItem('arik_user_testimonials');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Form Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [quote, setQuote] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [successMsg, setSuccessMsg] = useState('');

  // Save testimonials to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('arik_user_testimonials', JSON.stringify(testimonials));
    } catch (e) {
      console.error('Failed to save testimonials', e);
    }
  }, [testimonials]);

  // Adjust active index if out of bounds
  useEffect(() => {
    if (testimonials.length === 0) {
      setActiveIndex(0);
    } else if (activeIndex >= testimonials.length) {
      setActiveIndex(testimonials.length - 1);
    }
  }, [testimonials, activeIndex]);

  // Scroll logic for carousel
  const scrollToCard = (index: number) => {
    if (testimonials.length === 0) return;
    setActiveIndex(index);
    const targetCard = cardRefs.current[index];
    const container = scrollContainerRef.current;
    if (targetCard && container) {
      const containerRect = container.getBoundingClientRect();
      const cardRect = targetCard.getBoundingClientRect();
      const targetScrollLeft =
        container.scrollLeft +
        (cardRect.left - containerRect.left) -
        containerRect.width / 2 +
        cardRect.width / 2;

      container.scrollTo({
        left: targetScrollLeft,
        behavior: 'smooth',
      });
    }
  };

  const handleNext = () => {
    if (testimonials.length <= 1) return;
    const nextIndex = (activeIndex + 1) % testimonials.length;
    scrollToCard(nextIndex);
  };

  const handlePrev = () => {
    if (testimonials.length <= 1) return;
    const prevIndex = (activeIndex - 1 + testimonials.length) % testimonials.length;
    scrollToCard(prevIndex);
  };

  // Auto-scroll effect if items > 1
  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 5000);

    return () => clearInterval(timer);
  }, [activeIndex, isPaused, testimonials.length]);

  const handleScroll = () => {
    if (!scrollContainerRef.current || testimonials.length === 0) return;
    const container = scrollContainerRef.current;
    const scrollLeft = container.scrollLeft;
    const clientWidth = container.clientWidth;
    const scrollWidth = container.scrollWidth;

    const scrollProgress =
      scrollWidth > clientWidth ? Math.abs(scrollLeft) / (scrollWidth - clientWidth) : 0;

    const calculatedIndex = Math.min(
      Math.round(scrollProgress * (testimonials.length - 1)),
      testimonials.length - 1
    );

    if (calculatedIndex !== activeIndex && !isPaused) {
      setActiveIndex(calculatedIndex);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !quote.trim()) return;

    const defaultAvatars = [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    ];
    const randomAvatar = defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];

    const newReview: TestimonialItem = {
      id: Date.now().toString(),
      name: name.trim(),
      title: '',
      quote: quote.trim(),
      rating: Math.min(5, Math.max(1, rating)),
      createdAt: new Date().toLocaleDateString('he-IL'),
      image: randomAvatar,
    };

    setTestimonials((prev) => [newReview, ...prev]);
    setName('');
    setTitle('');
    setQuote('');
    setRating(5);
    setSuccessMsg('חוות הדעת נשמרה בהצלחה!');
    setTimeout(() => setSuccessMsg(''), 3500);
    setIsAddModalOpen(false);
  };

  const handleDeleteReview = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTestimonials((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <section
      id="testimonials-section"
      className="py-20 sm:py-28 bg-black text-white relative overflow-hidden"
      dir="rtl"
    >
      {/* Decorative tennis ball glow */}
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-[#9EFF00]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 -left-40 w-96 h-96 bg-[#00A9FF]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header with Add Button & Nav Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div className="text-center md:text-right">
            <span className="text-[#9EFF00] font-mono text-sm tracking-widest uppercase mb-2 block font-bold">
              ★ חוות דעת וסיפורי הצלחה ★
            </span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white">
              סיפורי הצלחה מהמגרש
            </h2>
            <p className="max-w-xl mt-3 text-base text-gray-400">
              שתפו את חוויית האימון שלכם ודרגו את ההתקדמות שלכם על המגרש ב-5 כוכבים!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Add Review Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-3 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-sm rounded-2xl shadow-[0_0_25px_rgba(204,255,0,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <MessageSquarePlus className="w-5 h-5 fill-slate-950 text-slate-950" />
              <span>הוסף חוות דעת ודירוג ⭐️</span>
            </button>

            {/* Navigation Arrows if items > 1 */}
            {testimonials.length > 1 && (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setIsPaused(true);
                    handlePrev();
                  }}
                  className="w-11 h-11 rounded-full border border-gray-800 bg-gray-900/40 hover:bg-[#9EFF00] hover:text-black hover:border-[#9EFF00] transition-all flex items-center justify-center group cursor-pointer"
                  aria-label="תגובה קודמת"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 transform rotate-180 group-hover:scale-110 transition-transform"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    setIsPaused(true);
                    handleNext();
                  }}
                  className="w-11 h-11 rounded-full border border-gray-800 bg-gray-900/40 hover:bg-[#9EFF00] hover:text-black hover:border-[#9EFF00] transition-all flex items-center justify-center group cursor-pointer"
                  aria-label="תגובה הבאה"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 group-hover:scale-110 transition-transform"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Success Alert Banner */}
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl flex items-center gap-3 text-emerald-300 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Testimonials List or Empty State */}
        {testimonials.length === 0 ? (
          <div className="bg-slate-900/60 border-2 border-dashed border-gray-800 rounded-3xl p-10 sm:p-14 text-center space-y-5 max-w-2xl mx-auto shadow-2xl">
            <div className="w-20 h-20 bg-[#CCFF00]/10 border border-[#CCFF00]/30 rounded-3xl flex items-center justify-center mx-auto text-[#CCFF00] shadow-[0_0_30px_rgba(204,255,0,0.15)]">
              <Star className="w-10 h-10 fill-[#CCFF00]" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">טרם נכתבו חוות דעת</h3>
              <p className="text-gray-400 text-sm max-w-md mx-auto">
                היית באימון עם אריק? שתף את חוויית האימון שלך והיה הראשון לדרג ב-5 כוכבים!
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-6 py-3.5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-sm rounded-2xl shadow-[0_0_20px_rgba(204,255,0,0.3)] transition-all cursor-pointer inline-flex items-center gap-2 hover:scale-105"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
              <span>הוסף את חוות הדעת הראשונה</span>
            </button>
          </div>
        ) : (
          <>
            {/* Carousel Container */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="flex overflow-x-auto gap-6 snap-x snap-mandatory scrollbar-none pb-8 cursor-grab active:cursor-grabbing px-4"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {testimonials.map((testimonial, index) => (
                <div
                  key={testimonial.id || index}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className={`w-[85vw] sm:w-[500px] shrink-0 snap-center bg-gradient-to-br from-gray-900/90 to-gray-900/40 border transition-all duration-500 rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative group ${
                    index === activeIndex
                      ? 'border-[#9EFF00] shadow-[0_0_30px_rgba(158,255,0,0.15)] scale-[1.02]'
                      : 'border-gray-800 hover:border-gray-700 opacity-60 hover:opacity-90'
                  }`}
                >
                  {/* Delete Button */}
                  <button
                    onClick={(e) => handleDeleteReview(testimonial.id, e)}
                    className="absolute top-4 left-4 p-2 bg-red-500/10 hover:bg-red-500/30 text-red-400 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border border-red-500/20"
                    title="מחק חוות דעת"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Quote Icon Background */}
                  <div className="absolute top-6 left-12 text-gray-800 text-7xl font-serif pointer-events-none opacity-20 select-none">
                    ”
                  </div>

                  {/* Star Rating & Quote */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((starNum) => (
                        <Star
                          key={starNum}
                          className={`w-5 h-5 ${
                            starNum <= testimonial.rating
                              ? 'text-[#CCFF00] fill-[#CCFF00]'
                              : 'text-gray-700'
                          }`}
                        />
                      ))}
                      <span className="text-xs text-[#CCFF00] font-bold mr-2">
                        {testimonial.rating}/5
                      </span>
                    </div>

                    <blockquote className="text-gray-200 text-base sm:text-lg leading-relaxed font-medium italic relative z-10">
                      “{testimonial.quote}”
                    </blockquote>
                  </div>

                  {/* Profile Bio Row */}
                  <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-800/60">
                    <div className="flex items-center gap-3">
                      {testimonial.image ? (
                        <img
                          src={testimonial.image}
                          alt={testimonial.name}
                          className="w-10 h-10 rounded-full object-cover border border-[#9EFF00]/60 shadow-md shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#CCFF00]/20 border border-[#CCFF00] flex items-center justify-center text-[#CCFF00] font-black text-sm shrink-0">
                          {testimonial.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-base text-[#9EFF00]">{testimonial.name}</h4>
                        {testimonial.title ? (
                          <p className="text-xs text-gray-400 font-medium">{testimonial.title}</p>
                        ) : null}
                      </div>
                    </div>

                    {testimonial.createdAt && (
                      <span className="text-[11px] text-gray-500 font-medium shrink-0">
                        {testimonial.createdAt}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Bullet Progress Indicators */}
            {testimonials.length > 1 && (
              <div className="flex justify-center gap-2.5 mt-4">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setIsPaused(true);
                      scrollToCard(index);
                    }}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      index === activeIndex
                        ? 'w-8 bg-[#9EFF00]'
                        : 'w-2.5 bg-gray-800 hover:bg-gray-600'
                    }`}
                    aria-label={`עבור לשקופית ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* ========================================================= */}
      {/* ⭐️ MODAL: ADD TESTIMONIAL & 1-5 STAR RATING */}
      {/* ========================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border-2 border-[#CCFF00]/40 rounded-3xl p-6 sm:p-7 shadow-[0_25px_90px_rgba(0,0,0,0.95)] space-y-5 text-right relative overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#CCFF00]/20 rounded-2xl text-[#CCFF00] border border-[#CCFF00]/40 shadow-[0_0_15px_rgba(204,255,0,0.2)]">
                  <Star className="w-6 h-6 fill-[#CCFF00]" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">הוספת דירוג וחוות דעת</h3>
                  <p className="text-xs text-gray-400">דרג את האימון ב-1 עד 5 כוכבים ושתף את הניסיון שלך</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmitReview} className="space-y-4">
              {/* 1-5 Star Selection */}
              <div className="space-y-2 bg-black/50 border border-white/10 p-4 rounded-2xl text-center">
                <label className="block text-xs font-black text-gray-300">
                  דירוג האימון והמאמן (1 עד 5 כוכבים):
                </label>
                <div className="flex justify-center items-center gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const isFilled = starVal <= (hoverRating || rating);
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setRating(starVal)}
                        onMouseEnter={() => setHoverRating(starVal)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1.5 transition-transform hover:scale-125 cursor-pointer focus:outline-none"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            isFilled
                              ? 'text-[#CCFF00] fill-[#CCFF00] drop-shadow-[0_0_8px_rgba(204,255,0,0.6)]'
                              : 'text-gray-700 hover:text-gray-500'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="text-xs font-bold text-[#CCFF00]">
                  {rating === 5 && '★★★★★ מעולה ביותר (5/5)'}
                  {rating === 4 && '★★★★☆ טוב מאוד (4/5)'}
                  {rating === 3 && '★★★☆☆ טוב (3/5)'}
                  {rating === 2 && '★★☆☆☆ טעון שיפור (2/5)'}
                  {rating === 1 && '★☆☆☆☆ חלש (1/5)'}
                </div>
              </div>

              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-300">שם מלא *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="לדוגמה: דניאל כהן"
                  className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-2.5 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00] placeholder-gray-500"
                />
              </div>

              {/* Review Text / Quote */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-300">תוכן ההמלצה / סיפור ההצלחה *</label>
                <textarea
                  required
                  rows={4}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="ספר איך היה האימון, מה השיפור שהרגשת או מה חווית..."
                  className="w-full bg-black/60 border border-white/20 rounded-xl p-3 text-white text-xs font-semibold focus:outline-none focus:border-[#CCFF00] placeholder-gray-500 resize-none"
                />
              </div>

              {/* Form Actions */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#CCFF00] hover:bg-lime-300 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:scale-105"
                >
                  פרסם חוות דעת ⭐️
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default Testimonials;
