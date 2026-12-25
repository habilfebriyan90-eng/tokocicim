import React, { useEffect } from 'react';

const FLOATING_ITEMS: {
  emoji: string;
  top: string;
  left: string;
  size: string;
  anim: 'emoji-float' | 'emoji-bounce' | 'emoji-spin';
  delay: string;
  duration: string;
  opacity: string;
}[] = [
  { emoji: '🎀', top: '8%', left: '4%', size: 'text-2xl sm:text-3xl', anim: 'emoji-float', delay: '0s', duration: '7s', opacity: 'opacity-70' },
  { emoji: '💗', top: '16%', left: '90%', size: 'text-xl sm:text-2xl', anim: 'emoji-bounce', delay: '0.8s', duration: '4.2s', opacity: 'opacity-65' },
  { emoji: '🌟', top: '28%', left: '6%', size: 'text-xl sm:text-2xl', anim: 'emoji-spin', delay: '1.2s', duration: '12s', opacity: 'opacity-55' },
  { emoji: '🧸', top: '42%', left: '92%', size: 'text-2xl sm:text-3xl', anim: 'emoji-float', delay: '0.5s', duration: '8s', opacity: 'opacity-60' },
  { emoji: '🍓', top: '58%', left: '3%', size: 'text-2xl sm:text-3xl', anim: 'emoji-bounce', delay: '1.8s', duration: '4.6s', opacity: 'opacity-65' },
  { emoji: '✨', top: '72%', left: '89%', size: 'text-xl sm:text-2xl', anim: 'emoji-spin', delay: '0.2s', duration: '10s', opacity: 'opacity-65' },
  { emoji: '🎀', top: '86%', left: '8%', size: 'text-xl sm:text-2xl', anim: 'emoji-float', delay: '2.1s', duration: '7.5s', opacity: 'opacity-55' },
  { emoji: '💗', top: '48%', left: '82%', size: 'text-lg sm:text-xl', anim: 'emoji-bounce', delay: '1.1s', duration: '5s', opacity: 'opacity-45' },
  { emoji: '✨', top: '12%', left: '22%', size: 'text-lg sm:text-xl', anim: 'emoji-float', delay: '1.5s', duration: '6.8s', opacity: 'opacity-50' },
  { emoji: '🌟', top: '80%', left: '78%', size: 'text-xl sm:text-2xl', anim: 'emoji-bounce', delay: '0.6s', duration: '4.8s', opacity: 'opacity-55' },
];

const BURST_EMOJIS = ['💗', '💖', '💕', '✨', '🎀', '🍓'];

/**
 * Ambient floating emojis (pointer-events: none) and tap/click heart sparkles
 * that never block buttons or inputs.
 */
export const FloatingDecor: React.FC = () => {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handlePointerDown = (e: PointerEvent) => {
      // Only spawn light heart particles; never block or intercept clicks.
      const count = 6;
      const x = e.clientX;
      const y = e.clientY;
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'heart-burst-particle';
        el.setAttribute('aria-hidden', 'true');
        el.textContent = BURST_EMOJIS[Math.floor(Math.random() * BURST_EMOJIS.length)];
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const dist = 34 + Math.random() * 44;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 22;
        const rot = (Math.random() - 0.5) * 80;
        const size = 14 + Math.random() * 10;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.setProperty('--dx', `${dx}px`);
        el.style.setProperty('--dy', `${dy}px`);
        el.style.setProperty('--rot', `${rot}deg`);
        el.style.setProperty('--size', `${size}px`);
        document.body.appendChild(el);
        window.setTimeout(() => {
          el.remove();
        }, 900);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      {FLOATING_ITEMS.map((item, idx) => (
        <span
          key={idx}
          className={`absolute ${item.size} ${item.anim} ${item.opacity}`}
          style={{
            top: item.top,
            left: item.left,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
};
