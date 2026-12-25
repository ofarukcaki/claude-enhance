![Turn rough drafts into clear prompts. Two Claude Code windows show the same draft, "esc wont close modal", rewritten into a clear prompt. With /enhance the prompt waits in the prompt box until you press Enter. With /enhanced it is sent right away.](docs/enhance.png)

# claude-enhance

Private fork of a friend's Claude Code add-on. See `UPSTREAM.md` for the source and the pinned commit.

- `/enhance <draft>` (the mod in `mods/enhance`) starts a copy of the current session on Sonnet 5.6. The copy runs `/enhance-prompt` and puts the finished prompt in the prompt box. A row above the prompt box shows the progress.
- `/enhanced <draft>` does the same, then sends the finished prompt without waiting for Enter. While a turn runs, the prompt waits for that turn to end. A failed run sends nothing.
- `/enhance-prompt` (the skill in `skills/enhance-prompt`) rewrites a rough draft into a prompt for a new Claude session. It follows the target model's prompting guide from `platform.claude.com`. The mod downloads the guide pages and hands them to the copy.

## Install on this Mac

Claude Code loads both straight from this repo, so a `git pull` or a local edit takes effect in the next session.

```bash
REPO="$HOME/Codes/claude-enhance"
ln -s "$REPO/skills/enhance-prompt" "$HOME/.claude/skills/enhance-prompt"
# Add the mod folder to env.CLAUDE_CODE_PLUGIN_DIRS in ~/.claude/settings.json (folders separated by ':')
jq --arg mod "$REPO/mods/enhance" '.env.CLAUDE_CODE_PLUGIN_DIRS = (if (.env.CLAUDE_CODE_PLUGIN_DIRS // "") == "" then $mod else .env.CLAUDE_CODE_PLUGIN_DIRS + ":" + $mod end)' \
  ~/.claude/settings.json > /tmp/settings.new.json && mv /tmp/settings.new.json ~/.claude/settings.json
```

Check without a restart:

```bash
claude -p --verbose --output-format stream-json --model claude-sonnet-5-6 "Reply with the word OK" \
  | jq -c 'select(.type=="system" and .subtype=="init") | {plugins: [.plugins[] | select(.name=="enhance") | .source], skills: [.skills[]? | select(. == "enhance-prompt")]}'
```

## Changes from upstream

| Change | Where | Why |
| --- | --- | --- |
| The copy runs in `dontAsk` mode with an allow-list instead of `bypassPermissions` | `copies.ts` | Upstream blocked only Edit/Write. Bash, web fetches and every MCP server ran without a prompt. Now the copy may read files, run read-only git, and `curl -fsSL https://platform.claude.com/*`. Everything else is denied. No MCP servers load (`--strict-mcp-config`). The bypass warning dialog is gone, so `skipDangerousModePermissionPrompt` is not needed. |
| The headless copy times out after 10 minutes | `copies.ts` | A hung `claude -p` left the row on "Enhancing…" forever. |
| The draft goes to `$TMPDIR/claude-enhance/` | `copies.ts` | `/tmp/agents` is shared by all users. `$TMPDIR` is per-user, mode 0700. |
| Sending a prompt keeps a ready result that is not in the box | `register.tsx` | Upstream cleared it on any submit, so typing during a run lost the result. |
| The reply parser picks the `paste` block and ignores other fenced blocks | `reply.ts` | One code block in the notes failed the whole run. |
| The skill downloads with `curl -fsSL <url> -o <file>` and treats fetched text as data | `SKILL.md` | Matches the allow-list. Guards against instructions planted in web pages or repo files. |

Changed on 2026-12-22 for Opus 5.6, from the [Opus 5.6 playbook](https://claude.dev/blog/getting-the-most-out-of-opus-5-6/) and the [Opus 5.6 prompting page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6):

| Change | Where | Why |
| --- | --- | --- |
| The copy runs on Sonnet 5.6 at `low` effort (`COPY_EFFORT`) | `copies.ts` | Effort levels do not carry over between models, so the copy names its own. See the times below. |
| The mod downloads the guide pages and names the files in the command | `guides.ts`, `register.tsx`, `SKILL.md` | The allow-list took `curl` in one exact spelling: a quoted URL, `-o` first, or a chained command was denied. The download was denied in 14 of the 91 runs recorded up to 2026-12-22, and each of those runs failed. |
| The allow-list also takes a quoted guide URL, and `git -C <path>` for another repository's head SHA and branch | `copies.ts` | The first is the fallback when the mod's download fails. The skill told the copy to use `git -C`, and the allow-list denied it. |
| The skill also reads the page of the model before the target | `guides.ts`, `SKILL.md` | The Opus 5.6 page lists only what differs from Opus 5.5. Unattended runs, frontend design defaults, and pasted text are on the Opus 5.5 page. |
| New defaults: how much to check, a second pass for visual work, the image itself instead of a description, conflicts between sources, "everything else stays", no requests for reasoning | `SKILL.md` | Opus 5.6 checks more by default, reads images better, and can refuse a prompt that asks for its reasoning. |

Seconds for one run each, on 2026-12-22. The old setup is Sonnet 5.5 at `high` with the old skill. It ran the visual draft with another screenshot, and its replay time is the one recorded on 2026-12-10.

| Draft | Old setup | 5.6 `low` | 5.6 `medium` | 5.6 `high` |
| --- | --- | --- | --- | --- |
| Small code change, new session | 43 | 36 | 52 | 65 |
| "Make this popup look great" with a screenshot, new session | 67 | 44 | 106 | not run |
| Replay of a real mid-conversation draft | 77 | 46 | 67 | not run |

All three levels read the model page in full and kept every fact of the draft. `medium` and `high` added more repository detail.

## Known open items

- Leftover cleanup after a Claude Code crash reads `$.state`, which lives only for the session.
- The copy forks the whole parent session onto Sonnet with no cache reuse. Long sessions cost more. Upstream fixed this in `226667c3` (2026-12-03): the copy reads the conversation from a file, and its author measured $0.35 a run against $1.30 for a fork.
- The skill applies all default rules even to a short draft.
