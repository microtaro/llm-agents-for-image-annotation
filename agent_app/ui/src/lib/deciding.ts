// A worker's box while the person decides it (definitions 18.1, 40.2, 87.1): its values with what
// the person changed in them, the figure and the words of its button read from those, and why it
// cannot be decided now. The same for its card and for its option in the list.
import type { AgentInfo, Proposal, RunCard } from "@/api/types";
import { t } from "@/i18n";
import { runCardView, type RunCardView } from "./cardView";
import { decideLabel, type Said, workersAnswering } from "./decisions";
import { useModelName } from "./runChoice";
import { runDecisionBody, runImages, useRunPreview } from "./runDecision";
import { useApi } from "./useApi";
import { type BoxChanges, useBoxChanges } from "./viewState";

// The decisions that make a dataset, its name and purpose given with them.
const MAKING = ["dataset_create", "dataset_from"];

/** A new dataset's name and purpose as the worker wrote them, or as changed before deciding
 * (user 2026-10-29: the reception wrote a purpose nobody said, and it is fixed once made); null
 * for any other decision. */
export function namedOf(
  box: Proposal,
  changes: BoxChanges,
): { name: string; purpose: string } | null {
  if (!MAKING.includes(box.tool)) return null;
  const said = (key: "name" | "purpose") =>
    changes[key] ?? (typeof box.args[key] === "string" ? box.args[key] : "");
  return { name: said("name"), purpose: said("purpose") };
}

/** What of a new dataset is still empty: it cannot be made. */
export function missingOf(box: Proposal, changes: BoxChanges): Said | null {
  const named = namedOf(box, changes);
  const items = named
    ? [named.name.trim() ? "" : t("create.name"), named.purpose.trim() ? "" : t("create.purpose")]
    : [];
  const empty = items.filter(Boolean);
  return empty.length ? ["create.missing", { items: empty.join(t("box.plan.separator")) }] : null;
}

export interface Deciding {
  changes: BoxChanges;
  setChanges: (next: BoxChanges) => void;
  /** A run whose values the person changed on the right. */
  changed: boolean;
  view: RunCardView | null;
  targets: string[];
  nameOf: (imageId: string) => string;
  /** The words of its button: what deciding does. */
  words: string;
  /** Why it cannot be decided now; null: it can. */
  why: Said | null;
}

export function useDeciding(box: Proposal): Deciding {
  const place = box.dataset_id;
  const modelName = useModelName();
  const agents = useApi<{ agents: AgentInfo[] }>(place ? `/v1/datasets/${place}/agents` : null);
  const [stored, setChanges] = useBoxChanges(place ?? "", box.id);
  const changes = box.waiting ? stored : {};
  // A run's figure and button are of the values as changed, read as the bar reads them.
  const changed = box.tool === "run_start" && place !== null && Object.keys(changes).length > 0;
  const reread = useRunPreview(
    changed ? place : null,
    changed ? runDecisionBody(place ?? "", box, changes, []) : null,
  );
  const preview: Record<string, unknown> = {
    ...((changed ? reread.data?.preview : null) ?? box.preview),
    ...(changes.name ? { name: changes.name } : {}),
  };
  const card = (preview.card ?? null) as RunCard | null;
  const names = new Map(
    (Array.isArray(box.preview?.images)
      ? (box.preview.images as { id: string; name: string }[])
      : []
    ).map((i) => [i.id, i.name]),
  );
  const nameOf = (id: string) => names.get(id) ?? id;
  const targets = runImages(box, changes, []);
  const view = card ? runCardView(card, targets, modelName) : null;
  // While a worker answers, its answer may write the plan: no run is decided (11.10).
  const writing = box.tool === "run_start" && workersAnswering(agents.data?.agents ?? []);
  return {
    changes,
    setChanges,
    changed,
    view,
    targets,
    nameOf,
    words: t(...decideLabel({ ...box, args: { ...box.args, ...changes }, preview }, nameOf)),
    why: writing ? ["decide.writing", {}] : (missingOf(box, changes) ?? view?.held ?? null),
  };
}
