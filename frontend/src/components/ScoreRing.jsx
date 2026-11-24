import { useEffect, useState } from "react";

export default function ScoreRing({ score = 0, bucket, size = 128 }) {
  // Rule from PDF: score is never shown above 95
  const clampedScore = Math.min(95, Math.max(0, Math.round(score)));

  // Animate the fill over 800ms
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 800;

    let animId;
    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * clampedScore));
      if (progress < 1) {
        animId = requestAnimationFrame(frame);
      }
    }
    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [clampedScore]);

  const color =
    bucket === "High credibility" ? "var(--pass)" :
    bucket === "Needs review" ? "var(--partial)" :
    bucket === "High risk" ? "var(--fail)" : "var(--accent)";

  const strokeWidth = 10;
  const radius = (size / 2) - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - animatedScore / 100);

  return (
    <div
      className="relative shrink-0 flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Score ${clampedScore} out of 100`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.1s linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="font-mono text-3xl font-semibold leading-none text-ink">
          {animatedScore}
        </span>
        <span className="font-mono text-[11px] text-muted mt-1">/ 100</span>
      </div>
    </div>
  );
}
