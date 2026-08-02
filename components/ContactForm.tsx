
import React, { useState } from 'react';

const ContactForm: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('אנא מלאו את כל שדות החובה.');
      return;
    }
    setStatus('submitting');
    // Simulate API call
    console.log('Form data submitted:', formData);
    console.log(`(Simulation) Sending email to the business owner.`);
    setTimeout(() => {
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000); // Reset form after 5 seconds
    }, 1500);
  };

  return (
    <section id="contact-section" className="py-20 sm:py-28 bg-gray-900/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">צרו קשר</h2>
          <p className="max-w-3xl mx-auto mt-4 text-lg text-gray-400">יש לכם שאלות? רוצים לדון במטרות שלכם? שלחו לנו הודעה!</p>
        </div>
        <div className="max-w-2xl mx-auto bg-black border border-gray-800 rounded-2xl shadow-2xl shadow-black/50 p-6 md:p-8">
          {status === 'success' ? (
            <div className="text-center p-4 rounded-lg bg-green-900/50 border border-green-500 text-green-300">
              <h4 className="font-bold text-lg">ההודעה נשלחה!</h4>
              <p>תודה על פנייתכם. נחזור אליכם בהקדם.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-400 mb-2">שם מלא</label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-400 mb-2">כתובת אימייל</label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] transition-colors"
                  />
                </div>
              </div>
              <div className="mt-6">
                <label htmlFor="subject" className="block text-sm font-medium text-gray-400 mb-2">נושא</label>
                <input
                  type="text"
                  name="subject"
                  id="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] transition-colors"
                />
              </div>
              <div className="mt-6">
                <label htmlFor="message" className="block text-sm font-medium text-gray-400 mb-2">הודעה</label>
                <textarea
                  name="message"
                  id="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#00A9FF] transition-colors"
                ></textarea>
              </div>
              <div className="mt-8 text-center">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full md:w-auto px-10 py-3 text-base font-bold text-black bg-gradient-to-r from-[#9EFF00] to-[#00A9FF] rounded-full hover:opacity-90 transition-opacity duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-wait"
                >
                  {status === 'submitting' ? 'שולח...' : 'שלח הודעה'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactForm;