import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Check, X, Move } from 'lucide-react';

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  onClose: () => void;
  onConfirm: (croppedImageDataUrl: string) => void;
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  imageSrc,
  onClose,
  onConfirm,
}) => {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imgDimensions, setImgDimensions] = useState<{ width: number; height: number } | null>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);

  const VIEWPORT_SIZE = 260; // Size of the circular crop viewport in px

  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setImgDimensions(null);
    }
  }, [isOpen, imageSrc]);

  if (!isOpen || !imageSrc) return null;

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setImgDimensions({ width: naturalWidth, height: naturalHeight });
  };

  // Base scale calculation to make image cover viewport at zoom=1
  let dispW = VIEWPORT_SIZE;
  let dispH = VIEWPORT_SIZE;

  if (imgDimensions) {
    const baseScale = Math.max(VIEWPORT_SIZE / imgDimensions.width, VIEWPORT_SIZE / imgDimensions.height);
    dispW = imgDimensions.width * baseScale * zoom;
    dispH = imgDimensions.height * baseScale * zoom;
  }

  // Mouse / Touch handlers for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - offset.x,
        y: e.touches[0].clientY - offset.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging && e.touches.length === 1) {
      setOffset({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((prev) => Math.min(Math.max(0.7, prev + delta), 3.5));
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleSave = () => {
    if (!imageRef.current || !imgDimensions) {
      onConfirm(imageSrc);
      onClose();
      return;
    }

    const canvas = document.createElement('canvas');
    const CANVAS_SIZE = 520; // 520x520 high quality export
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      onConfirm(imageSrc);
      onClose();
      return;
    }

    const img = imageRef.current;
    
    // Fill dark background
    ctx.fillStyle = '#050b14';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Scaling ratio between preview viewport and high-res export canvas
    const scaleRatio = CANVAS_SIZE / VIEWPORT_SIZE;

    const baseScale = Math.max(VIEWPORT_SIZE / imgDimensions.width, VIEWPORT_SIZE / imgDimensions.height);
    const finalDispW = imgDimensions.width * baseScale * zoom;
    const finalDispH = imgDimensions.height * baseScale * zoom;

    const exportW = finalDispW * scaleRatio;
    const exportH = finalDispH * scaleRatio;

    const centerX = (CANVAS_SIZE / 2) + (offset.x * scaleRatio);
    const centerY = (CANVAS_SIZE / 2) + (offset.y * scaleRatio);

    const drawX = centerX - (exportW / 2);
    const drawY = centerY - (exportH / 2);

    ctx.drawImage(img, drawX, drawY, exportW, exportH);

    const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onConfirm(croppedDataUrl);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in dir-rtl">
      <div className="relative w-full max-w-md bg-slate-900/95 border border-[#CCFF00]/40 rounded-3xl p-6 shadow-[0_0_60px_rgba(0,0,0,0.9)] text-white space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#CCFF00]/20 text-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.2)]">
              <Move className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-black text-white">התאמה ומיקום תמונה</h3>
              <p className="text-xs text-gray-400">גרור את התמונה בעיגול כדי למקם אותה בדיוק רצוי</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewport Box */}
        <div className="flex flex-col items-center justify-center py-2 space-y-2">
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onWheel={handleWheel}
            style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
            className="relative rounded-full border-4 border-[#CCFF00] shadow-[0_0_35px_rgba(204,255,0,0.4)] overflow-hidden bg-black cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <img
              ref={imageRef}
              src={imageSrc}
              alt="תמונה למיקום"
              onLoad={handleImageLoad}
              style={{
                width: `${dispW}px`,
                height: `${dispH}px`,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                transformOrigin: 'center center',
              }}
              className="absolute top-1/2 left-1/2 max-w-none transition-transform duration-75 pointer-events-none object-cover"
            />

            {!imgDimensions && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-xs text-[#CCFF00] font-bold">
                טוען תמונה...
              </div>
            )}

            {/* Grid overlay for alignment */}
            <div className="absolute inset-0 border border-white/20 rounded-full pointer-events-none" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <div className="w-full h-[1px] bg-white" />
              <div className="h-full w-[1px] bg-white absolute" />
            </div>
          </div>

          <span className="text-[11px] font-bold text-[#CCFF00] bg-black/60 px-3 py-1 rounded-full border border-[#CCFF00]/30">
            🖐️ לחץ וגרור כדי להזיז את התמונה
          </span>
        </div>

        {/* Zoom Controls */}
        <div className="space-y-3 bg-black/50 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-xs text-gray-300 font-bold">
            <span className="flex items-center gap-1.5"><ZoomOut className="w-4 h-4 text-gray-400" /> הקטן</span>
            <span className="text-[#CCFF00] font-mono text-sm font-black">{Math.round(zoom * 100)}%</span>
            <span className="flex items-center gap-1.5"><ZoomIn className="w-4 h-4 text-[#CCFF00]" /> הגדל (זום)</span>
          </div>
          <input
            type="range"
            min="0.7"
            max="3"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-full accent-[#CCFF00] bg-gray-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between items-center text-xs pt-1">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-[#CCFF00] hover:text-white font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> איפוס מיקום וזום
            </button>
            <span className="text-[11px] text-gray-400">ניתן גם לסובב את גלגלת העכבר למרחק</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-4 bg-[#CCFF00] hover:bg-lime-400 text-slate-950 font-black rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(204,255,0,0.35)] cursor-pointer"
          >
            <Check className="w-5 h-5" />
            <span>שמור מיקום ותמונה</span>
          </button>
          <button
            onClick={onClose}
            className="py-3 px-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl transition-colors cursor-pointer text-sm"
          >
            ביטול
          </button>
        </div>

      </div>
    </div>
  );
};
