import { AlertCircle, Sparkles } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Skeleton from '../../components/ui/Skeleton';
import type { Announcement } from '../../types';

interface AnnouncementCardProps {
  announcement: Announcement;
  onSummarize: (id: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export default function AnnouncementCard({ announcement, onSummarize }: AnnouncementCardProps) {
  const { id, title, content, author, date, summary, summarizing, summaryError } = announcement;
  const hasApiKey = import.meta.env.VITE_GROQ_API_KEY;

  return (
    <Card>
      <article>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {author} on {dateFormatter.format(new Date(`${date}T00:00:00`))}
            </p>
          </div>
          {!summary && (
            <Button
              variant="secondary"
              size="sm"
              loading={summarizing}
              disabled={!hasApiKey}
              onClick={() => onSummarize(id)}
              title={!hasApiKey ? 'API key not configured' : undefined}
              className="w-full sm:w-auto sm:min-w-32"
            >
              {!summarizing && <Sparkles className="h-4 w-4" aria-hidden="true" />}
              {summarizing ? 'Summarizing' : 'Summarize'}
            </Button>
          )}
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600 dark:text-slate-300">
          {content}
        </p>

        {summarizing && (
          <div
            className="mt-4 rounded-lg border border-cyan-200 bg-cyan-50 p-4 dark:border-cyan-900 dark:bg-cyan-950/40"
            role="status"
            aria-live="polite"
            aria-label="Summary loading"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-3 w-full" />
            <Skeleton className="mt-2 h-3 w-3/4" />
          </div>
        )}

        {summary && (
          <div
            className="mt-4 rounded-lg border border-cyan-200 bg-cyan-50 p-4 dark:border-cyan-900 dark:bg-cyan-950/40"
            role="status"
            aria-live="polite"
          >
            <p className="text-xs font-semibold uppercase text-cyan-700 dark:text-cyan-300">AI summary</p>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{summary}</p>
          </div>
        )}

        {summaryError && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-4 dark:border-rose-900 dark:bg-rose-950/40">
            <div className="flex gap-2 text-sm font-medium text-rose-700 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{summaryError}</p>
            </div>
            <Button variant="ghost" size="sm" className="mt-3" onClick={() => onSummarize(id)}>
              Try Again
            </Button>
          </div>
        )}
      </article>
    </Card>
  );
}
