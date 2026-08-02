
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900/50 border-t border-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-gray-500">
        <p>&copy; {new Date().getFullYear()} אריק מנדלבאום אימון טניס. כל הזכויות שמורות.</p>
        <p className="text-sm mt-1">עוצב בתשוקה. נבנה לביצועים.</p>
      </div>
    </footer>
  );
};

export default Footer;
