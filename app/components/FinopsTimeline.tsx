'use client';

import { clsx } from 'clsx';

export interface TimelineEvent {
  id: string;
  timestamp: string; // ISO string
  source: 'aws' | 'datadog' | 'github' | 'system';
  title: string;
  details?: string;
  costImpactUsd?: number;
  severity?: 'info' | 'warning' | 'critical';
}

export function FinopsTimeline({ events }: { events: TimelineEvent[] }) {
  const sorted = [...events].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return (
    <div className="space-y-3">
      {sorted.map((ev) => (
        <div
          key={ev.id}
          className={clsx(
            'border rounded p-3',
            ev.severity === 'critical' && 'border-red-500 bg-red-50',
            ev.severity === 'warning' && 'border-yellow-400 bg-yellow-50',
            (!ev.severity || ev.severity === 'info') && 'border-gray-200 bg-white'
          )}
        >
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">
              [{ev.source.toUpperCase()}] {ev.title}
            </div>
            <div className="text-xs text-gray-500">
              {new Date(ev.timestamp).toLocaleString()}
            </div>
          </div>
          {ev.details && (
            <p className="text-sm mt-1 whitespace-pre-wrap">{ev.details}</p>
          )}
          {typeof ev.costImpactUsd === 'number' && (
            <div className="text-xs mt-2 text-gray-600">
              Estimated cost impact: ${ev.costImpactUsd.toFixed(2)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}


