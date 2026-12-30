# brain-creator

A Claude Code skill that builds and maintains an **AI Brain**: a folder of Markdown files tracking all your projects, ideas, tools, skills, plugins, MCP servers and hooks, so every session starts with full context.

Un skill Claude Code qui construit et maintient un **cerveau IA** : un dossier de fichiers Markdown qui centralise l'état de tous tes projets, idées et outils.

## What it does

- **Setup**: asks for one or more folders containing your projects, scans them (stack, state, git activity, docs, `.claude` config, MCP servers, hooks) and creates the `AI-Brain/` folder with an `INDEX.md` and one sheet per project and tool.
- **Per-project update**: refreshes only the project you are in.
- **Global update**: rescans every configured folder and reports what changed.
- **Discussion journal**: every update records the current AI discussion (tool, prompts, results).
- **Unified context**: `CONTEXTE.md` is rebuilt as one document to hand to any AI.
- **New version notice**: each update checks GitHub for a newer version and asks before installing it. Copies installed before 1.1.0 need one manual reinstall.
- **Trigger phrase**: "mets à jour le brain" / "update brain".

## Optional: conversation tracking band (Windows)

`suivi-discussion-setup` installs a band above the Claude Code prompt: prompt count, files generated in the discussion, a button to update the brain and, if you choose, a button to open an app. It needs a Claude Code version with mod support. Its interface and guide are in French (a few panel labels in English).

To install it, copy `skills/suivi-discussion-setup/` to `~/.claude/skills/suivi-discussion-setup/`, then ask Claude to "install the tracking band". `brain-creator` also offers it at the end of a first setup.

## Optional: Barthélemy dashboard (Windows)

[Barthélemy](https://github.com/Samuel-Teubissi/barthelemy) is a local dashboard of the projects you run with an AI agent. `brain-creator` offers it once, at setup or on a brain update, and installs it only if you agree. It needs Node.js 24 or newer.

## Install

Copy the two folders into your Claude Code config directory:

```
skills/brain-creator/   ->  ~/.claude/skills/brain-creator/
commands/*.md           ->  ~/.claude/commands/
```

On Windows, `~` is `C:\Users\<you>`. Restart Claude Code afterwards.

## Usage

| Command | Effect |
|---|---|
| `/brain-creator` | First-time setup on a new machine |
| `/brain-update` | Update the current project only |
| `/brain-update <path>` | Add a path to the brain and scan it |
| `/brain-update-all` | Full rescan of every configured folder |

## Resulting structure

```
AI-Brain/
├── config.json     scanned folders and exclusions
├── INDEX.md        global index
├── CONTEXTE.md     unified context, generated
├── discussions/    one journal per AI discussion
├── projects/       one sheet per project
├── ideas/          ideas in incubation
├── tools/          skills, plugins, MCP servers, hooks
└── archive/        finished or abandoned projects
```

Sheets are written in French by default. Edit `skills/brain-creator/references/templates.md` and the language rule in `SKILL.md` to change that.

## License

MIT
