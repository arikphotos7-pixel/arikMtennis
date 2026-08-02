import React from 'react';

const CLOUDINARY_IMAGES = [
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628815/IMG_2794-2_jqv8jm.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628815/IMG_2797-2_e2tafx.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2796-2_rnp9lp.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2808-2_czvuju.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2802-2_xdwf1y.jpg",
  "https://res.cloudinary.com/dgajzjnvr/image/upload/v1784628816/IMG_2804-2_ite5oz.jpg"
];

const ImageSlider: React.FC = () => {
  return (
    <div className="w-full overflow-hidden bg-black py-6 select-none" id="image-slider-container">
      {/* CSS-only infinite scrolling marquee */}
      <style>{`
        @keyframes marquee-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(calc(-100% - 16px));
          }
        }
        .animate-marquee-slow {
          animation: marquee-scroll 30s linear infinite;
        }
      `}</style>

      {/* Force LTR layout for consistent leftwards scrolling direction */}
      <div className="flex gap-4 overflow-hidden w-full" dir="ltr">
        {/* First set of images */}
        <div className="flex gap-4 shrink-0 animate-marquee-slow">
          {CLOUDINARY_IMAGES.map((src, index) => (
            <div
              key={`set1-${index}`}
              className="w-[300px] h-[200px] shrink-0 overflow-hidden rounded-3xl border border-gray-900 shadow-xl transition-transform duration-500 hover:scale-[1.02]"
            >
              <img
                src={src}
                alt={`Meygar tennis ${index + 1}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          ))}
        </div>

        {/* Second identical set of images to guarantee seamless loop */}
        <div className="flex gap-4 shrink-0 animate-marquee-slow">
          {CLOUDINARY_IMAGES.map((src, index) => (
            <div
              key={`set2-${index}`}
              className="w-[300px] h-[200px] shrink-0 overflow-hidden rounded-3xl border border-gray-900 shadow-xl transition-transform duration-500 hover:scale-[1.02]"
            >
              <img
                src={src}
                alt={`Meygar tennis ${index + 1}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ImageSlider;
