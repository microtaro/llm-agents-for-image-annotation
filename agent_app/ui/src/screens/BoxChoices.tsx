// The options of the boxes a line of the talk asks about (definitions 18.1, 87.1): one box, do it
// or not; more, which of them, all or none. A number sent alone in the talk presses the option of
// that number (Talk), so what a number does is what the button does.
import { useState } from "react";
import { toast } from "sonner";
import type { AgentKey, Proposal } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/dialog";
import { t } from "@/i18n";
import { runLine } from "@/lib/cardView";
import { type Deciding, missingOf, useDeciding } from "@/lib/deciding";
import type { Said } from "@/lib/decisions";
import { errorText } from "@/lib/errorText";
import { decideBox, heavyOf, leaveBox } from "@/lib/runDecision";
import { choicesOf } from "@/lib/talk";
import { queryClient } from "@/lib/useApi";
import { boxChangesOf } from "@/lib/viewState";

export function BoxChoices({
  line,
  boxes,
  chat,
  numbered,
  writing,
  onDecided,
}: {
  /** The line they are asked in, and its boxes in order, decided ones too. */
  line: number;
  boxes: Proposal[];
  /** The chat it is answered in, told what came of it (definition 81). */
  chat: number | null;
  /** A number sent alone in the talk chooses here (lib/talk.numbered): numbered, and said so. */
  numbered: boolean;
  /** A worker is answering: no run is decided (11.10). */
  writing: boolean;
  /** One was decided here (the talk's next place, definition 33.4). */
  onDecided?: (box: Proposal) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);

  // One after another, as each may change what the next stands on; what could not be is said.
  async function each(those: Proposal[], task: (box: Proposal) => Promise<void>, done: string) {
    setBusy(true);
    const failed: string[] = [];
    for (const box of those)
      try {
        await task(box);
      } catch (reason) {
        failed.push(boxes.length > 1 ? `${box.title}: ${errorText(reason)}` : errorText(reason));
      }
    setBusy(false);
    void queryClient.invalidateQueries();
    if (failed.length) toast.error(failed.join("\n"));
    else toast.success(done);
  }
  const decide = (those: Proposal[]) =>
    void each(
      those,
      async (box) => {
        await decideBox(box, chat);
        onDecided?.(box);
      },
      t("band.decided"),
    );
  const leave = (those: Proposal[]) =>
    void each(those, (box) => leaveBox(box, chat), t("band.declined"));

  const choices = choicesOf(boxes);
  // Once one is decided, all and none are of the rest.
  const some = boxes.length === 2 ? "two" : "many";
  const of = boxes.every((b) => b.waiting) ? some : "rest";
  const all = (those: Proposal[]) => {
    const missing = those
      .map((box) => missingOf(box, boxChangesOf(box.dataset_id ?? "", box.id)))
      .find(Boolean);
    if (missing) toast.info(t(...missing));
    else if (!asking && those.some((box) => heavyOf(box.preview))) setAsking(true);
    else {
      setAsking(false);
      decide(those);
    }
  };
  const held = writing && boxes.some((b) => b.waiting && b.tool === "run_start");
  return (
    <ol
      data-choices={line}
      aria-label={t("reply.choices")}
      className="m-0 flex list-none flex-col gap-1 p-0 text-body"
    >
      {choices.map(({ what, boxes: those }, index) => (
        <li
          key={what === "do" ? those[0].id : what}
          className="flex flex-wrap items-center gap-1.5"
        >
          {numbered && <span className="w-4 text-right tabular-nums">{index + 1}.</span>}
          {what === "do" ? (
            <DoIt box={those[0]} number={index + 1} busy={busy} onDecide={() => decide(those)} />
          ) : (
            <Button
              data-choice={index + 1}
              variant={what === "all" ? "primary" : undefined}
              size="small"
              disabled={busy || (what === "all" && held)}
              title={what === "all" && held ? t("decide.writing") : undefined}
              onClick={() => (what === "all" ? all(those) : leave(those))}
            >
              {what === "leave" && t("band.decline")}
              {(what === "all" || what === "none") && t(`reply.${what}.${of}`)}
            </Button>
          )}
        </li>
      ))}
      <li className="text-xs text-muted-foreground">
        {t("reply.change", { agent: t(`agent.${boxes[0].agent as AgentKey}`) })}
        {numbered && <span className="block">{t("reply.number")}</span>}
      </li>
      <Confirm
        open={asking}
        title={t("decide.irreversible")}
        confirm={t("decide.start")}
        cancel={t("reply.cancel")}
        onConfirm={() => all(boxes.filter((b) => b.waiting))}
        onCancel={() => setAsking(false)}
      >
        <ul className="m-0 flex list-none flex-col gap-1.5 px-5 py-4">
          {boxes
            .filter((b) => b.waiting)
            .map((b) => (
              <Starts key={b.id} box={b} />
            ))}
        </ul>
      </Confirm>
    </ol>
  );
}

/** What deciding starts: as its button says it, with a run's line (plan, model, cost, limit). */
const startsWords = ({ words, view }: Pick<Deciding, "words" | "view">): string =>
  view ? `${words}${t("decide.bar.join")}${runLine(view)}` : words;

function Starts({ box }: { box: Proposal }) {
  return <li>{startsWords(useDeciding(box))}</li>;
}

/** The option that decides one box. A heavy one asks once, in a window, as in the bar (definition
 * 40.1); one decided already says how. */
function DoIt({
  box,
  number,
  busy,
  onDecide,
}: {
  box: Proposal;
  number: number;
  busy: boolean;
  onDecide: () => void;
}) {
  const deciding = useDeciding(box);
  const { view, words, why } = deciding;
  const [asking, setAsking] = useState(false);
  const heavy = Boolean(view?.heavy);
  const state = t(`work.box.state.${box.state}`);
  const not: Said | null = box.waiting ? why : null;
  return (
    <>
      <Button
        data-choice={number}
        variant={box.waiting ? "primary" : undefined}
        size="small"
        className="h-auto min-h-7 max-w-full whitespace-normal py-1 text-left"
        disabled={busy || !box.waiting || Boolean(not)}
        title={box.waiting ? (not ? t(...not) : undefined) : `${state}: ${box.title}`}
        onClick={() => (heavy ? setAsking(true) : onDecide())}
      >
        {words}
        {heavy && box.waiting ? t("decide.bar.more") : ""}
      </Button>
      {!box.waiting && <span className="text-xs text-muted-foreground">{state}</span>}
      {/* Why it cannot be decided now, beside it (Sol 2026-10-17: a tooltip only). */}
      {not && <span className="text-xs">{t(...not)}</span>}
      <Confirm
        open={asking}
        title={t("decide.irreversible")}
        message={startsWords(deciding)}
        confirm={t("decide.start")}
        cancel={t("reply.cancel")}
        onConfirm={() => {
          setAsking(false);
          onDecide();
        }}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
