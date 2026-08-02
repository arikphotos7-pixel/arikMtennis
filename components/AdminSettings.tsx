import React, { useState } from 'react';

interface AdminSettingsProps {
    onBack: () => void;
}

const AdminSettings: React.FC<AdminSettingsProps> = ({ onBack }) => {
    const [logoUrl, setLogoUrl] = useState(() => {
        return localStorage.getItem('arik_custom_logo') || '';
    });
    const [isSaved, setIsSaved] = useState(false);
    const [previewError, setPreviewError] = useState(false);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (logoUrl.trim()) {
            localStorage.setItem('arik_custom_logo', logoUrl.trim());
        } else {
            localStorage.removeItem('arik_custom_logo');
        }
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
        // Dispatch event to update all logo instances instantly
        window.dispatchEvent(new CustomEvent('logo-updated'));
    };

    const handleReset = () => {
        if (window.confirm('האם ברצונך לאפס את הלוגו ולחזור ללוגו ברירת המחדל?')) {
            localStorage.removeItem('arik_custom_logo');
            setLogoUrl('');
            setPreviewError(false);
            window.dispatchEvent(new CustomEvent('logo-updated'));
        }
    };

    return (
        <section className="py-12 bg-black min-h-screen text-right" dir="rtl">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 border-b border-gray-800 pb-4">
                    <h2 className="text-3xl font-black text-white">⚙️ ממשק ניהול והגדרות לוגו</h2>
                    <button 
                        onClick={onBack}
                        className="px-5 py-2 text-sm font-bold text-black bg-[#9EFF00] rounded-full hover:scale-105 transition-all"
                    >
                        חזרה לראשי
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-8">
                    {/* Upload / URL Form Card */}
                    <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 sm:p-8 space-y-6">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">🎨</span>
                            <div>
                                <h3 className="text-xl font-bold text-white">עדכון לוגו האתר</h3>
                                <p className="text-sm text-gray-400">כאן תוכל להגדיר את הלוגו שיוצג בכל חלקי האתר</p>
                            </div>
                        </div>

                        {/* Visual Option 1: URL input */}
                        <form onSubmit={handleSave} className="space-y-4 pt-4 border-t border-gray-800">
                            <h4 className="font-bold text-[#00A9FF] text-base">אפשרות א': הזנת קישור ישיר לתמונת הלוגו</h4>
                            <p className="text-xs text-gray-400">
                                תוכל להעלות את תמונת הלוגו שלך לכל אתר אחסון תמונות חינמי (כמו Imgur, Postimages) או להעתיק קישור של תמונה קיימת, ולהדביק אותו כאן:
                            </p>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1">כתובת הקישור (URL):</label>
                                <input 
                                    type="url" 
                                    value={logoUrl}
                                    onChange={(e) => {
                                        setLogoUrl(e.target.value);
                                        setPreviewError(false);
                                    }}
                                    placeholder="https://example.com/my-logo.png"
                                    className="w-full bg-black border border-gray-800 rounded-xl px-4 py-3 text-white text-left focus:outline-none focus:ring-2 focus:ring-[#00A9FF]"
                                    dir="ltr"
                                />
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <button
                                    type="submit"
                                    className="px-8 py-3 bg-[#00A9FF] text-black font-black rounded-full hover:scale-105 transition-all text-sm"
                                >
                                    שמור ועדכן לוגו 💾
                                </button>
                                {logoUrl && (
                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        className="px-6 py-3 bg-red-950/40 border border-red-500 text-red-400 rounded-full hover:bg-red-900/20 transition-all text-sm"
                                    >
                                        אפס ללוגו המקורי ↩️
                                    </button>
                                )}
                            </div>

                            {isSaved && (
                                <div className="p-3 bg-green-950/40 border border-green-500 rounded-xl text-green-400 text-sm font-bold animate-fade-in">
                                    ✓ הלוגו עודכן בהצלחה בכל הפלטפורמות באתר!
                                </div>
                            )}
                        </form>

                        {/* Visual Option 2: Upload Instructions */}
                        <div className="pt-6 border-t border-gray-800 space-y-3">
                            <h4 className="font-bold text-[#9EFF00] text-base">אפשרות ב': העלאת קובץ ישיר לקוד האתר (למפתחים / AI Studio)</h4>
                            <p className="text-sm text-gray-300 leading-relaxed">
                                תוכל להעלות קובץ תמונה בשם <code className="bg-black px-1.5 py-0.5 rounded text-[#9EFF00] font-mono text-xs">logo.png</code> ישירות לתיקיית השורש של האתר באמצעות סייר הקבצים בצד שמאל של המסך או פשוט **לשלוח לי אותו כאן בצ'אט**!
                            </p>
                            <div className="p-4 bg-black/40 rounded-2xl border border-gray-800 text-xs text-gray-400 space-y-1">
                                <p>• תמיכה בפורמטים: <span className="font-mono">PNG, SVG, JPG, WEBP</span></p>
                                <p>• מומלץ להשתמש בלוגו עם רקע שקוף (Transparent background) למראה נקי.</p>
                                <p>• המערכת תזהה את הקובץ אוטומטית ותציג אותו.</p>
                            </div>
                        </div>
                    </div>

                    {/* Logo Preview Panel */}
                    <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center">
                        <h3 className="text-lg font-bold text-white mb-4">תצוגה מקדימה של הלוגו שלך</h3>
                        <div className="w-48 h-48 bg-black/80 rounded-2xl border border-gray-800 flex items-center justify-center p-4 relative overflow-hidden">
                            {logoUrl && !previewError ? (
                                <img 
                                    src={logoUrl} 
                                    alt="Preview" 
                                    className="max-w-full max-h-full object-contain"
                                    onError={() => setPreviewError(true)}
                                />
                            ) : (
                                <div className="space-y-2 text-gray-500">
                                    <span className="text-4xl block">🎾</span>
                                    <p className="text-xs">כאן יוצג הלוגו החדש שלך</p>
                                    {previewError && <p className="text-xs text-red-500 font-bold">שגיאה בטעינת הקישור</p>}
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-4 max-w-sm">
                            ככה הלוגו ייראה בראש האתר, בחנות, במערכת ההזמנות ובכל הדפים.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AdminSettings;
