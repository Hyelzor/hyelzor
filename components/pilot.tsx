'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

// Some decoders report VP9 support but flatten its alpha channel onto black.
// Probe the transparent corner before replacing the already-visible still.
function hasAlpha(frame: HTMLVideoElement) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.drawImage(frame, 0, 0, 1, 1, 0, 0, 1, 1);
  return ctx.getImageData(0, 0, 1, 1).data[3] < 16;
}

export function Pilot() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!video.canPlayType('video/webm; codecs="vp9"')) return;
    let visible = false;
    let failed = false;
    const fallback = () => {
      failed = true;
      video.pause();
      video.removeAttribute('data-playing');
    };
    const showFrame = () => {
      if (motion.matches || failed) return;
      try {
        if (!hasAlpha(video)) return fallback();
        video.dataset.playing = 'true';
      } catch {
        fallback();
      }
    };
    const sync = () => {
      if (motion.matches) video.removeAttribute('data-playing');
      if (failed || motion.matches || document.hidden || !visible) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src')) video.src = '/art/pilot.webm';
      video.muted = true;
      video.play().catch(() => {
        if (visible && !document.hidden && !motion.matches) fallback();
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    video.addEventListener('playing', showFrame);
    video.addEventListener('error', fallback);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.removeEventListener('playing', showFrame);
      video.removeEventListener('error', fallback);
      video.pause();
    };
  }, []);

  return (
    <div className="pilot" aria-hidden="true">
      <video
        ref={ref}
        width="720"
        height="720"
        autoPlay
        muted
        playsInline
        loop
        disablePictureInPicture
        preload="none"
        poster="/art/pilot.webp"
      />
      <Image src="/art/pilot.webp" width={720} height={720} alt="" unoptimized preload />
    </div>
  );
}
