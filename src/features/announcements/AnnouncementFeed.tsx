import { AlertCircle } from 'lucide-react';
import AnnouncementCard from './AnnouncementCard';
import useAnnouncements from './useAnnouncements';

export default function AnnouncementFeed() {
  const { announcements, summarize } = useAnnouncements();
  const hasApiKey = import.meta.env.VITE_GROQ_API_KEY;

  const sorted = [...announcements].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return (
    <div className="space-y-4">
      {!hasApiKey && (
        <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Add <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-900">VITE_GROQ_API_KEY</code> in
            <code className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs dark:bg-amber-900">.env</code> to enable AI summaries.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {sorted.map((ann) => (
          <AnnouncementCard
            key={ann.id}
            announcement={ann}
            onSummarize={summarize}
          />
        ))}
      </div>
    </div>
  );
}
