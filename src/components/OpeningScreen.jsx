import { useState, useRef } from 'react';

const SPARK_COLORS = ['#ecd39d', '#ffffff', '#f1c76d', '#ff8fa0'];

function spawnBurst(layer, cx, cy, count, minDist, maxDist, minSize, maxSize) {
  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const dist = minDist + Math.random() * (maxDist - minDist);
    const size = minSize + Math.random() * (maxSize - minSize);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];

    spark.style.left = `${cx}px`;
    spark.style.top = `${cy}px`;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.background = color;
    spark.style.color = color;

    layer.appendChild(spark);

    const anim = spark.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.15)`,
          opacity: 0,
        },
      ],
      {
        duration: 620 + Math.random() * 480,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'forwards',
      }
    );
    anim.onfinish = () => spark.remove();
  }
}

export default function OpeningScreen({ onOpened }) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'opening' | 'hidden'
  const crackerLayerRef = useRef(null);

  const handleOpen = () => {
    if (phase !== 'idle') return;
    setPhase('opening');

    onOpened?.startMusic?.();

    window.setTimeout(() => {
      const layer = crackerLayerRef.current;
      if (layer) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight * 0.28;
        spawnBurst(layer, cx, cy, 84, 70, 260, 4, 9);

        for (let b = 0; b < 8; b += 1) {
          window.setTimeout(() => {
            const mx = cx + (Math.random() - 0.5) * window.innerWidth * 0.65;
            const my = cy + (Math.random() - 0.5) * window.innerHeight * 0.35;
            spawnBurst(layer, mx, my, 24, 30, 130, 3, 6);
          }, b * 70);
        }
      }
    }, 520);

    window.setTimeout(() => {
      setPhase('hidden');
      onOpened?.completeOpen?.();
    }, 1180);
  };

  return (
    <>
      <div
        id="openScreen"
        className={`open-screen${phase === 'opening' ? ' opening' : ''}${
          phase === 'hidden' ? ' hide' : ''
        }`}
      >
        <video
          className="open-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          src="https://aahvan.online/_asset/c2Frc2hpLXlhc2g/assets/open.mp4"
        />
        <div className="open-om" aria-hidden="true">
          ॐ
        </div>
        <div className="open-box">
          <div className="open-text">
            <div className="open-kicker">NAMKARAN CEREMONY</div>
            <div className="open-names">
              Pratibha &amp; Diptesh
              <span>blessed with a baby girl</span>
            </div>
            <div className="open-sub">Uniyal Family Cordially Invites You</div>
          </div>
          <button
            id="openBtn"
            type="button"
            className={`btn btn-primary${phase !== 'idle' ? ' blast' : ''}`}
            onClick={handleOpen}
          >
            Open Invitation ✨
          </button>
        </div>
      </div>
      <div ref={crackerLayerRef} className="cracker-layer" aria-hidden="true" />
    </>
  );
}
