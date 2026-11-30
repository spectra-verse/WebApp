import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";

const dir = new URL("../../scripts/", import.meta.url).pathname;
const shells = readdirSync(dir).filter((f) => f.endsWith(".sh"));

describe("install scripts", () => {
  it("finds the shell installers", () => expect(shells.length).toBeGreaterThanOrEqual(2));
  it.each(shells)("%s passes bash -n", (f) => {
    expect(() => execFileSync("bash", ["-n", dir + f], { stdio: "pipe" })).not.toThrow();
  });
  it.each(shells)("%s starts with a shebang and uses strict mode", (f) => {
    const src = execFileSync("cat", [dir + f], { encoding: "utf8" });
    expect(src.startsWith("#!")).toBe(true);
    expect(src).toMatch(/set -[a-z]*e/);
  });
});
