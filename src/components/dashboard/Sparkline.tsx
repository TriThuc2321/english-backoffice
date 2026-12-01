import { useId } from 'react';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';

import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type SparklineProps = {
  data: number[];
  color: string;
};

const Sparkline = ({ data, color }: SparklineProps) => {
  const gradientId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const points = data.map((value, index) => ({ index, value }));

  return (
    <div className="h-10 w-full [&_.recharts-surface]:outline-none" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={!reducedMotion}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Sparkline;
