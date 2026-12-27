import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { sandboxDir } from "../../../lib/fixtures/sandbox.ts";
import { runAll } from "./run-all.ts";

/** Runs `count` commands that note their start and end; the one at `failing` exits 1. */
async function runs(count: number, failing = -1) {
  const log = join(sandboxDir("run-all-"), "log");
  const found = await runAll(
    "sh",
    Array.from({ length: count }, (_, i) => [
      "-c",
      `echo + >> "${log}"; sleep 0.05; echo - >> "${log}"; printf ${i}; exit ${i === failing ? 1 : 0}`,
    ]),
  );
  const marks = existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [];
  let open = 0;
  const depths = marks.map((mark) => (open += mark === "+" ? 1 : -1));
  return {
    found: found.map((stdout) => stdout?.toString() ?? null),
    started: marks.filter((mark) => mark === "+").length,
    atOnce: Math.max(0, ...depths),
  };
}

describe("runAll", () => {
  test("keeps the order and never runs more than four at once", async () => {
    const { found, atOnce } = await runs(20);
    expect(found).toEqual(Array.from({ length: 20 }, (_, i) => `${i}`));
    expect(atOnce).toBe(4);
  });

  test("a locked store is asked once: the first failure starts nothing after it", async () => {
    const { found, started } = await runs(20, 0);
    expect(started).toBe(1);
    expect(found).toEqual(Array.from({ length: 20 }, () => null));
  });

  test("an empty list runs nothing", async () => {
    expect(await runs(0)).toEqual({ found: [], started: 0, atOnce: 0 });
  });
});
