import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const fintech = join(import.meta.dir, "..", "examples", "fintech");
const read = (path: string) =>
  Bun.YAML.parse(readFileSync(join(fintech, path), "utf8")) as Record<string, any>;
const team = ["trading-desk", "market-analyst", "risk-manager"];

test("the trading team loads as built-in Bots the Bot form would accept", () => {
  for (const id of team) {
    const bot = read(`agents/${id}.yaml`);
    expect(bot.id).toBe(id);
    for (const field of ["name", "title", "role_description", "system_prompt"]) {
      expect(bot[field]?.length).toBeGreaterThan(0);
    }
    expect(bot.type).toBe("built-in");
    // The Bot form caps instructions at 1,000 characters.
    expect(bot.system_prompt.length).toBeLessThanOrEqual(1000);
  }
});

test("the Trading Desk channel holds the whole team", () => {
  const channel = read("channels.yaml").channels.find(
    (c: { id: string }) => c.id === "trading-desk",
  );
  expect(channel.permitted_agents).toEqual(team);
});
