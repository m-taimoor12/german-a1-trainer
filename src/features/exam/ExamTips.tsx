import { ChevronDown } from 'lucide-react';
import { examTips } from '@/content/exam/tips';
import { RichText } from '@/components/ui/RichText';
import { SpeakButton } from '@/components/learning/SpeakButton';

/** Collapsible guide: how each exam part works, strategies and useful phrases. */
export function ExamTips() {
  return (
    <section>
      <h2 className="mb-1 text-xl font-semibold">How the real exam works</h2>
      <p className="mb-3 text-sm text-ink-500 dark:text-ink-300">Format, strategies and phrases for each part. Confirm the details with your teacher or exam centre.</p>
      <div className="space-y-2">
        {examTips.map((t, i) => (
          <details key={t.id} className="card group overflow-hidden" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center gap-3 p-4 font-semibold [&::-webkit-details-marker]:hidden">
              <span className="text-2xl" aria-hidden>{t.emoji}</span>
              <span className="flex-1">{t.title}</span>
              <ChevronDown size={18} className="text-ink-400 transition group-open:rotate-180" />
            </summary>
            <div className="space-y-4 border-t border-ink-100 px-4 pb-5 pt-4 dark:border-ink-800">
              <div>
                <p className="eyebrow mb-2">Format</p>
                <ul className="space-y-1.5 text-sm text-ink-600 dark:text-ink-200">
                  {t.format.map((f) => <li key={f} className="flex gap-2"><span className="text-ink-300">•</span><span><RichText text={f} /></span></li>)}
                </ul>
              </div>
              <div>
                <p className="eyebrow mb-2">Strategies</p>
                <ol className="space-y-1.5 text-sm text-ink-600 dark:text-ink-200">
                  {t.strategies.map((s, k) => (
                    <li key={s} className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-500/20 text-[0.7rem] font-bold text-gold-600">{k + 1}</span><span><RichText text={s} /></span></li>
                  ))}
                </ol>
              </div>
              {t.phrases && (
                <div>
                  <p className="eyebrow mb-2">Useful phrases</p>
                  <ul className="space-y-1.5">
                    {t.phrases.map((p) => (
                      <li key={p.de} className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2 dark:bg-ink-800/60">
                        <div className="min-w-0 flex-1">
                          <p lang="de" className="font-medium">{p.de}</p>
                          <p className="text-xs text-ink-500">{p.en}</p>
                        </div>
                        <SpeakButton text={p.de} size="sm" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
