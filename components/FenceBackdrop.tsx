import type { ReactNode } from 'react';

function Mark({
  className,
  label,
  children,
}: {
  className: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className={`absolute ${className}`}>
      <div style={{ maskImage: 'radial-gradient(ellipse at center, black 46%, transparent 78%)' }}>{children}</div>
      <p className="mt-1 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-current opacity-80">
        {label}
      </p>
    </div>
  );
}

function PressureTreated() {
  const boards = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg viewBox="0 0 280 168" className="h-auto w-full" fill="none" aria-hidden>
      <rect x="6" y="18" width="16" height="142" rx="2" fill="currentColor" opacity="0.55" />
      <rect x="258" y="18" width="16" height="142" rx="2" fill="currentColor" opacity="0.55" />
      <rect x="14" y="28" width="252" height="7" rx="2" fill="currentColor" opacity="0.4" />
      {boards.map((i) => (
        <rect key={i} x={28 + i * 34} y="36" width="26" height="112" rx="1.5" fill="currentColor" opacity={0.55 + (i % 2) * 0.2} />
      ))}
      <rect x="14" y="140" width="252" height="6" rx="2" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

function Pvc() {
  const panels = [0, 1, 2, 3, 4];
  return (
    <svg viewBox="0 0 280 168" className="h-auto w-full" fill="none" aria-hidden>
      <rect x="18" y="22" width="244" height="14" rx="7" fill="currentColor" opacity="0.55" />
      {panels.map((i) => (
        <rect key={i} x={22 + i * 48} y="36" width="46" height="112" rx="2" fill="currentColor" opacity="0.5" />
      ))}
      <rect x="18" y="146" width="244" height="8" rx="3" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

function ShadowBox() {
  const count = 7;
  return (
    <svg viewBox="0 0 280 168" className="h-auto w-full" fill="none" aria-hidden>
      <rect x="8" y="16" width="14" height="140" rx="2" fill="currentColor" opacity="0.45" />
      <rect x="258" y="16" width="14" height="140" rx="2" fill="currentColor" opacity="0.45" />
      <rect x="16" y="30" width="248" height="6" rx="2" fill="currentColor" opacity="0.35" />
      {Array.from({ length: count }, (_, i) => (
        <rect key={`b${i}`} x={30 + i * 32} y="40" width="18" height="104" rx="1" fill="currentColor" opacity="0.38" />
      ))}
      {Array.from({ length: count }, (_, i) => (
        <rect key={`f${i}`} x={44 + i * 32} y="40" width="18" height="104" rx="1" fill="currentColor" opacity="0.72" />
      ))}
    </svg>
  );
}

function Hybrid() {
  const slats = [0, 1, 2, 3, 4, 5];
  return (
    <svg viewBox="0 0 280 168" className="h-auto w-full" fill="none" aria-hidden>
      <rect x="16" y="20" width="14" height="132" rx="2" fill="currentColor" opacity="0.55" />
      <rect x="250" y="20" width="14" height="132" rx="2" fill="currentColor" opacity="0.55" />
      <rect x="16" y="20" width="248" height="10" rx="2" fill="currentColor" opacity="0.45" />
      <rect x="16" y="142" width="248" height="10" rx="2" fill="currentColor" opacity="0.45" />
      {slats.map((i) => (
        <rect key={i} x="40" y={40 + i * 16} width="200" height="9" rx="1.5" fill="currentColor" opacity={0.5 + (i % 2) * 0.25} />
      ))}
    </svg>
  );
}

function ChainLink() {
  return (
    <svg viewBox="0 0 280 168" className="h-auto w-full" fill="none" aria-hidden>
      <defs>
        <pattern id="qmf-chain" width="18" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 16 L9 0 L18 16 L9 32 Z" stroke="currentColor" strokeWidth="1.15" opacity="0.7" />
        </pattern>
      </defs>
      <rect x="10" y="18" width="12" height="138" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="258" y="18" width="12" height="138" rx="2" fill="currentColor" opacity="0.4" />
      <rect x="10" y="22" width="260" height="6" rx="2" fill="currentColor" opacity="0.45" />
      <rect x="24" y="30" width="232" height="112" fill="url(#qmf-chain)" />
      <rect x="10" y="142" width="260" height="5" rx="2" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

export function FenceBackdrop({ sparse = false }: { sparse?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      <Mark className="left-[-2rem] top-28 w-[18rem] -rotate-6 text-sky-600/80 sm:w-[24rem]" label="Chain link">
        <ChainLink />
      </Mark>
      <Mark className="right-[-1rem] top-[34rem] w-[17rem] rotate-3 text-amber-800/75 sm:w-[22rem]" label="Pressure treated">
        <PressureTreated />
      </Mark>
      {!sparse && (
        <>
          <Mark className="left-[-1rem] top-[78rem] w-[17rem] -rotate-2 text-sky-700/75 sm:w-[22rem]" label="PVC">
            <Pvc />
          </Mark>
          <Mark className="right-[-1rem] top-[118rem] w-[18rem] rotate-2 text-indigo-600/70 sm:w-[23rem]" label="Shadow box">
            <ShadowBox />
          </Mark>
          <Mark className="left-[-2rem] top-[162rem] w-[18rem] -rotate-3 text-indigo-500/70 sm:w-[24rem]" label="Hybrid">
            <Hybrid />
          </Mark>
        </>
      )}
    </div>
  );
}
