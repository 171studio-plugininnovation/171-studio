import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface StudioCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  telemetryCode?: string;
  showRivets?: boolean;
  isInteractive?: boolean;
  goldAccent?: boolean;
}

export const StudioCard = forwardRef<HTMLDivElement, StudioCardProps>(
  ({ className, title, telemetryCode, showRivets = true, isInteractive = false, goldAccent = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative rounded-sm border bg-[#0A0A0A] text-[#EDEDEB] overflow-hidden transition-all duration-300',
          goldAccent ? 'border-[#FF4D00]/50 shadow-[0_0_20px_rgba(255,77,0,0.12)]' : 'border-white/[0.12]',
          isInteractive && 'hover:border-[#FF4D00]/60 hover:shadow-[0_10px_35px_rgba(0,0,0,0.8),0_0_25px_rgba(255,77,0,0.16)] hover:-translate-y-0.5 cursor-pointer group',
          className
        )}
        {...props}
      >
        {/* Viti Torx di fissaggio al rack nei 4 angoli */}
        {showRivets && (
          <>
            <div className="absolute top-3 left-3 w-2 h-2 rounded-full border border-white/[0.12] bg-[#141414] pointer-events-none opacity-40 group-hover:opacity-85 transition-opacity flex items-center justify-center">
              <div className="w-1 h-0.5 bg-[#888885] rounded-full" />
            </div>
            <div className="absolute top-3 right-3 w-2 h-2 rounded-full border border-white/[0.12] bg-[#141414] pointer-events-none opacity-40 group-hover:opacity-85 transition-opacity flex items-center justify-center">
              <div className="w-1 h-0.5 bg-[#888885] rounded-full" />
            </div>
            <div className="absolute bottom-3 left-3 w-2 h-2 rounded-full border border-white/[0.12] bg-[#141414] pointer-events-none opacity-40 group-hover:opacity-85 transition-opacity flex items-center justify-center">
              <div className="w-1 h-0.5 bg-[#888885] rounded-full" />
            </div>
            <div className="absolute bottom-3 right-3 w-2 h-2 rounded-full border border-white/[0.12] bg-[#141414] pointer-events-none opacity-40 group-hover:opacity-85 transition-opacity flex items-center justify-center">
              <div className="w-1 h-0.5 bg-[#888885] rounded-full" />
            </div>
          </>
        )}

        {/* Bordo riflettente superiore */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF4D00]/40 to-transparent pointer-events-none" />

        {/* Intestazione Serigrafata Opzionale */}
        {(title || telemetryCode) && (
          <div className="flex items-center justify-between border-b border-white/[0.12] px-6 py-3.5 text-xs">
            {title && (
              <span className="font-mono text-[11px] font-bold tracking-widest uppercase text-[#EDEDEB]">
                {title}
              </span>
            )}
            {telemetryCode && (
              <span className="font-mono text-[10px] tracking-widest text-[#FF4D00] bg-[#141414] px-2 py-0.5 rounded-sm border border-white/[0.12]">
                {telemetryCode}
              </span>
            )}
          </div>
        )}

        <div className="p-6 sm:p-8">{children}</div>
      </div>
    );
  }
);

StudioCard.displayName = 'StudioCard';
