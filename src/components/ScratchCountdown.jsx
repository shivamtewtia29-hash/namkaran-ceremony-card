import { useEffect, useRef, useState } from 'react';

const TARGET_DATE = new Date('2026-12-13T12:00:00+05:30').getTime();

function computeRemaining() {
  const distance = TARGET_DATE - Date.now();
  if (distance <= 0) {
    return { ended: true, days: '00', hours: '00', mins: '00', secs: '00' };
  }
  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((distance / (1000 * 60)) % 60);
  const secs = Math.floor((distance / 1000) % 60);
  return {
    ended: false,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  };
}

export default function ScratchCountdown() {
  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [remaining, setRemaining] = useState(computeRemaining);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(computeRemaining());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card || revealed) return;

    const paintFoil = () => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = Math.round(rect.width);
      canvas.height = Math.round(rect.height);

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;

      // Metallic gold foil gradient
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#f7df96');
      grad.addColorStop(0.32, '#d8aa3d');
      grad.addColorStop(0.68, '#a87316');
      grad.addColorStop(1, '#f1d889');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 26 translucent bokeh circles
      for (let i = 0; i < 26; i += 1) {
        ctx.beginPath();
        const bx = Math.random() * w;
        const by = Math.random() * h;
        const br = 8 + Math.random() * 26;
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 249, 224, ${0.08 + Math.random() * 0.12})`;
        ctx.fill();
      }

      // Diagonal white shimmer stripes
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 14;
      for (let x = -h; x < w + h; x += 38) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 0.7, h);
        ctx.stroke();
      }
      ctx.restore();

      // Subtle noise dots
      for (let i = 0; i < 160; i += 1) {
        ctx.fillStyle = `rgba(111, 74, 15, ${Math.random() * 0.16})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }

      // Prompt text
      ctx.fillStyle = '#533208';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 13px "Poppins", "Inter", sans-serif';
      ctx.fillText('SCRATCH TO REVEAL', w / 2, h / 2 - 11);
      ctx.font = '600 12px "Poppins", "Inter", sans-serif';
      ctx.fillText('THE NAMKARAN DATE', w / 2, h / 2 + 12);
    };

    paintFoil();
    window.addEventListener('resize', paintFoil);
    return () => window.removeEventListener('resize', paintFoil);
  }, [revealed]);

  const checkClearedPercent = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    const step = 16;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * step) {
      total += 1;
      if (data[i] < 128) cleared += 1;
    }
    if (total > 0 && cleared / total >= 0.3) {
      setRevealed(true);
    }
  };

  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const scratchAt = (pos) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 68;
    ctx.beginPath();
    if (lastPosRef.current) {
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(pos.x, pos.y);
    } else {
      ctx.arc(pos.x, pos.y, 34, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.fill();
    ctx.restore();

    lastPosRef.current = pos;
  };

  const handlePointerDown = (e) => {
    if (revealed) return;
    isDrawingRef.current = true;
    lastPosRef.current = null;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scratchAt(getPointerPos(e));
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || revealed) return;
    scratchAt(getPointerPos(e));
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPosRef.current = null;
    checkClearedPercent();
  };

  return (
    <div>
      <div id="scratchDate" ref={cardRef} className="scratch-card">
        <div className="scratch-revealed">
          <span>NAMKARAN COUNTDOWN</span>
          <strong>Dec 13, 2026</strong>
          <small>Sunday • 12:00 PM (Noon) at Sanjay Nagar, Ghaziabad</small>
        </div>
        <canvas
          id="scratchCanvas"
          ref={canvasRef}
          className={`scratch-canvas${revealed ? ' cleared' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {!remaining.ended ? (
        <div
          id="countdown"
          className={`countdown${revealed ? '' : ' countdown-locked'}`}
        >
          <div className="count-box">
            <b>{remaining.days}</b>
            <span>Days</span>
          </div>
          <div className="count-box">
            <b>{remaining.hours}</b>
            <span>Hours</span>
          </div>
          <div className="count-box">
            <b>{remaining.mins}</b>
            <span>Mins</span>
          </div>
          <div className="count-box">
            <b>{remaining.secs}</b>
            <span>Secs</span>
          </div>
        </div>
      ) : (
        <div
          id="countdownEnded"
          className="countdown-ended"
          style={{ display: revealed ? 'block' : 'none' }}
        >
          <strong>Blessed With a Sacred Name</strong>
          <span>
            Pratibha &amp; Diptesh&apos;s daughter is showered with love,
            blessings, and lifelong joy.
          </span>
        </div>
      )}
    </div>
  );
}
