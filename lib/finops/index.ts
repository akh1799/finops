import { fetchAwsCostEvents } from "./providers/aws";
import { fetchDatadogSignals } from "./providers/datadog";
import { fetchGithubCommits } from "./providers/github";
import { correlateEventsIntoTimeline } from "./pipeline";
import { generateFinopsAnalysis } from "./ai";

export interface BuildTimelineInput {
  config?: Record<string, unknown>;
  mock?: boolean;
}

export async function buildFinopsTimeline(
  { config, mock }: BuildTimelineInput
) {
  if (mock) {
    const now = new Date();
    const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000).toISOString();
    const mockAws = [
      { id: 'aws-1', timestamp: minutesAgo(90), source: 'aws' as const, title: 'Cost spike: EC2 us-east-1', details: 'Daily cost +85% vs baseline for m6i.2xlarge ASG', costImpactUsd: 240.12, severity: 'warning' as const },
    ] satisfies FinopsEvent[];
    const mockDatadog = [
      { id: 'dd-1', timestamp: minutesAgo(88), source: 'datadog' as const, title: 'CPU saturation alert', details: 'service=api error_rate=3.2% p95=1.3s' },
      { id: 'dd-2', timestamp: minutesAgo(70), source: 'datadog' as const, title: 'Autoscaling increased replicas', details: 'HPA api from 6 -> 18 replicas' },
    ] satisfies FinopsEvent[];
    const mockGithub = [
      { id: 'gh-1', timestamp: minutesAgo(95), source: 'github' as const, title: 'Deploy commit abcd123', details: 'feat(api): enable feature flag X; bump concurrency' },
    ] satisfies FinopsEvent[];
    const { timeline, summary } = correlateEventsIntoTimeline({
      aws: mockAws,
      datadog: mockDatadog,
      github: mockGithub,
    });
    const ai = await generateFinopsAnalysis(timeline);
    return { timeline, summary, ai };
  }

  const [aws, datadog, github] = await Promise.all([
    fetchAwsCostEvents(config),
    fetchDatadogSignals(config),
    fetchGithubCommits(config),
  ]);

  const { timeline, summary } = correlateEventsIntoTimeline({ aws, datadog, github });
  const ai = await generateFinopsAnalysis(timeline);
  return { timeline, summary, ai };
}

export type FinopsEvent = {
  id: string;
  timestamp: string;
  source: 'aws' | 'datadog' | 'github' | 'system';
  title: string;
  details?: string;
  costImpactUsd?: number;
  severity?: 'info' | 'warning' | 'critical';
};


