import React from 'react';

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  rightSlot,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[#D9E0D5] pb-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#174B32]">
          {eyebrow}
        </div>
        <h1 className="mt-0.5 text-xl font-bold tracking-tight text-[#123D28] sm:text-2xl">
          {title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-[#526058]">{subtitle}</p>
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
    </div>
  );
}

export type StatusTone = 'ok' | 'olive' | 'warn' | 'risk' | 'neutral';

export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: StatusTone;
}) {
  const styles: Record<StatusTone, string> = {
    ok: 'bg-[#123D28] text-white border-[#123D28]',
    olive: 'bg-[#EAF2D9] text-[#123D28] border-[#C5D89B]',
    warn: 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]',
    risk: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
    neutral: 'bg-[#F7F8F5] text-[#526058] border-[#D9E0D5]',
  };
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${styles[tone]}`}
    >
      {label}
    </span>
  );
}

export function Panel({
  title,
  subtitle,
  headerRight,
  children,
  className = '',
}: {
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[4px] border border-[#D9E0D5] bg-white ${className}`}
    >
      {(title || headerRight) && (
        <div className="flex flex-col gap-2 border-b border-[#E7ECE4] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {title && (
              <h2 className="text-sm font-bold tracking-tight text-[#123D28]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#526058]">{subtitle}</p>
            )}
          </div>
          {headerRight && <div className="flex items-center gap-2">{headerRight}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function MetricCell({
  label,
  value,
  meta,
  tone = 'default',
}: {
  label: string;
  value: string;
  meta?: string;
  tone?: 'default' | 'forest' | 'warn' | 'risk';
}) {
  const valueTone =
    tone === 'risk'
      ? 'text-[#B42318]'
      : tone === 'warn'
      ? 'text-[#B54708]'
      : tone === 'forest'
      ? 'text-[#123D28]'
      : 'text-[#18221D]';

  return (
    <div className="rounded-[4px] border border-[#D9E0D5] bg-white px-3.5 py-3">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#526058]">
        {label}
      </div>
      <div className={`mt-1 text-xl font-bold tabular-nums ${valueTone}`}>
        {value}
      </div>
      {meta && <div className="mt-0.5 text-xs text-[#526058]">{meta}</div>}
    </div>
  );
}

export function IllustrativeTag({
  text = 'Illustrative Simulation',
}: {
  text?: string;
}) {
  return (
    <span className="inline-flex items-center rounded-[4px] border border-[#C5D89B] bg-[#EAF2D9] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#174B32]">
      {text}
    </span>
  );
}
