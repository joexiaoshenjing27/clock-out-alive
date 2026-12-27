Original prompt: 我想制作一个全新的恐怖游戏3d的 我最后想让他放在网站上玩 最好可以放在github page 当然 也可以用到我cloudfare的账号

Multiplayer, retro, gentle horror. Plan before implementation. See 活着下班开发计划.md. Preview first, no public release yet.

Implemented 1–4 player rooms, office, six rooms, three investigations, shy ghost, settlement, replay, and local solo. WebSocket snapshots with HTTP fallback. Testing pending.

Playwright: independent desktop and touch clients entered a shared code; keyboard traversal recorded three items, both received 520 and returned to lobby. Fixed inverted arrival notice, portrait framing and oversized torch. Added proximity audio and soft shadows.
