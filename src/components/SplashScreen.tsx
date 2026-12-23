import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(8);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const steps = [
      { delay: 220, val: 28 },
      { delay: 620, val: 54 },
      { delay: 1120, val: 82 },
      { delay: 1620, val: 100 },
    ];
    const timers = steps.map((s) => window.setTimeout(() => setProgress(s.val), s.delay));
    const exitTimer = window.setTimeout(() => setExiting(true), 2050);
    const doneTimer = window.setTimeout(() => onFinish(), 2480);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden app-mint-canvas ${
        exiting ? 'anim-splash-exit pointer-events-none' : ''
      }`}
      role="status"
      aria-label="جاري تحميل القرآن الكريم"
    >
      {/* Luminous Mint-Emerald Aura (NOT black!) */}
      <div
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full anim-glow-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.82) 0%, rgba(125,233,159,0.35) 45%, rgba(0,107,27,0) 72%)',
        }}
      />

      {/* Rotating Islamic Geometric Star Rings */}
      <svg
        viewBox="0 0 320 320"
        className="pointer-events-none absolute h-[310px] w-[310px] sm:h-[360px] sm:w-[360px] opacity-25 anim-spin-slow"
        aria-hidden="true"
      >
        <g fill="none" stroke="#006B1B" strokeWidth="1.2">
          <rect x="65" y="65" width="190" height="190" rx="6" />
          <rect
            x="65"
            y="65"
            width="190"
            height="190"
            rx="6"
            transform="rotate(45 160 160)"
          />
          <circle cx="160" cy="160" r="142" strokeDasharray="5 8" />
        </g>
      </svg>

      <svg
        viewBox="0 0 260 260"
        className="pointer-events-none absolute h-[250px] w-[250px] sm:h-[290px] sm:w-[290px] opacity-20 anim-spin-reverse"
        aria-hidden="true"
      >
        <g fill="none" stroke="#004d14" strokeWidth="1.2">
          <circle cx="130" cy="130" r="118" strokeDasharray="2 10" />
          <polygon points="130,22 224,76 224,184 130,238 36,184 36,76" />
        </g>
      </svg>

      {/* Main Circular Calligraphy Logo on Transparent App-Color Background */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative flex h-44 w-44 sm:h-52 sm:w-52 items-center justify-center rounded-full bg-white/45 shadow-[0_20px_50px_rgba(0,107,27,0.16)] ring-2 ring-white/80 backdrop-blur-md overflow-hidden anim-float-logo">
          <img
            src="/assets/logo-green.png"
            alt="شعار القرآن الكريم"
            className="h-36 w-36 sm:h-44 sm:w-44 object-contain drop-shadow-[0_6px_12px_rgba(0,107,27,0.18)]"
          />
          {/* Shimmer sweep across logo */}
          <div
            className="pointer-events-none absolute inset-0 w-1/2 anim-shimmer"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)',
            }}
          />
        </div>

        {/* Titles */}
        <h1 className="mt-7 text-3xl sm:text-4xl font-extrabold text-[#004d14] tracking-tight anim-fade-up">
          القرآن الكريم
        </h1>
        <p
          className="mt-2 text-sm sm:text-base font-semibold text-[#006B1B] opacity-0 anim-fade-up"
          style={{ animationDelay: '0.2s' }}
        >
          بالروايات العشرين • ومتن الشاطبية • والقبلة
        </p>

        {/* Smooth Progress Bar */}
        <div
          className="mt-8 w-52 sm:w-60 h-2 rounded-full bg-white/70 border border-[#006B1B]/15 overflow-hidden shadow-inner opacity-0 anim-fade-up"
          style={{ animationDelay: '0.35s' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #005a1b 0%, #008d2e 100%)',
            }}
          />
        </div>

        <p
          className="mt-3 text-xs font-medium text-[#004d14]/70 font-latin opacity-0 anim-fade-up"
          style={{ animationDelay: '0.45s' }}
        >
          20 Riwayat · 15 Hafs Reciters · Offline Ready
        </p>
      </div>

      {/* Skip button for instant access */}
      <button
        onClick={() => {
          setExiting(true);
          window.setTimeout(onFinish, 320);
        }}
        className="absolute bottom-8 z-10 rounded-full bg-white/60 px-5 py-2 text-xs font-bold text-[#006B1B] backdrop-blur hover:bg-white/90 transition"
      >
        دخول مباشر
      </button>
    </div>
  );
};
