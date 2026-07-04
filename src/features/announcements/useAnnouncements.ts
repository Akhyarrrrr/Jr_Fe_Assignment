import { useState, useCallback } from 'react';
import type { Announcement } from '../../types';
import announcementsData from '../../data/announcements.json';
import { summarizeAnnouncement } from './summarizeApi';

export default function useAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    () => announcementsData as Announcement[],
  );

  const summarize = useCallback(async (id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, summarizing: true, summaryError: undefined } : a)),
    );

    const announcement = announcements.find((a) => a.id === id);
    if (!announcement) return;

    try {
      const summary = await summarizeAnnouncement(announcement.content);
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, summary, summarizing: false } : a)),
      );
    } catch (error) {
      setAnnouncements((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, summarizing: false, summaryError: error instanceof Error ? error.message : 'Failed to summarize' }
            : a,
        ),
      );
    }
  }, [announcements]);

  return { announcements, summarize };
}
