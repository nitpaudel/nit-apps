# Claude Code setup for this repo

Most of your Claude Code setup now lives in this repo, so pulling it is enough. A few things only work on your laptop, one time. Do them in order. Each step says what you should see when it worked.

## 1. Get the files

Open the nit-apps folder in Antigravity, open the terminal, and run:

```
git pull
```

You should see `.mcp.json` change, plus new files under `.claude/skills/` (ponytail and plain-english) and this page.

## 2. Check Node

Most steps below need Node, and a few need a recent one. In the same terminal:

```
node -v
```

If it prints `v20` or higher, go to step 3. If it prints a lower number, or says it is not found, install the LTS version from https://nodejs.org/en/download, then close the terminal, open it again, and run `node -v` once more. Two steps want Node 22 or newer, they say so.

## 3. Install uv once

uv is a small tool that installs Python programs. Steps 5, 7, 10, 15 and 19 need it. It needs no admin password.

```
uv --version
```

If that prints a version, go to step 4. If it says not found:

```
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Then close the terminal, open a new one, and run `uv --version` again.

## 4. Browser tool (Playwright)

Start Claude Code in the nit-apps folder the way you normally do.

The first time it sees `.mcp.json` it asks if you want to use the `playwright` server from this project. Say yes. To check later, type `/mcp`. You should see `playwright` with a green dot.

Then test it. Ask Claude Code:

```
Open https://demo.playwright.dev/todomvc and add three todos.
```

A Chrome window should open and type them in. The first run downloads the browser, so give it a minute. If it says the browser is missing, run this once and try again:

```
npx -y playwright install chromium
```

This entry uses the official Microsoft package (`@playwright/mcp`, https://github.com/microsoft/playwright-mcp). It starts with `cmd /c` because older Claude Code builds on Windows need that wrapper to run `npx`. Newer builds work with or without it, so leave it alone. If you ever run Claude Code in WSL or on a Mac, change `"command": "cmd"` to `"command": "npx"` and delete the first two args.

## 5. Scrapling: scraping on your own machine, free

Scrapling is a free open source scraper that runs on your laptop, not on someone else's server. Source: https://github.com/D4Vinci/Scrapling. Docs: https://scrapling.readthedocs.io/en/latest/ai/mcp-server.html

It is already in `.mcp.json` as `scrapling`. Install the program once:

```
uv tool install "scrapling[ai]"
scrapling install
```

The second line downloads a browser for it, a few hundred MB, one time. Then check the name Claude Code needs:

```
where scrapling-mcp
```

It should print a path. Restart Claude Code, type `/mcp`, and you should see `scrapling` with a green dot. If the command is not found, close the terminal, open a new one, and run it again. If it still fails, give Claude Code the path yourself:

```
claude mcp add scrapling "<the path that where printed>"
```

Test it with: "Use scrapling to fetch https://quotes.toscrape.com and give me the first three quotes."

## 6. ScrapeGraphAI: hosted scraping, needs your account

ScrapeGraphAI is a paid hosted service that reads a page for you with AI. It does not run on your laptop. The entry is already in `.mcp.json` as `scrapegraphai`, pointing at https://mcp.scrapegraphai.com/mcp. Docs: https://docs.scrapegraphai.com/services/mcp-server/claude-code

I did not sign in and did not make an account for you. To use it, make an account at https://scrapegraphai.com, then in Claude Code run `/mcp`, pick `scrapegraphai`, choose Authenticate, and continue with the same Google account. You should see "Authentication successful". Ask it for `credits` to confirm it works.

If you would rather use an API key from their dashboard:

```
claude mcp add --transport http scrapegraphai https://mcp.scrapegraphai.com/mcp --header "Authorization: Bearer YOUR_KEY"
```

Two things to know. Every page you send it goes to ScrapeGraphAI's servers, and each call uses your credits, so use Scrapling (step 5) for anything private. And their GitHub repo says this address may move to a newer one, so if it stops connecting, check the docs link above.

## 7. Agent Reach: Reddit, YouTube, X and more

Hard rule first: never use Agent Reach on LinkedIn. LinkedIn is mine alone, on your account, and a bot touching it is a risk to your lifeline. If any agent suggests it, say no.

What it is: one command line tool that reads Reddit, YouTube, GitHub, X, Bilibili, XiaoHongShu, V2EX and job pages. Free and open source: https://github.com/Panniantong/Agent-Reach. It installs its own Claude Code skill.

It is not a file in this repo because it needs a program install. Run these yourself, one at a time:

```
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
agent-reach setup
```

If `agent-reach` is not found after that, run `uv tool update-shell`, open a new terminal, and try again. Then:

```
agent-reach channels
```

That lists what is on. Some channels need you logged in to the site, Reddit and X do, and its LinkedIn job search would. It reuses the logins already in your browser and never asks for your password. Their own advice is to use a spare account there, because a platform can limit an account that gets read by a bot.

Do not install the package named `agent-reach` from PyPI. That is a different project. Use the GitHub link above.

## 8. Anthropic's skills collection

Anthropic publishes their own skills as open source: https://github.com/anthropics/skills. A skill is a folder of instructions Claude loads when a task needs it. This is the official collection, so it is the safe one to start from.

Install it as a plugin marketplace in Claude Code:

```
/plugin marketplace add anthropics/skills
```

Then install the two sets, one at a time:

```
/plugin install document-skills@anthropic-agent-skills
```

```
/plugin install example-skills@anthropic-agent-skills
```

Worth having on day one, from those sets:

- `pdf`, `docx`, `xlsx`, `pptx` (in document-skills): read and write PDFs, Word, Excel and PowerPoint files.
- `frontend-design` (example-skills): makes UI choices that do not look like a template. Useful for NitFit.
- `webapp-testing`: drives a local web app in a real browser to check it works.
- `skill-creator`: helps you write your own skills.
- `mcp-builder`: helps build MCP servers, which is what your bots connect through.
- `doc-coauthoring`: a set workflow for writing docs, proposals and specs.

Two to skip for now. `brand-guidelines` is Anthropic's own brand colours, not yours, and `canvas-design` overlaps with how your sheets are already made.

## 9. Ponytail: write the smallest change that works

Ponytail pushes Claude to write less code and end each reply with what it skipped. It also shows a cost band above the prompt. Their numbers: about half the code, faster and cheaper, with tests kept. Source: https://github.com/DietrichGebert/ponytail. Docs: https://ponytail.dev

Install it as a plugin. It must be two separate prompts, one at a time:

```
/plugin marketplace add DietrichGebert/ponytail
```

Wait for that to finish, then:

```
/plugin install ponytail@ponytail
```

It needs Node on PATH (step 2). The band needs Claude Code 2.1.290 or newer, and it does not show in the VS Code chat panel.

Fallback copy: `.claude/skills/ponytail/SKILL.md` in this repo is their skill file, MIT licence, credited at the top. Claude Code loads it by itself, so the rules apply even if you never install the plugin.

## 10. Graphify: a map of a project

Graphify reads a project and builds a knowledge graph of it, so Claude can answer questions about how the code fits together instead of grepping through files. Free and local for code. Source: https://github.com/Graphify-Labs/graphify. Docs: https://docs.graphify.com/open-source/agents/claude-code

This is the only Graphify I could confirm, so if you meant something else, send the link and it gets swapped.

```
uv tool install graphifyy
graphify install --platform claude
```

The package name really is `graphifyy`, with two y's. The install writes the skill to `~/.claude/skills/graphify/` and adds hooks that remind Claude to check the graph. Then open a project in Claude Code and type:

```
/graphify .
```

It writes a `graphify-out/` folder in that project. Skip their hosted version for now, it sends your code to their servers.

## 11. Understand Anything: a codebase map with a dashboard

Understand Anything reads a project with a team of sub-agents and builds a knowledge graph plus a dashboard you can click through, with plain-English notes on each file and function. Source: https://github.com/KnowifyLab/Understand-Anything. Site: https://understand-anything.com

```
/plugin marketplace add KnowifyLab/Understand-Anything
/plugin install understand-anything
```

Then open a project and run:

```
/understand
```

It writes a `.ua/` folder there. It is slow on a big project, because every step is a model call on your own plan. It overlaps with Graphify in step 10, so use one per project, not both.

## 12. caveman: shorter replies, fewer tokens

Careful, this is not the plain-English writer. caveman makes every reply terse caveman-speak: answer first, filler gone, technical facts kept, mainly to spend fewer tokens. Source: https://github.com/JuliusBrussee/caveman. Site: https://caveman.so

```
claude plugin marketplace add JuliusBrussee/caveman && claude plugin install caveman@caveman
```

Two things before you run it. The plugin starts on every session, sub-agents included, so all of your Claude Code replies change style. And it is not the grade 5-7 plain English you want in your posts: caveman writes broken short grammar, which is fine for coding chat and wrong for anything you publish. Keep it off when you write content. Its own README lists the ways to switch it off.

## 13. Claude-Mem: memory across sessions

Claude-Mem saves what happened in a session, compresses it, and loads the useful part into your next session, so a new session starts knowing the project. Source: https://github.com/thedotmack/claude-mem. Site: https://cmem.ai

```
/plugin marketplace add thedotmack/claude-mem
/plugin install claude-mem
```

It needs Node 20.19 or newer (22.12 on the 22 line) and Bun. A marketplace install puts its own launcher on PATH at the first session start, so that first session can run without memory. Running this once avoids that gap, and it installs Bun if Bun is missing:

```
npx claude-mem install
```

Memory stays on your machine by default. Their cloud sync is optional and paid, you do not need it.

## 14. GSD: plan, build, verify, ship

GSD runs a coding task through five steps, discuss, plan, execute, verify, ship, and puts the heavy work in fresh sub-agents so the main session stays clean. Source: https://github.com/open-gsd/gsd-core

The original repo, https://github.com/gsd-build/get-shit-done, is archived and its npm package is deprecated, so use the continuation above:

```
npx @opengsd/gsd-core@latest
```

The installer asks which tool you use. Pick Claude Code. Then in a project, `/gsd-new-project` for something new, or `/gsd-onboard` for an existing repo. It needs Node.

One thing to keep straight: Ponytail (step 9), GSD and BMAD (step 15) all change how Claude plans and writes code. Pick one for a given project, not all three.

## 15. BMAD: a full agent team for building

BMAD Method is the big one: a team of agent roles, analyst, PM, architect, dev, QA, with workflows and document templates for building software properly. Source: https://github.com/bmad-code-org/BMAD-METHOD. Install guide: https://github.com/bmad-code-org/BMAD-METHOD/blob/main/docs/start/install-bmad.md

Install it as plugins in Claude Code, core tools first:

```
/plugin marketplace add bmad-code-org/bmad-plugins
```

```
/plugin install bmad-core-tools@bmad
```

```
/plugin install bmad-method@bmad
```

Then ask Claude to run BMad setup. The command carries the plugin name: `/bmad-core-tools:bmad setup`. It needs Node 22 or newer, git, and uv (step 3) for its Python helper scripts. It is heavy for small jobs, so use it for a real project with phases, not a quick fix.

## 16. Auto-compact: nothing to install

You said "automcompact". It is built into Claude Code and it is on by default. When the conversation gets near the limit, Claude Code compacts it into a summary and keeps going, so a long session does not die.

- The setting is `autoCompactEnabled`. `/config` shows it as Auto-compact.
- `/autocompact 500k` sets how full the context gets before it compacts. `autoCompactWindow` does the same from a settings file.
- `/context` shows what is using space right now. `/compact focus on the login bug` compacts with a focus.

Settings list: https://code.claude.com/docs/en/settings-reference. How the window works: https://code.claude.com/docs/en/context-window

## 17. Not found: ICM and gatack

- ICM: I searched ICM, iCM, "in-context memory" and context-manager skills. The nearest real thing is ICM, Infinite Context Memory, at https://github.com/rtk-ai/icm, a memory tool that installs a skill with `icm init`. Not added, because I could not confirm it is the one you meant.
- gatack: nothing uses that name. I tried gatack, gstack, GStack, get-stack and gatana. The closest real thing is gstack, https://github.com/garrytan/gstack, a large collection of Claude Code skills by Garry Tan. Not added, since 63 skills on a guess would change your whole setup. Say the name again or send the link.

## 18. OmniRoute: not in the repo

OmniRoute is real. It is a local gateway that puts the free tiers of many AI providers behind one address, so Claude Code can fall back to another model when a quota runs out. Source: https://github.com/cheaper-inference/OmniRoute. Site: https://omniroute.online.

It is not in the repo because it cannot work from a git pull. It needs a global install, a running local server, and your own key. Run these yourself, one at a time:

```
npm install -g omniroute
omniroute
```

Then open http://localhost:20128, connect the providers you want, and create a key under API Keys. After that either:

```
omniroute configure claude
```

or launch Claude Code through it with `omniroute launch`.

Three warnings before you use it. It changes which model answers your Claude Code requests, so your answers will not come from Anthropic any more. Pointing a paid subscription at a proxy can break that provider's terms, so read the terms before connecting an account. And keep port 20128 on your own machine, never open it to the internet. There are lookalike repos and domains, so install only from the GitHub link above or the `omniroute` package on npm.

## 19. Headroom: not in the repo

Headroom squeezes long logs, JSON and tool output before they go to a model, so a big output costs fewer tokens. Source: https://github.com/headroomlabs-ai/headroom. Docs: https://docs.headroomlabs.ai/docs.

It is not in the repo because it is a command line tool on your machine, not a project setting. uv is already installed from step 3, so:

```
uv tool install --python 3.13 "headroom-ai[all]"
headroom wrap claude
```

`headroom wrap claude` starts a local proxy and then starts Claude Code through it. That is the whole setup. It is worth trying only if you keep hitting long-output problems. It adds a proxy between you and the model, so if something acts odd, run plain `claude` again and it is back to normal.

## 20. Plain English: answers you can read once

A skill that keeps Claude Code's answers in grade 5 to 7 English: short sentences, no jargon, and any hard word explained in brackets right after it. On technical things it gives you one step, says what you should see, and stops instead of dumping five steps at once.

It is a file in this repo, `.claude/skills/plain-english/SKILL.md`, so step 1 already installed it. Nothing to run.

How it fires: ask for plain English, simpler words, or say "I don't understand". You can also type `/plain-english` to turn it on for the whole session.

What it keeps: every number, step, warning, command, file path and error message, word for word. It changes the language around them, never the facts.

What it does not do: it does not cut content, and it is not for your posts. `humanizer` in `.claude/skills/humanizer/` is the one for your own writing.

To check it works, ask Claude Code: "explain what a git branch is, in plain English." You should get a few short sentences with the hard words explained, not a wall of text.

Keep it apart from caveman in step 12. Caveman cuts words to spend fewer tokens. This one keeps every fact and makes the words easier.

## 21. If something breaks

| What you see | Fix |
|---|---|
| `playwright` shows a red dot in `/mcp` | Update Claude Code, then run `claude mcp get playwright` to see the error |
| "npx is not recognized" | Node is missing. Do step 2 again and open a new terminal |
| The browser tool starts but no window opens | Run `npx -y playwright install chromium` once |
| `scrapling` shows a red dot | Run `where scrapling-mcp`. If it prints nothing, step 5 did not finish. If it prints a path, run `claude mcp add scrapling "<that path>"` |
| `scrapegraphai` says it needs authentication | Run `/mcp`, pick `scrapegraphai`, choose Authenticate |
| `agent-reach` is not found | Run `uv tool update-shell`, then open a new terminal |
| "claude-mem: memory hooks are not active" | Run `npx claude-mem install`, then restart Claude Code |
| The Ponytail band does not show | Update Claude Code, it needs 2.1.290 or newer |
| A skill does not show | Start Claude Code from the nit-apps folder, not from a parent folder, then restart it |

The repo is public, so every file here is public too. None of them holds a key or a password, and keep it that way.
