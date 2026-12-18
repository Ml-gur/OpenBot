# Forex Office

A tenant package that staffs OpenBot with a research-driven forex office: 15 coworkers in one chain,
from intake to audit. It is the OpenBot side of the forex-trading-lab, whose folder holds the work
itself: the constitution (`office/constitution.md`), the operating model (`office/operating-model.md`),
the approval gates (`approvals.md`) and the risk limits (`risk/limits.md`). Every coworker reads those
files before each task, so the rules live in one place and the package only says who does what.

The office is built so that it can explain why it enters a trade, say how much is at risk, notice
when its assumptions stop holding, and stop at predefined limits. **No coworker trades.** Orders come
only from the Execution service, deterministic code connected at the lab's stage 7 behind hard caps,
and live trading needs the person's stage 9 authorisation.

## The coworkers

| Coworker | Does | Opens at lab stage |
|---|---|---|
| Chief of Staff (`agents.yaml`) | Plans shifts, asks each desk for its task, writes the standup | 1 |
| News Desk | The single intake queue; calendar and blackouts from stage 5 | 1 |
| Price Analyst | Market mechanics, sessions, liquidity, technical sources | 1 |
| Fundamentals Analyst | Central banks, rates, releases, official sources | 1 |
| Macro Analyst | Regimes and intermarket links, with when each held and broke | 1 |
| Skeptic | PASS, PASS-WITH-CONDITIONS or VETO on every note and contract | 1 |
| Strategy Desk | Strategy contracts with kill conditions; the only contract editor | 3 |
| Quant Research | Variants, each registered in the trial ledger first | 3 |
| Backtest Desk | In-sample and walk-forward results, as computed | 4 |
| Breaker Gate | Final validation; the only desk that can pause the chain | 4 |
| Risk and Portfolio | Applies the risk limits; exposure per currency | 4 |
| Execution Desk | Explains the Execution service's orders and fills; never trades | 5 |
| Assumption Monitor | Explains each assumption breach the monitor code halts on | 5 |
| Autopsy and Memory | Blameless loss forensics; proposes one rule change at a time | 5 |
| HR and Compliance | Audits every desk each shift; can quarantine or halt a desk | 1 |

A coworker whose stage is not yet approved in `approvals.md` refuses work and names the gate.

## Setting it up

1. Point the deployment at this package: `TENANT_PACKAGE_DIR=../examples/forex-office`.
2. Give the coworkers file access to the forex-trading-lab folder (read everywhere, write only under
   `research/`, `office/`, `strategies/` and `risk/` except `risk/limits.md`). They log every step
   with `python office/tools/log.py`, so they need to run that one script.
3. Give the three analysts and the Skeptic the public-web research tools (`research-public-web`).
4. **Never grant any coworker a broker, MetaTrader, payment or trading tool.**
5. Switch on who may ask whom, on each Bot's **Setup → Bots it can ask** (an administrator does
   this; the pair is directional). The chain:

   | This coworker | May ask |
   |---|---|
   | Chief of Staff | every other coworker |
   | Price, Fundamentals and Macro Analysts | Skeptic |
   | Strategy Desk | Quant Research, Backtest Desk, Skeptic |
   | Backtest Desk | Breaker Gate |
   | Breaker Gate | Risk and Portfolio |
   | Execution Desk | Autopsy and Memory |
   | Assumption Monitor | Risk and Portfolio |
   | Autopsy and Memory | Strategy Desk |
   | HR and Compliance | every other coworker |

   The Chief of Staff asks six desks in a shift, so raise `BOT_HANDOFF_MAX_PER_RUN` to at least `6`
   (default `3`). The personal edition does not show **Bots it can ask**; use the team edition.
6. The Skeptic should not share a model with the analysts. The package's built-in Bots share one
   provider (`model.yaml`, or `BOT_PROVIDER`), so for real independence register the Skeptic as a
   `remote-ag-ui` Bot on another provider's endpoint before stage 3.

## Running it on this Windows machine

OpenBot's server, computers and supervisor run as containers, so the machine needs a container
engine first. Either:

- **OpenBot Desktop** (Windows x64 installer): installs Podman and the personal edition for you.
  The personal edition has no **Bots it can ask**, so the chain above needs the team edition.
- **The team edition from this checkout**: WSL 2 with Ubuntu, Docker Engine inside it, Bun and
  Node, as `docs/development.md` (Windows section) describes. Then, from the clone inside WSL:
  `cp .env.example .env`, set `TENANT_PACKAGE_DIR=../examples/forex-office` and
  `BOT_HANDOFF_MAX_PER_RUN=6`, connect CopilotKit Intelligence (`npx --yes copilotkit@latest login`
  and the steps after it), add the model key (`ANTHROPIC_API_KEY` with `BOT_PROVIDER=anthropic`, or
  `OPENAI_API_KEY`), and run `bash scripts/start.sh`. The app is at http://127.0.0.1:3010.

The sign-ins and the model key are the person's to enter.

## MetaTrader 5 (read-only)

The lab has a read-only MetaTrader 5 bridge, `office/tools/mt5_mcp_server.py` (described in the lab's
`office/mt5-bridge.md`). It shows account type, symbol specs (spread, swap, contract size), quotes and
bars, and refuses every trading call. Give it to the three analysts and the Skeptic, as a custom MCP
app (it must be served over https with `MT5_BRIDGE_KEY` set, since OpenBot refuses plain-http and
internal addresses), or from each Bot's computer, which reaches the host as `host.docker.internal`.
**No coworker gets an order tool**: the lab's Execution service, deterministic code behind its risk
limits, is the only thing that will ever place an order, from stage 7.

## Watching the office work

Open **Office Floor** and ask the Chief of Staff to run a shift. Each desk answers in its own name
there, and every step also lands in the lab's `office/log/activity.jsonl`, which the lab's
`office/floor.html` page shows desk by desk, live. The lanes (Research Bench, Strategy and
Validation, Risk and Execution, Governance) hold each part of the chain on its own.

Until the lab's stage 6 is approved, shifts run when the person asks for one. After that, standing
routines can be added from **Routines**, for example: "@Chief of Staff every weekday at 06:00 UTC run
an office shift and post the standup in Office Floor" and "@HR and Compliance every weekday at
21:00 UTC audit today's shift".
