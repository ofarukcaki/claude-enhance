# claude-enhance

Private fork of a friend's Claude Code add-on. See `UPSTREAM.md` for the source and the pinned commit.

- `/enhance <draft>` (the mod in `mods/enhance`) starts a copy of the current session on Sonnet 5.5. The copy runs `/enhance-prompt` and puts the finished prompt in the prompt box. A row above the prompt box shows the progress.
- `/enhance-prompt` (the skill in `skills/enhance-prompt`) rewrites a rough draft into a prompt for a new Claude session. It follows the target model's prompting guide from `platform.claude.com`.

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
claude -p --verbose --output-format stream-json --model claude-sonnet-5-5 "Reply with the word OK" \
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

## Known open items

- Leftover cleanup after a Claude Code crash reads `$.state`, which lives only for the session.
- The copy forks the whole parent session onto Sonnet with no cache reuse. Long sessions cost more.
- The skill applies all default rules even to a short draft.
