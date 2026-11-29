"use client";
import { useInvite } from "@/lib/store";
import { SCENES } from "@/lib/timeline";

/**
 * Reduced-motion / low-GPU backdrop. A fixed, layered SVG painting (sunrise over the
 * Sahyadri and the fort) whose palette shifts per section via CSS. No WebGL at all.
 */
export function Static2D() {
  const active = useInvite((s) => s.activeIndex);
  return (
    <div className="backdrop-2d" data-scene={SCENES[active]?.id ?? "fort"} aria-hidden>
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sky2d" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--sky-top)" /><stop offset="0.7" stopColor="var(--sky-horizon)" />
          </linearGradient>
          <radialGradient id="sun2d" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff3c4" /><stop offset="0.4" stopColor="#ffb347" stopOpacity="0.8" /><stop offset="1" stopColor="#ff7722" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#sky2d)" />
        <circle className="sun2d" cx="600" cy="470" r="220" fill="url(#sun2d)" />
        <path d="M0 560 L120 500 L220 520 L300 470 L420 500 L520 450 L640 480 L760 440 L880 490 L1000 460 L1200 520 V800 H0 Z" fill="var(--ridge-far)" />
        <path d="M0 620 L160 560 L260 590 L380 540 L470 560 L540 520 L600 500 L660 520 L760 560 L900 540 L1040 590 L1200 560 V800 H0 Z" fill="var(--ridge-mid)" />
        {/* fort on the central hill */}
        <g fill="var(--ridge-near)">
          <path d="M380 800 L470 600 L520 560 H680 L730 600 L820 800 Z" />
          <rect x="500" y="520" width="200" height="50" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={500 + i * 20} y="508" width="10" height="14" />)}
          <rect x="480" y="500" width="40" height="70" rx="18" /><rect x="680" y="500" width="40" height="70" rx="18" />
          <rect x="598" y="430" width="4" height="90" />
          <path d="M602 432 L660 446 L640 455 L660 466 L602 470 Z" fill="#FF7722" />
        </g>
      </svg>
    </div>
  );
}
