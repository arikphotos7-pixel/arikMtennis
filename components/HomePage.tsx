
import React from 'react';
import Hero from './Hero';
import Testimonials from './Testimonials';
import WhatsappSupport from './WhatsappSupport';
import TrainingPhilosophy from './TrainingPhilosophy';
import ImageSlider from './ImageSlider';
import VideoSlider from './VideoSlider';
import BookingCalendar from './BookingCalendar';
import ContactForm from './ContactForm';

interface HomePageProps {
  onVideoClick: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ onVideoClick }) => {
  const scrollToBooking = () => {
    document.getElementById('booking-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <Hero onNavigate={scrollToBooking} onVideoClick={onVideoClick} />
      <TrainingPhilosophy />
      <Testimonials />
      
      {/* Moments from the Court Section with CSS Image Slider */}
      <section id="gallery-section" className="py-20 bg-black text-white relative overflow-hidden" dir="rtl">
        {/* Subtle background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#00A9FF]/5 rounded-full blur-[140px] pointer-events-none"></div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-10">
          <div className="text-center md:text-right">
            <span className="text-[#00A9FF] font-mono text-sm tracking-widest uppercase mb-2 block font-bold">★ גלריה ★</span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white">רגעים מהמגרש</h2>
            <p className="max-w-xl mt-3 text-base text-gray-400">
              הגלריה האישית של האימונים, המגרשים והניצחונות שלנו.
            </p>
          </div>
        </div>
        
        {/* Continuous Automatic Pure CSS Slider */}
        <ImageSlider />
      </section>

      {/* Training Videos Carousel Section */}
      <VideoSlider />

      <WhatsappSupport />
      <BookingCalendar />
      <ContactForm />
    </>
  );
};

export default HomePage;
