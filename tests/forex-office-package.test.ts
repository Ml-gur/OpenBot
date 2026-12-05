import { expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const office = join(import.meta.dir, "..", "examples", "forex-office");
const read = (path: string) =>
  Bun.YAML.parse(readFileSync(join(office, path), "utf8")) as Record<string, any>;

const bots = [
  ...read("agents.yaml").agents,
  ...readdirSync(join(office, "agents"))
    .filter((f) => f.endsWith(".yaml"))
    .map((f) => read(`agents/${f}`)),
];
const ids = bots.map((b) => b.id);
const shippedSkills = new Set(read("skills.yaml").skills.map((s: { slug: string }) => s.slug));

test("the package has every required file", () => {
  for (const f of ["brand.yaml", "agents.yaml", "channels.yaml", "model.yaml", "knowledge.yaml"]) {
    expect(existsSync(join(office, f))).toBe(true);
  }
});

test("all 15 departments load as built-in Bots the Bot form would accept", () => {
  expect(ids.length).toBe(15);
  expect(new Set(ids).size).toBe(15);
  for (const bot of bots) {
    for (const field of ["name", "title", "role_description", "system_prompt"]) {
      expect(bot[field]?.length).toBeGreaterThan(0);
    }
    expect(bot.type).toBe("built-in");
    // The Bot form caps instructions at 1,000 characters.
    expect(bot.system_prompt.length).toBeLessThanOrEqual(1000);
    for (const slug of bot.skills ?? []) expect(shippedSkills.has(slug)).toBe(true);
  }
});

test("every Bot carries the office's gate and no-trading rules", () => {
  for (const bot of bots) {
    expect(bot.system_prompt).toContain("approvals.md");
    expect(bot.system_prompt).toContain("Never place orders");
  }
});

test("channels name only Bots the package ships, and the floor holds them all", () => {
  const channels = read("channels.yaml").channels;
  for (const c of channels) for (const id of c.permitted_agents) expect(ids).toContain(id);
  const floor = channels.find((c: { id: string }) => c.id === "office-floor");
  expect([...floor.permitted_agents].sort()).toEqual([...ids].sort());
});
