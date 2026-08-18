import { useEffect, useState } from 'react';

function getRemaining(endTime) {
  const diff = Math.max(0, endTime - Date.now());
  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diff % (1000 * 60)) / 1000);
  return { diff, h, m, s };
}

const pad = (n) => String(n).padStart(2, '0');

export default function CountdownTimer({ endTime, compact = false }) {
  const [remaining, setRemaining] = useState(() => getRemaining(endTime));

  useEffect(() => {
    const id = setInterval(() => setRemaining(getRemaining(endTime)), 1000);
    return () => clearInterval(id);
  }, [endTime]);

  if (remaining.diff <= 0) {
    return <span className="tc-countdown tc-countdown--over">Deal ended</span>;
  }

  return (
    <div className={`tc-countdown ${compact ? 'tc-countdown--compact' : ''}`}>
      <span className="tc-countdown__label">⚡ Hurry to book</span>
      <span className="tc-countdown__digits">
        {remaining.h > 0 && <><span>{pad(remaining.h)}</span><em>:</em></>}
        <span>{pad(remaining.m)}</span><em>:</em><span>{pad(remaining.s)}</span>
      </span>
    </div>
  );
}
