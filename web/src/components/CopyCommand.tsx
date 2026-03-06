'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyCommand({ command, className = '' }: { command: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div
      onClick={handleCopy}
      className={`relative group flex items-center justify-between gap-4 py-3 px-5 bg-[#1d1d1f]/60 hover:bg-[#1d1d1f]/80 backdrop-blur-md border border-white/10 rounded-xl transition-all duration-300 w-full cursor-pointer overflow-hidden ${className}`}
    >
      {/* Subtle glow effect behind the text */}
      <div className="absolute inset-x-0 -bottom-px h-px w-3/4 mx-auto bg-gradient-to-r from-transparent via-[#2997ff]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="flex items-center gap-3 font-mono text-[13.5px] text-[#f5f5f7] overflow-hidden relative z-10 w-full">
        <span className="text-[#a1a1a6] select-none font-bold">$</span>
        <span className="tracking-tight whitespace-nowrap overflow-hidden text-ellipsis flex-1 text-left">
          {command}
        </span>
      </div>
      <button
        aria-label="Copy command"
        className="flex-shrink-0 p-2 rounded-xl bg-white/5 text-[#a1a1a6] group-hover:text-white group-hover:bg-white/10 transition-colors relative z-10"
      >
        {copied ? (
          <Check className="w-4 h-4 text-[#30d158] drop-shadow-[0_0_8px_rgba(48,209,88,0.5)]" />
        ) : (
          <Copy className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
