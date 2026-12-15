import type { ReactNode } from 'react';

export function PageHeader({ eyebrow, title, description, actions }: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold text-ink-900 md:text-4xl dark:text-paper">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-ink-500 dark:text-ink-300">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({ icon, title, body, action }: {
  icon: ReactNode;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 text-5xl" aria-hidden>{icon}</div>
      <h2 className="text-xl font-semibold">{title}</h2>
      {body && <p className="mt-2 max-w-md text-ink-500 dark:text-ink-300">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
