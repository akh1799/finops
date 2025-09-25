import type { FinopsEvent } from "./index";

interface CorrelateInput {
  aws: FinopsEvent[];
  datadog: FinopsEvent[];
  github: FinopsEvent[];
}

export function correlateEventsIntoTimeline(
  { aws, datadog, github }: CorrelateInput
): { timeline: FinopsEvent[]; summary: string } {
  const events = [...aws, ...datadog, ...github].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  // Heuristic: mark critical if we see a big cost spike followed by infra scale-up
  let summary = "";
  const hasAwsSpike = aws.some(e => (e.severity === 'warning' || e.severity === 'critical') && (e.costImpactUsd ?? 0) > 100);
  const hasDatadogScale = datadog.some(e => /scale|replica|autoscal/i.test(e.title + ' ' + (e.details || '')));
  const recentCommit = github[github.length - 1];

  if (hasAwsSpike && hasDatadogScale && recentCommit) {
    summary = `Cost anomaly likely linked to deployment ${recentCommit.title}. Infra scaled after deploy; investigate feature flags and concurrency.`;
  } else if (hasAwsSpike) {
    summary = "Detected cost anomaly; limited corroborating signals available.";
  } else {
    summary = "No clear cost anomalies detected in the selected window.";
  }

  // Assign severity defaults
  const withSeverity = events.map(e => ({
    ...e,
    severity: e.severity || (e.source === 'aws' && e.costImpactUsd && e.costImpactUsd > 200 ? 'critical' : 'info')
  }));

  return { timeline: withSeverity, summary };
}


