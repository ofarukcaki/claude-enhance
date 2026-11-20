# Upstream

This repo is a private fork of the `/enhance` mod and the `/enhance-prompt` skill.

| | |
| --- | --- |
| Source | `github.com/OmerFarukOruc/nixos-config` |
| Pinned commit | `dfecdccd2d7539d03d04362e9e64e2a8a8fb06a2` |
| Imported | 2026-11-17; merged up to this commit on 2026-11-20 |

The first commit of this repo holds the upstream files byte for byte. Every later commit is ours.

| Upstream path (under `agents/`) | Path here | sha256 at import |
| --- | --- | --- |
| `claude/mods/enhance/.claude-plugin/plugin.json` | `mods/enhance/.claude-plugin/plugin.json` | `3c7dc61adcf5187f92b80de58dd84eb6363bbe1dc99ca4fa5421f113c7f7ce3d` |
| `claude/mods/enhance/hooks/hooks.json` | `mods/enhance/hooks/hooks.json` | `d842d789476d67282d0f04b7e5fdc68a3d981ccec65dd79cfa2d11eed13fb828` |
| `claude/mods/enhance/hooks/register.tsx` | `mods/enhance/hooks/register.tsx` | `a338372a07dcb859615bc252731370c8da6b56886644596c16599c2163acf2bb` |
| `claude/mods/enhance/hooks/copies.ts` | `mods/enhance/hooks/copies.ts` | `8c06801a1bae89e40aeab34e813a2460221986ef197ac936c82e563b465d5800` |
| `claude/mods/enhance/hooks/reply.ts` | `mods/enhance/hooks/reply.ts` | `a21e778a166880928735cdfe06de9e746cfbdee85475fc5d74833c5eaa4a40f6` |
| `claude/mods/enhance/types/index.d.ts` | `mods/enhance/types/index.d.ts` | `c7e919f2b4ce03ca293c6741dd26a6abffbf47339dcac8a91c9667a5be0d8030` |
| `skills/enhance-prompt/SKILL.md` | `skills/enhance-prompt/SKILL.md` | `94444927f009f32b41a8e3ba51dac3e5f3cba1aadaa66e5f8d2a812fd7406f4b` |

## Pulling a newer upstream version

1. Download the upstream files at the new commit into an empty folder.
2. Diff them against the first commit of this repo (`git show <first-commit>:<path>`) to see what upstream changed.
3. Apply those changes on top of our commits, then update the commit and hashes above.
