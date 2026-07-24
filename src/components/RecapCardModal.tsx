import React, { useRef, useState, useEffect } from 'react';
import { Huddle, Session } from '../types';
import { Download, Copy, Check, X, Sparkles, Palette } from 'lucide-react';

interface RecapCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  huddle: Huddle;
  session: Session;
}

export const RecapCardModal: React.FC<RecapCardModalProps> = ({
  isOpen,
  onClose,
  huddle,
  session,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<'sage' | 'coral' | 'midnight' | 'gold'>('sage');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas Dimensions (HD Card format: 800 x 1000)
    canvas.width = 800;
    canvas.height = 1000;

    // Theme Colors
    let bgGradient: [string, string];
    let textColor = '#FFFFFF';
    let accentColor = '#FF6B4A';
    let cardBg = 'rgba(255, 255, 255, 0.12)';

    if (selectedTheme === 'sage') {
      bgGradient = ['#2E5A44', '#1C3A2B'];
      accentColor = '#FF8C66';
    } else if (selectedTheme === 'coral') {
      bgGradient = ['#E05333', '#8A2B14'];
      accentColor = '#FFD700';
    } else if (selectedTheme === 'midnight') {
      bgGradient = ['#111827', '#1F2937'];
      accentColor = '#38BDF8';
    } else {
      // Gold
      bgGradient = ['#D97706', '#78350F'];
      accentColor = '#FEF08A';
    }

    // Fill Background
    const grad = ctx.createLinearGradient(0, 0, 0, 1000);
    grad.addColorStop(0, bgGradient[0]);
    grad.addColorStop(1, bgGradient[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 1000);

    // Decorative Circles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.arc(700, 150, 250, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(100, 850, 300, 0, Math.PI * 2);
    ctx.fill();

    // Brand Logo Header
    ctx.fillStyle = textColor;
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('🛡️ Huddle Pact', 80, 100);

    ctx.fillStyle = accentColor;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(huddle.category.toUpperCase() + ' FOCUS SESSION', 80, 140);

    // Card Container
    ctx.fillStyle = cardBg;
    ctx.roundRect(80, 180, 640, 680, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Huddle Name
    ctx.fillStyle = textColor;
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(huddle.name, 120, 260);

    // Big Flame Streak Box
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.roundRect(120, 300, 560, 220, 24);
    ctx.fill();

    ctx.font = '72px sans-serif';
    ctx.fillText('🔥', 160, 420);

    ctx.fillStyle = accentColor;
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText(`${huddle.currentStreakCount}`, 260, 410);

    ctx.fillStyle = textColor;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('DAY GROUP STREAK', 260, 450);

    // Session Metrics
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`⏱️ Session Duration: ${session.durationMinutes} minutes`, 120, 580);
    ctx.fillText(`⌛ Total Group Focus: ${huddle.totalFocusedMinutes} minutes`, 120, 630);

    // Member Avatars
    ctx.fillStyle = textColor;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Locked-In Participants:', 120, 710);

    session.participants.forEach((p, idx) => {
      const x = 120 + (idx % 6) * 90;
      const y = 740;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.arc(x + 30, y + 30, 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '36px sans-serif';
      ctx.fillText(p.avatar, x + 10, y + 42);
    });

    // Footer Quote
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = 'italic 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('"Willpower doesn\'t scale alone. We lock in together."', 400, 930);
    ctx.textAlign = 'left';

  }, [isOpen, selectedTheme, huddle, session]);

  if (!isOpen) return null;

  const handleDownloadPNG = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `Huddle-Recap-${huddle.name.replace(/\s+/g, '-')}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAFBF8] border border-[#E0E7D8] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8D8] mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FF6B4A] text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3A2B]">Recap Card Generator</h2>
              <p className="text-xs text-[#5C6E60]">Share your streak victory in your family or class group chat.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-[#5C6E60] hover:bg-[#EBEFE6] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Selectors */}
        <div className="mb-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#2E5A44]" />
            <span>Card Theme Style</span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'sage', label: 'Sage Clean 🌿' },
              { id: 'coral', label: 'Coral Flame 🔥' },
              { id: 'midnight', label: 'Midnight 🌙' },
              { id: 'gold', label: 'Golden Perk 👑' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTheme(t.id as any)}
                className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedTheme === t.id
                    ? 'bg-[#2E5A44] text-white border-[#2E5A44]'
                    : 'bg-white text-[#3D5243] border-[#D5DDD0] hover:bg-[#EBEFE6]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Canvas Preview */}
        <div className="flex justify-center my-4 bg-black/5 p-4 rounded-3xl border border-[#E2E8D8]">
          <canvas
            ref={canvasRef}
            className="w-full max-w-[340px] sm:max-w-[380px] rounded-2xl shadow-lg border border-white/20"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E2E8D8]">
          <button
            onClick={handleDownloadPNG}
            className="py-3 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-bold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Image (PNG)</span>
          </button>

          <button
            onClick={handleCopy}
            className="py-3 rounded-2xl bg-white border border-[#D5DDD0] hover:bg-[#EBEFE6] text-[#3D5243] font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#2E5A44]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Link / Card'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
