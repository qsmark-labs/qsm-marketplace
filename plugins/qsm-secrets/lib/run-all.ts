// One backend command per entry, a few at a time: a mask reads every stored value, and one read after
// another made every tool call wait on the sum of them. All at once, with several agents working, they
// took every file handle of the session bus, and the desktop went down with it.
import { execFile } from "node:child_process";

const AT_ONCE = 4;

/**
 * Each command's stdout, or null when it failed, in the order of `argsList`. The first runs alone, so a
 * locked store asks for its password once. The first failure ends the run and what did not run is null:
 * the one caller refuses a list with any value missing.
 */
export async function runAll(
  bin: string,
  argsList: readonly (readonly string[])[],
): Promise<(Buffer | null)[]> {
  const found: (Buffer | null)[] = argsList.map(() => null);
  let next = 0;
  const runNext = async (): Promise<void> => {
    const i = next++;
    const stdout = await new Promise<Buffer | null>((resolve) => {
      execFile(bin, [...(argsList[i] ?? [])], { encoding: "buffer" }, (error, out) => {
        resolve(error === null ? out : null);
      });
    });
    found[i] = stdout;
    if (stdout === null) {
      next = argsList.length;
    }
  };
  const work = async (): Promise<void> => {
    while (next < argsList.length) {
      await runNext();
    }
  };
  if (argsList.length > 0) {
    await runNext();
  }
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  return found;
}
