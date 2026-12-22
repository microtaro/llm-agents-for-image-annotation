import { t } from "@/i18n";

const OWN_UNIT: Record<string, string> = {
  image: "objects.count.image",
  run: "objects.count.run",
};

/** How many of a type of object, beside its name, in its unit (DESIGN.md 2, user 2026-10-23:
 * Japanese counts images, records and the rest in units of their own; English says the number). */
export function objectCount(type: string, count: number): string {
  return t(OWN_UNIT[type] ?? "objects.count", { count });
}
