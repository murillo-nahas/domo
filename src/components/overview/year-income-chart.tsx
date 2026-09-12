import { useId, useLayoutEffect, useRef, useState } from 'react';

type Point = {
  x: number;
  y: number;
};

type YearIncomeChartProps = {
  values: number[];
  tone?: 'accent' | 'success';
  label?: string;
};

function smoothLine(points: Point[]) {
  const first = points[0];

  if (!first) {
    return '';
  }

  if (points.length === 1) {
    return `M ${first.x} ${first.y}`;
  }

  const lastIndex = points.length - 1;
  const deltaX: number[] = [];
  const slope: number[] = [];

  for (let index = 0; index < lastIndex; index++) {
    const current = points[index];
    const next = points[index + 1];

    if (!current || !next) {
      continue;
    }

    const run = next.x - current.x;
    deltaX.push(run);
    slope.push(run === 0 ? 0 : (next.y - current.y) / run);
  }

  const tangent = points.map((_, index) => {
    if (index === 0) {
      return slope[0] ?? 0;
    }

    if (index === lastIndex) {
      return slope[index - 1] ?? 0;
    }

    const previous = slope[index - 1] ?? 0;
    const next = slope[index] ?? 0;

    if (previous === 0 || next === 0 || previous * next < 0) {
      return 0;
    }

    return (previous + next) / 2;
  });

  for (let index = 0; index < lastIndex; index++) {
    const currentSlope = slope[index];

    if (currentSlope === undefined || currentSlope === 0) {
      tangent[index] = 0;
      tangent[index + 1] = 0;
      continue;
    }

    const start = (tangent[index] ?? 0) / currentSlope;
    const end = (tangent[index + 1] ?? 0) / currentSlope;
    const magnitude = Math.hypot(start, end);

    if (magnitude > 3) {
      const scale = 3 / magnitude;
      tangent[index] = scale * start * currentSlope;
      tangent[index + 1] = scale * end * currentSlope;
    }
  }

  let path = `M ${first.x} ${first.y}`;

  for (let index = 0; index < lastIndex; index++) {
    const current = points[index];
    const next = points[index + 1];
    const run = deltaX[index];

    if (!current || !next || run === undefined) {
      continue;
    }

    path += ` C ${current.x + run / 3} ${current.y + ((tangent[index] ?? 0) * run) / 3}, ${next.x - run / 3} ${next.y - ((tangent[index + 1] ?? 0) * run) / 3}, ${next.x} ${next.y}`;
  }

  return path;
}

function lastDrawnDot(values: number[]) {
  for (let index = values.length - 1; index >= 0; index--) {
    if ((values[index] ?? 0) > 0) {
      return index;
    }
  }

  return -1;
}

export function YearIncomeChart({
  values,
  tone = 'accent',
  label = 'Recebimentos no ano',
}: YearIncomeChartProps) {
  const uid = useId().replaceAll(':', '');
  const fillId = `chart-fill-${uid}`;
  const blurId = `chart-blur-${uid}`;
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const stroke =
    tone === 'success' ? 'var(--color-success)' : 'var(--color-accent)';
  const dot = tone === 'success' ? 'border-success' : 'border-accent';
  const count = Math.max(values.length, 1);
  const max = Math.max(...values, 1);
  const width = size.width;
  const height = size.height;
  const padX = 8;
  const top = 22;
  const bottom = Math.max(height - 18, top + 8);
  const span = Math.max(count - 1, 1);
  const points = values.map((value, index) => ({
    x: padX + (index / span) * Math.max(width - padX * 2, 0),
    y: top + (1 - value / max) * (bottom - top),
  }));
  const line = width > 0 ? smoothLine(points) : '';
  const dotUntil = lastDrawnDot(values);
  const fillUntil = Math.min(dotUntil + 1, points.length - 1);
  const fillPoints = points.slice(0, fillUntil + 1);
  const fillLine = width > 0 ? smoothLine(fillPoints) : '';
  const fillStart = fillPoints[0];
  const fillEnd = fillPoints[fillPoints.length - 1];
  const area =
    fillStart && fillEnd && fillLine
      ? `${fillLine} L ${fillEnd.x} ${bottom} L ${fillStart.x} ${bottom} Z`
      : '';

  useLayoutEffect(() => {
    const node = frame.current;

    if (!node) {
      return;
    }

    const sync = () => {
      setSize({
        width: node.clientWidth,
        height: node.clientHeight,
      });
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="relative h-40 sm:h-52">
      {width > 0 ? (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="absolute inset-0 overflow-visible"
          role="img"
          aria-label={label}
        >
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.2" />
              <stop offset="42%" stopColor={stroke} stopOpacity="0.08" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0" />
            </linearGradient>
            <filter id={blurId} x="-6%" y="-18%" width="112%" height="140%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="8" />
            </filter>
          </defs>
          {area ? (
            <path
              d={area}
              fill={stroke}
              opacity="0.14"
              filter={`url(#${blurId})`}
            />
          ) : undefined}
          {area ? <path d={area} fill={`url(#${fillId})`} /> : undefined}
          {line ? (
            <path
              d={line}
              fill="none"
              stroke={stroke}
              strokeWidth="2.75"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : undefined}
        </svg>
      ) : undefined}
      <div className="absolute inset-0">
        {values.map((_, index) => {
          if (index > dotUntil) {
            return undefined;
          }

          const point = points[index];

          if (!point || width <= 0) {
            return undefined;
          }

          return (
            <span
              key={index}
              className={`absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] bg-white ${dot}`}
              style={{
                left: `${(point.x / width) * 100}%`,
                top: `${(point.y / height) * 100}%`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
