// The right's screens, in a row of their own under the top row, at the left end right over the
// controls of the one shown (user 2026-12-22: the eyes move little; the form of the OpenCV app),
// each with its icon, its name in words and the decisions waiting there. Before, a select in the
// top row showed the other screens, and what waited on them, only when opened. The one part for
// a dataset's screens and the library's.
import type { LucideIcon } from "lucide-react";
import { t } from "@/i18n";

export interface ScreenChoice<Key extends string> {
  key: Key;
  name: string;
  icon: LucideIcon;
  /** The decisions waiting there. */
  waiting?: number;
}

export function ScreenMenu<Key extends string>({
  screens,
  current,
  onChoose,
}: {
  screens: ScreenChoice<Key>[];
  /** The screen shown; none: a set a worker showed, which is on none of them. */
  current: Key | null;
  onChoose: (key: Key) => void;
}) {
  return (
    <nav
      aria-label={t("apply.screen")}
      className="flex flex-wrap gap-x-1 border-t border-b-2 border-t-line border-b-action bg-surface px-5 pt-1"
    >
      {screens.map(({ key, name, icon: Icon, waiting = 0 }) => {
        const waits = waiting
          ? `${name} ${t("apply.screen.waiting", { count: waiting })}`
          : undefined;
        return (
          <button
            key={key}
            type="button"
            data-screen={key}
            aria-current={key === current ? "page" : undefined}
            aria-label={waits}
            title={waits}
            onClick={() => onChoose(key)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-t-md px-3 text-body font-medium whitespace-nowrap text-ink hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action aria-[current=page]:bg-selected aria-[current=page]:font-bold aria-[current=page]:text-selected-ink"
          >
            <Icon className="size-4.5" aria-hidden />
            {name}
            {/* In the colour of the left's count of the same decisions (WorkerTabs). */}
            {waiting > 0 && (
              <span
                aria-hidden
                className="min-w-4 rounded-full bg-processing px-1 text-center text-tiny leading-4 font-semibold text-bright-fill-ink tabular-nums"
              >
                {waiting}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
