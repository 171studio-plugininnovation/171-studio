import React, { forwardRef, useId } from 'react';
import { cn } from '../../lib/utils';

export interface StudioInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  telemetryBadge?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const StudioInput = forwardRef<HTMLInputElement, StudioInputProps>(
  ({ className, label, helperText, error, telemetryBadge, leftIcon, rightIcon, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full space-y-1.5 text-left">
        {(label || telemetryBadge) && (
          <div className="flex items-center justify-between">
            {label && (
              <label htmlFor={inputId} className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#EDEDEB]">
                {label}
              </label>
            )}
            {telemetryBadge && (
              <span className="font-mono text-[9px] uppercase tracking-widest text-[#888885] bg-[#141414] px-1.5 py-0.5 rounded-sm border border-white/[0.12]">
                {telemetryBadge}
              </span>
            )}
          </div>
        )}

        <div className="relative group">
          {leftIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888885] group-focus-within:text-[#FF4D00] transition-colors pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            className={cn(
              'h-11 w-full rounded-sm bg-[#0A0A0A] text-[#EDEDEB] placeholder:text-[#888885]/60',
              'border border-white/[0.12] font-sans text-sm tracking-wide px-3.5 shadow-inner',
              'transition-all duration-200 outline-none',
              leftIcon ? 'pl-10' : 'pl-3.5',
              rightIcon ? 'pr-10' : 'pr-3.5',
              'focus:border-[#FF4D00] focus:ring-1 focus:ring-[#FF4D00]/70 focus:shadow-[0_0_18px_rgba(255,77,0,0.18)] focus:bg-[#141414]',
              error && 'border-red-500/80 focus:border-red-400 focus:ring-red-400/80 focus:shadow-[0_0_16px_rgba(239,68,68,0.25)]',
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#888885] group-focus-within:text-[#FF4D00] transition-colors pointer-events-none flex items-center justify-center">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="font-mono text-[11px] text-red-400 flex items-center gap-1.5 mt-1">
            <span className="inline-block h-1 w-1 rounded-full bg-red-500 animate-ping" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="font-mono text-[10px] text-[#888885] mt-1">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

StudioInput.displayName = 'StudioInput';
