import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { topics, topicWords } from '@/content/topics';
import { useProgress } from '@/store/progress';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProgressBar } from '@/components/ui/Progress';

/** All topic sections (family, numbers, days, weather …) as a grid. */
export function TopicsPage() {
  const cards = useProgress((s) => s.cards);
  return (
    <div>
      <PageHeader
        eyebrow="Themen"
        title="Topics"
        description="Every word grouped by theme, with pictures, visual tools and quick memory tricks. Open any topic at any time."
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t, i) => {
          const words = topicWords(t);
          const learned = words.filter((w) => cards[w.id]).length;
          return (
            <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.02, 0.3) }}>
              <Link to={`/topics/${t.id}`} className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-500/12 text-3xl" aria-hidden>{t.emoji}</span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold">{t.title}</p>
                    <p className="truncate text-sm text-ink-500 dark:text-ink-300">{t.titleEn}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 flex-1 text-sm text-ink-500 dark:text-ink-300">{t.description}</p>
                <ProgressBar value={words.length ? learned / words.length : 0} className="mt-4 h-1.5" label={`${t.titleEn} learned`} />
                <p className="mt-1.5 text-xs text-ink-400">{learned}/{words.length} words learned · {t.tricks.length} tricks</p>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
