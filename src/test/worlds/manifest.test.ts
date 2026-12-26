import { describe, expect, it } from "vitest";
import { ALL_WORLDS } from "@/worlds/all";
import { loadableWorldIds } from "@/worlds/load";
import manifest from "@/worlds/manifest.json";
import { sortWorlds } from "@/worlds/order";
import type { World } from "@/worlds/types";

const summarise = ({ lesson, examples, challenges, ...meta }: World) => {
  void lesson;
  void examples;
  return { ...meta, challenges: challenges.map(({ id, title, difficulty, companies, followUps }) => ({ id, title, difficulty, companies, followUps: followUps?.length })) };
};

describe("worlds manifest", () => {
  it("matches the worlds (run `npm run build:worlds` after adding or renaming a world or challenge)", () => {
    // through JSON, like the generated file: undefined fields are dropped
    expect(manifest).toEqual(JSON.parse(JSON.stringify(ALL_WORLDS.map(summarise))));
  });

  it("has a content chunk for every world, and no chunk without a world", () => {
    expect(loadableWorldIds()).toEqual(ALL_WORLDS.map((w) => w.id).sort((a, b) => a - b));
  });

  it("has unique world and challenge ids, and every challenge id starts with its world's id", () => {
    const worldIds = ALL_WORLDS.map((w) => w.id);
    expect(new Set(worldIds).size).toBe(worldIds.length);
    const challengeIds = ALL_WORLDS.flatMap((w) => w.challenges.map((c) => c.id));
    expect(new Set(challengeIds).size).toBe(challengeIds.length);
    for (const w of ALL_WORLDS) for (const c of w.challenges) expect(c.id.startsWith(`w${w.id}-`)).toBe(true);
  });

  it("is in map order", () => {
    expect(manifest.map((w) => w.id)).toEqual(sortWorlds(ALL_WORLDS).map((w) => w.id));
  });
});
