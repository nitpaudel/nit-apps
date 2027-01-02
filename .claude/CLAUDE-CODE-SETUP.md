# Claude Code setup for this repo

Some of your Claude Code setup now lives in this repo, so pulling it is enough. A few things can only be done on your laptop, one time. Do those in order. Each step says what you should see when it worked.

## 1. Get the files

Open the nit-apps folder in Antigravity, open the terminal, and run:

```
git pull
```

You should see `humanizer/SKILL.md` and `.mcp.json` in the list of changed files.

## 2. Check Node

The Playwright browser tool needs Node 20 or newer. In the same terminal:

```
node -v
```

If it prints `v20` or higher, skip to step 3. If it prints a lower number, or says it is not found, install the LTS version from https://nodejs.org/en/download, then close the terminal, open it again, and run `node -v` once more.

## 3. Start Claude Code and approve the browser tool

Start Claude Code in the nit-apps folder the way you normally do.

The first time it sees `.mcp.json`, it asks if you want to use the `playwright` server from this project. Say yes. To check it later, type `/mcp`. You should see `playwright` with a green dot.

Then test it. Ask Claude Code:

```
Open https://demo.playwright.dev/todomvc and add three todos.
```

A Chrome window should open and type them in. The first run downloads the browser, so give it a minute. If it says the browser is missing, run this once and try again:

```
npx -y playwright install chromium
```

Two things to know about this file. It uses the official Microsoft package (`@playwright/mcp`, https://github.com/microsoft/playwright-mcp). It starts with `cmd /c` because older Claude Code builds on Windows need that wrapper to run `npx`. Newer builds work with or without it, so leave it alone. If you ever run Claude Code in WSL or on a Mac, change `"command": "cmd"` to `"command": "npx"` and delete the first two args.

## 4. The humanizer skill

It is in the repo at `.claude/skills/humanizer/SKILL.md`. Claude Code loads skills from that folder by itself, so there is nothing to install. Test it in a session started in this folder:

```
humanize this: "In today's fast-paced world, our app is not just a tool but a comprehensive solution."
```

It should come back short and plain. It also fires on its own when you ask to make writing sound less like a chatbot.

## 5. OmniRoute: not in the repo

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

## 6. Headroom: not in the repo

Headroom is also real. It squeezes long logs, JSON and tool output before they go to a model, so a big output costs fewer tokens. Source: https://github.com/headroomlabs-ai/headroom. Docs: https://docs.headroomlabs.ai/docs.

It is not in the repo for the same reason: it is a command line tool on your machine, not a project setting. To use it with Claude Code you need `uv` first (https://docs.astral.sh/uv/), then:

```
uv tool install --python 3.13 "headroom-ai[all]"
headroom wrap claude
```

`headroom wrap claude` starts a local proxy and then starts Claude Code through it. That is the whole setup. It is worth trying only if you keep hitting long-output problems. It adds a proxy between you and the model, so if something acts odd, run plain `claude` again and it is back to normal.

## 7. If something breaks

| What you see | Fix |
|---|---|
| `playwright` shows a red dot in `/mcp` | Update Claude Code, then run `claude mcp get playwright` to see the error |
| "npx is not recognized" | Node is missing. Do step 2 again and open a new terminal |
| The browser tool starts but no window opens | Run `npx -y playwright install chromium` once |
| The humanizer skill does not show | Start Claude Code from the nit-apps folder, not from a parent folder |

The repo is public, so both new files are public too. Neither one holds a key or a password, and keep it that way.
