Original prompt: 我想制作一个全新的恐怖游戏3d的 我最后想让他放在网站上玩 最好可以放在github page 当然 也可以用到我cloudfare的账号

Multiplayer, retro, gentle horror. Plan before implementation. See 活着下班开发计划.md. Preview first, no public release yet.

Implemented 1–4 player rooms, office, six rooms, three investigations, shy ghost, settlement, replay, and local solo. WebSocket snapshots with HTTP fallback. Testing pending.

Playwright: independent desktop and touch clients entered a shared code; keyboard traversal recorded three items, both received 520 and returned to lobby. Fixed inverted arrival notice, portrait framing and oversized torch. Added proximity audio and soft shadows.

Final QA: checked 375 × 812 portrait and 1280 × 720 desktop, pause, guide, settings, invalid room, flashlight, four connections plus refusal of fifth and slot reuse. Ran 20 randomized solo collision and scoring loops. Verified the private hosted proxy rewrote the port and two browser tabs joined the same room. Public cross-network testing and permanent Worker hosting are pending authorization. Build: npm ci && bash build.sh && node server.mjs (port 8765).

Playtest follow-up: reproduced adjacent-room hint through the shared wall and zero-volume unmute. Restricted clues to the current room; restore last nonzero volume. Adaptive WebGL scale and simpler lights for slow frames. 920×540 software-rendered Chromium: measured 36 FPS for the hallway in the final warmed-up sample, not a hardware performance guarantee. Fixed a missing import in a local intermediate build before deployment.

Regression: verified 90 room-coordinate checks, 8 task layouts, solo 500, multiplayer 2+1 contributions and matching 520, synchronized replay, touchscreen controls, invalid code, full room, late join rejection and disconnect during readiness. Follow FLOWS.md before further changes.
