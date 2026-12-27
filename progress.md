Original prompt: 我想制作一个全新的恐怖游戏3d的 我最后想让他放在网站上玩 最好可以放在github page 当然 也可以用到我cloudfare的账号

Multiplayer, retro, gentle horror. Plan before implementation. See 活着下班开发计划.md. Preview first, no public release yet.

Implemented 1–4 player rooms, office, six rooms, three investigations, shy ghost, settlement, replay, and local solo. WebSocket snapshots with HTTP fallback. Testing pending.

Playwright: independent desktop and touch clients entered a shared code; keyboard traversal recorded three items, both received 520 and returned to lobby. Fixed inverted arrival notice, portrait framing and oversized torch. Added proximity audio and soft shadows.

Final QA: checked 375 × 812 portrait and 1280 × 720 desktop, pause, guide, settings, invalid room, flashlight, four connections plus refusal of fifth and slot reuse. Ran 20 randomized solo collision and scoring loops. Verified the private hosted proxy rewrote the port and two browser tabs joined the same room. Public cross-network testing and permanent Worker hosting are pending authorization. Build: npm ci && bash build.sh && node server.mjs (port 8765).

Playtest follow-up: reproduced adjacent-room hint through the shared wall and zero-volume unmute. Restricted clues to the current room; restore last nonzero volume. Adaptive WebGL scale and simpler lights for slow frames. 920×540 software-rendered Chromium: measured 36 FPS for the hallway in the final warmed-up sample, not a hardware performance guarantee. Fixed a missing import in a local intermediate build before deployment.

Regression: verified 90 room-coordinate checks, 8 task layouts, solo 500, multiplayer 2+1 contributions and matching 520, synchronized replay, touchscreen controls, invalid code, full room, late join rejection and disconnect during readiness. Follow FLOWS.md before further changes.

v0.2 雨夜来电: six themed flats, weather and positional audio, switchboards, clock hands, monitors, radio, rain and toy reactions, distant figure, reduced effects, synchronized folding doors, regional clues and a three-picture report. Gates use explicit open/close intents and reject closure on a player. The photo pass temporarily restores the room and hides teammates, and now frames moving clues from the front.

Local Chromium QA: visited 701–706 and finished solo for 500. Desktop plus 375×812 touch session checked wrong/late codes, controls, shared gates, occupied doorway, long-distance evidence, 2+1 photos and matching 520 reports, replay, and departure after one player readied. Settings restored volume from zero. Short landscape layouts use paired report buttons. SwiftShader in the detailed hallway was about 19 FPS on this test instance. Hardware performance and public cross-network play are not yet measured.

v0.3 Alpha 1 · 查夜人: active guard with sound investigation, line of sight, pursuit, last-seen search, gate unlocking and torch cooldown. Six one-person hideouts, witnessed entry, escape, temporary capture, assisted and timed recovery. Game runs on the shared rule layer for solo and multiplayer.

QA: 10 Node test groups, including 5 safe and 5 witnessed cases per room. Browser checks: solo 500, two players 520 with three pictures each, simultaneous requests for one locker, hidden movement/torch lock, rescue before timer expiry, replay and disconnect. Gallery and initial state samples are in docs/. Four-player v0.3 endurance, cross-network latency, and real phone performance remain open. See FLOWS.md. Commands: npm ci, npm test, npm run build, npm start.

v0.3 Alpha 2 · P1/P2 & multiplayer endurance: added silent quick pings (1 它在我这, 2 快走) with 5s per-player cooldown and 4s HUD display (usable while hidden or caught), muffled lowpass hideout acoustics (extra muffled in 704 sound booth) preserving stereo direction, and cosmetic settlement titles (临时保安, 柜中常客, 强光卫士, 金牌摄影) without affecting payout.

QA (Alpha 2): npm test passes 13/13 (12 unit tests in night.test.mjs + real-server WebSocket integration in multiplayer.test.mjs covering 20x simultaneous 701 hideout contention under simulated 150ms RTT with zero accidental photo/door actions, disconnect occupancy release, 5th-player rejection, quick pings, and 4-player 3-consecutive-rounds endurance settling at 560 with clean replay). Built dist/ via npm run build and verified desktop 1280×720 and mobile 375×812 layouts in live browser with zero console/page errors. Real phone hardware performance and public cross-network deployment remain open.

v1.0.0 · Complete release: added office equipment shop with shift bank persistence (battery stun/cooldown upgrade, stealth shoes, wind-up alarm decoy with 3D model and directional ring), mimic teammate gentle-horror encounter, Cloudflare Workers + Durable Objects room server (worker/index.mjs, worker/room.mjs, worker/wrangler.toml) sharing rules.mjs, ROOM_BASE build injection, and GitHub Pages Actions workflow (.github/workflows/pages.yml). QA: npm test passes 16/16; verified V1.0 UI, shop modal, and 7F transition in live browser.
