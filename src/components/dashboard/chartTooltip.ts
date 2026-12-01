import type { CSSProperties } from 'react';

export const tooltipContentStyle: CSSProperties = {
  background: 'var(--overlay)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--overlay-foreground)',
  fontSize: 12,
};

// Recharts colors each item with its series fill by default, which can match the tooltip background
export const tooltipItemStyle: CSSProperties = {
  color: 'var(--overlay-foreground)',
};

export const tooltipLabelStyle: CSSProperties = {
  color: 'var(--muted)',
  marginBottom: 2,
};

// Recharts 3 makes the chart focusable, which paints the browser focus ring on click
export const chartContainerClass =
  '[&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none';
