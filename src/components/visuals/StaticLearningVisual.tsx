const orbitLabels = [
  { label: 'PENTEST', className: 'left-[50%] top-[12%] border-cyan-soft/22 text-cyan-soft/78' },
  { label: 'DEFENSE', className: 'left-[76%] top-[62%] border-cyan-soft/18 text-white/68' },
  { label: 'AUDIT', className: 'left-[24%] top-[62%] border-violet-soft/20 text-violet-soft/76' },
];

export function StaticSecurityVisual() {
  return (
    <div className="absolute inset-0 z-0 grid place-items-center p-5 pt-16" aria-hidden="true">
      <div className="relative grid aspect-square w-full max-w-[480px] place-items-center">
        <div className="absolute inset-[6%] rounded-full border border-cyan-soft/14" />
        <div className="absolute inset-[17%] rounded-full border border-dashed border-white/10" />
        <div className="absolute inset-[28%] rounded-full border border-violet-soft/14" />
        <div className="absolute left-[22%] top-[50%] h-px w-[56%] bg-gradient-to-r from-transparent via-cyan-soft/36 to-transparent" />
        <div className="absolute left-[27%] top-[34%] h-px w-[46%] rotate-[28deg] bg-gradient-to-r from-transparent via-violet-soft/25 to-transparent" />
        <div className="static-lock">
          <div className="static-lock__shackle" />
          <div className="static-lock__body">
            <div className="static-lock__core" />
            <div className="static-lock__keyhole" />
          </div>
        </div>
        {orbitLabels.map((item) => (
          <span
            key={item.label}
            className={`absolute -translate-x-1/2 -translate-y-1/2 border bg-ink-950/86 px-3 py-2 text-[0.64rem] font-semibold uppercase tracking-[0.16em] ${item.className}`}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
