
import React from 'react';
import WhatsappChatAnimation from './WhatsappChatAnimation';

const WhatsappSupport: React.FC = () => {
  return (
    <section className="py-20 sm:py-28 bg-black text-white overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-12">
          <div className="text-center max-w-3xl">
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-[#9EFF00] to-[#00A9FF]">
              ליווי צמוד בווצאפ לכל שאלה
            </h2>
             <p className="text-lg text-gray-400 hidden md:block">
                אנחנו זמינים עבורכם תמיד, לכל התייעצות, שאלה או ניתוח מקצועי.
            </p>
          </div>
          <div className="w-full flex justify-center items-center">
            <WhatsappChatAnimation />
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhatsappSupport;
