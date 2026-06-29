import React from 'react';

type BadgeVariant =
  | 'active' |'draft' |'conflict' |'published' |'neutral' |'warning';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  active: 'bg-green-100 text-green-700 border border-green-200',
  draft: 'bg-amber-100 text-amber-700 border border-amber-200',
  conflict: 'bg-red-100 text-red-700 border border-red-200',
  published: 'bg-sky-100 text-sky-700 border border-sky-200',
  neutral: 'bg-muted text-muted-foreground border border-border',
  warning: 'bg-orange-100 text-orange-700 border border-orange-200',
};

export default function Badge({ variant, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`badge-base ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}