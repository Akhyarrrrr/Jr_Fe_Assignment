import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export default function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`motion-card rounded-lg border border-slate-200 bg-white/95 p-5 shadow-sm shadow-cyan-950/5 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-black/20 ${className}`}
    >
      {children}
    </div>
  );
}
