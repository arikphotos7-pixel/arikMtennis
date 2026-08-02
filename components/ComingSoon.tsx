import React from 'react';

interface ComingSoonProps {
  pageTitle: string;
}

const ComingSoon: React.FC<ComingSoonProps> = ({ pageTitle }) => {
  return (
    <section className="py-20 sm:py-28 bg-black">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
            {pageTitle}
          </h2>
          <p className="max-w-3xl mx-auto mt-4 text-2xl text-[#9EFF00]">
            בקרוב!
          </p>
          <p className="max-w-3xl mx-auto mt-4 text-lg text-gray-400">
            אנחנו עובדים קשה כדי להשיק את האזור הזה. הישארו מעודכנים!
          </p>
        </div>
      </div>
    </section>
  );
};

export default ComingSoon;