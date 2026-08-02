
import React, { useState } from 'react';
import Logo from './Logo';

interface LoginProps {
  onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('אנא מלאו אימייל וסיסמה.');
      return;
    }
    if (!validateEmail(email)) {
      setError('אנא הזינו כתובת אימייל תקינה.');
      return;
    }
    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים.');
      return;
    }

    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      console.log('Login successful for:', email);
      onLoginSuccess();
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-gray-900/50 border border-gray-800 rounded-2xl shadow-2xl shadow-black/50">
        <div className="flex justify-center">
          <Logo className="h-12 w-auto text-gray-300" />
        </div>
        <h2 className="text-center text-2xl font-bold tracking-tight text-white">
          כניסה למערכת
        </h2>
        <form className="space-y-6" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-400 mb-2">
              כתובת אימייל
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] transition-colors"
            />
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-gray-400 mb-2">
              סיסמה
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] transition-colors"
            />
          </div>
          
          {error && (
              <p className="text-red-400 text-center text-sm">{error}</p>
          )}

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-10 py-3 text-base font-bold text-black bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-full hover:opacity-90 transition-opacity duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-wait"
            >
              {isSubmitting ? 'מתחבר...' : 'התחבר'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
