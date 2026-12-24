// A worker's proposal in its line of the talk (definition 17.1, 18.1): the proposal was made in
// the talk, so it is decided there. The server's card is drawn as a figure (lib/cardView,
// RunCardView: what is used, the record it is compared with by number, counts as tags, the use as
// a table; a worker's own words are only its reason), then its options (BoxChoices): inside it,
// or below the cards of a line with more than one (definition 87.1), each by its number. A run
// is the same thing as the bar of annotating with AI shows (definition 40.2): the images the
// person changed on the right are its images here too, and once decided its line says how far it
// is, with stop.
import { type ReactNode, useState } from "react";
import type { Proposal, Run } from "@/api/types";
import { Button } from "@/components/ui/button";
import { t, when } from "@/i18n";
import { useModelName } from "@/lib/runChoice";
import { type PlanTarget, planToOpen, type Said } from "@/lib/decisions";
import { namedOf, useDeciding } from "@/lib/deciding";
import { changesOf } from "@/lib/runDecision";
import { afterOf, withdrawnWhy } from "@/lib/talk";
import { queryClient, useApi } from "@/lib/useApi";
import { changedText, runState } from "@/lib/work";
import { NewDatasetFields } from "./NewDatasetFields";
import { RunBar } from "./RunBar";
import { RunCardView } from "./RunCardView";

export function ProposalReply({
  box,
  number,
  onSeeOnRight,
  onRight = false,
  onSeePlan,
  children,
}: {
  box: Proposal;
  /** Its number among the boxes its line asks about; null: the only one, its options in it. */
  number: number | null;
  /** Its things on the right (the images it runs, what it changes); none at the library. */
  onSeeOnRight?: (proposalId: string) => void;
  /** The right shows this box already: its links say so, not pressed (definition 37.5). */
  onRight?: boolean;
  /** Open the plan a run's proposal runs, its whole text and what changed (Astra 2026-10-17:
   * "2 more" pointed at an operation that was not there). */
  onSeePlan?: (target: PlanTarget, from?: string) => void;
  /** Its options, while it waits and is the only one. */
  children?: ReactNode;
}) {
  // The dataset it is of; none: a decision of the library (definition 22.2).
  const datasetId = box.dataset_id;
  const [opened, setOpened] = useState(false);
  const modelName = useModelName();
  const { changes, setChanges, changed, view, targets, nameOf } = useDeciding(box);
  // A trial is the plan's (its place, actions.place).
  const trial = box.stage === "instruction";
  const named = box.waiting ? namedOf(box, changes) : null;
  // A field written back to the worker's words is no change.
  const setNamed = (key: "name" | "purpose", value: string) => {
    const { [key]: _, ...rest } = changes;
    setChanges(value === box.args[key] ? rest : { ...rest, [key]: value });
  };
  // Once decided, the run it started: how far it is, with stop (definition 40.2).
  const runs = useApi<{ runs: Run[] }>(
    datasetId && box.tool === "run_start" && box.state === "applied"
      ? `/v1/datasets/${datasetId}/runs`
      : null,
  );
  const started = runs.data?.runs.find((r) => r.id === box.outcome?.id) ?? null;

  const sentence = ([key, values]: Said) =>
    t(key, key === "band.after.model" ? { model: modelName(String(values.model)) } : values);
  // A run is a figure; the other proposals (a version kept, an image in or out) a line of what
  // they do.
  const body = (
    <div className="flex flex-col gap-1.5">
      {view ? (
        <RunCardView
          view={view}
          nameOf={nameOf}
          onSeeImages={onRight ? undefined : () => onSeeOnRight?.(box.id)}
          narrow
        />
      ) : (
        <p className="m-0">
          {afterOf(box)
            .map((line) => t("text.sentence", { text: sentence(line) }))
            .join("")}
        </p>
      )}
      {box.reason && (
        <p className="m-0 text-xs text-muted-foreground">{t("reply.why", { why: box.reason })}</p>
      )}
      {box.preview?.warning === "haiku_accuracy" && (
        <p className="m-0 rounded border border-processing bg-draft px-2 py-1">{t("band.haiku")}</p>
      )}
    </div>
  );
  const links = (
    <span className="flex flex-wrap items-center gap-x-2">
      {/* What goes on the right, in its words there: a trial's images on the plan's screen
          ("Try 3"), an Apply decision's in its band ("the decision's images 4"). */}
      {targets.length > 0 && onSeeOnRight && onRight && (
        <span className="text-xs text-muted-foreground">
          {t(trial ? "reply.onRight.trial" : "reply.onRight.targets", { count: targets.length })}
        </span>
      )}
      {targets.length > 0 && onSeeOnRight && !onRight && (
        <Button variant="link" size="small" onClick={() => onSeeOnRight(box.id)}>
          {t(trial ? "reply.seeRight.trial" : "reply.seeRight.targets", {
            count: targets.length,
          })}
        </Button>
      )}
      {box.tool === "run_start" && onSeePlan && (
        <Button variant="link" size="small" onClick={() => onSeePlan(planToOpen(box), box.id)}>
          {t("record.plan.open")}
        </Button>
      )}
    </span>
  );

  // Decided, declined, withdrawn or failed: a record in one line, as the server's lines are
  // (user 2026-10-27: a framed card looked as if it still waited to be pressed, and the line
  // under it said the same), its contents on asking and, where the right can show it, the way
  // there (said, not pressed, when it is there already).
  if (!box.waiting) {
    // Its facts were taken when it was proposed; only an applied (or failed) one was decided
    // on them (user 2026-10-17: "when decided" stood on boxes never decided).
    const decided = box.decided;
    const changed = changedText(box.changed, modelName);
    return (
      <section
        data-box={box.id}
        aria-label={t("reply.record")}
        className="flex flex-col gap-1 border-l-2 border-line pl-2 text-xs text-muted-foreground"
      >
        <span className="flex flex-wrap items-baseline gap-x-2">
          <b className="text-ink">{t(`work.box.state.${box.state}`)}</b>
          <span className="text-ink">{box.title}</span>
          {changed && <span>{t("work.decision.changedBy", { changes: changed })}</span>}
          {box.state === "withdrawn" && (
            <span>{t("band.withdrawn.why", { why: t(...withdrawnWhy(box.outcome)) })}</span>
          )}
          <Button variant="link" size="small" onClick={() => setOpened(!opened)}>
            {t(
              opened ? "reply.contents.close" : decided ? "reply.contents" : "reply.contents.made",
            )}
          </Button>
          {onSeeOnRight &&
            (onRight ? (
              <span>{t("reply.onRight")}</span>
            ) : (
              <Button variant="link" size="small" onClick={() => onSeeOnRight(box.id)}>
                {t("reply.seeRight")}
              </Button>
            ))}
          <span className="text-note">{when(box.decided_at ?? box.created_at)}</span>
        </span>
        {/* The run it started, as the bar says it: how far, with stop; or how it ended. */}
        {datasetId && started && started.going && (
          <RunBar run={started} onChanged={() => void queryClient.invalidateQueries()} />
        )}
        {/* Ended: how; its record is "see on the right" above. */}
        {datasetId && started && !started.going && (
          <span>
            {t("reply.run.ended", {
              state: t(`run.status.${runState(started.status, started.error_code)}`),
              done: started.succeeded,
              total: started.total,
            })}
          </span>
        )}
        {opened && (
          <div className="flex flex-col gap-1 border-t border-line pt-1 text-body text-ink">
            <span className="text-note text-muted-foreground">
              {t(decided ? "reply.contents.when" : "reply.contents.when.made")}
            </span>
            {body}
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      data-box={box.id}
      aria-label={t("reply.label")}
      className={`flex flex-col gap-1.5 rounded-md bg-surface px-2.5 py-2 text-body ${number === null ? "border-2 border-action" : "border border-line"}`}
    >
      <span className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted-foreground">
        <b className="text-ink">{number === null ? t("reply.head") : `${number}.`}</b>
        <span>{when(box.created_at)}</span>
        {view && <span>{t(view.heavy ? "reply.weight.heavy" : "reply.weight.light")}</span>}
      </span>
      <b className="text-lead text-balance">{box.title}</b>
      {/* The worker's title stays its words; what the person changed is said with it. */}
      {changed && (
        <span className="text-body text-muted-foreground">
          {t("work.decision.changedOpen", {
            changes: changedText(changesOf(box, changes), modelName),
          })}
        </span>
      )}
      {body}
      {named && (
        <NewDatasetFields
          name={named.name}
          purpose={named.purpose}
          onName={(name) => setNamed("name", name)}
          onPurpose={(purpose) => setNamed("purpose", purpose)}
        />
      )}
      {links}
      {children}
    </section>
  );
}
