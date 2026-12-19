# ANIMATION_MASTER_SPECIFICATION.md

**Phase 04 implementation:** `RotationController` maintains one normalized quaternion with world-axis yaw/pitch composition; delta-time accumulated auto-rotation (speed 0.075 rad/s, direction ±1), exponential damping, idle delay, eased resume blend, explicit pause precedence, reset and reduced-motion state. Pointer interaction pauses auto-rotation but does not pause network clocks. Smooth speed/direction changes verified in browser. A-01/A-02/A-03/A-05/A-13/A-14/A-15/A-16/A-17/A-18 are implemented at engine level; A-11 atmosphere animation is static glow only.

**Phase 03 implementation:** `AnimationClock` supplies one elapsed/delta source with pause, resume, reset, time injection and a 0.1 s jump clamp; no per-particle timers and no React state updates. Node pulse (A-04), connection intensity (A-07), traveling particles (A-09) and analytic trails (A-10) are GPU-driven from shared uniforms; decorative motion (A-06) uses shared deterministic displacement. Automatic rotation (A-01) and reduced-motion handling remain Phase 04. Pause/resume continuity is browser-verified.

Animation system design. Proposed only; no implementation in Phase 01. One authoritative animation clock per instance. No per-particle timers, no per-frame React state updates, no geometry rebuilds per frame.

## Animation inventory

| ID | Animation | Purpose | Default | Config | Time source | Execution | Sync / pause / reduced-motion | Test |
|---|---|---|---|---|---|---|---|---|
| A-01 | Automatic rotation | Continuous globe spin | Enabled | speed, direction, enabled | elapsed | CPU group transform | Continuity required; pause freezes; reduced motion pauses | Set A-01 in register |
| A-02 | Rotation speed change | Smooth speed adjustment | 1× | speed | delta smoothing | CPU | No orientation jump | Set A-02 |
| A-03 | Rotation direction change | Smooth reversal | Forward | direction | delta smoothing | CPU | No orientation jump | Set A-03 |
| A-04 | Node pulse | Breathing brightness | Enabled | amplitude, rate | shared uniform | GPU | Pause freezes phase; reduced motion amplitude 0 | Set A-04 |
| A-05 | Node glow variation | Glow intensity oscillation | Enabled | intensity | shared uniform | GPU | Same clock as A-04 | Set A-05 |
| A-06 | Decorative node movement | Controlled node drift | Enabled | amplitude, speed | shared uniform / single typed-array pass | GPU/CPU | Shared positions with A-17 | Set A-06 |
| A-07 | Connection intensity | Line brightness variation | Enabled | intensity, rate | shared uniform | GPU | Same clock | Set A-07 |
| A-08 | Connection glow | Glow pulsing | Enabled | intensity | shared uniform | GPU | Same clock | Set A-08 |
| A-09 | Traveling data particles | Head motion along curves | Enabled | speed, frequency | shared uniform | GPU | Must follow A-17 paths; pause freezes | Set A-09 |
| A-10 | Data trails | Fading tail behind head | Enabled | trail length | shared uniform | GPU | Same phase as A-09 | Set A-10 |
| A-11 | Atmospheric animation | Subtle rim breathing | Optional | intensity, rate | shared uniform | GPU | Disabled under reduced motion | Set A-11 |
| A-12 | Continent twinkle | Optional land shimmer | Disabled | amplitude, rate | shared uniform | GPU | Toggle test | Set A-12 |
| A-13 | Mouse rotation | Pointer drag | Enabled | sensitivity | input events | CPU | Damped; auto resume A-16 | Set A-13 |
| A-14 | Touch rotation | Touch drag | Enabled | sensitivity | input events | CPU | Damped; auto resume A-16 | Set A-14 |
| A-15 | Rotation damping | Smooth inertia | Enabled | damping factor | delta | CPU | No snapping | Set A-15 |
| A-16 | Auto-rotation resumption | Return to automatic spin | Enabled | delay, ease | elapsed | CPU | No orientation jump | Set A-16 |
| A-17 | Camera reset | Return to default framing | On request | duration | elapsed | CPU | Preserves animation continuity | Set A-17 |
| A-18 | Pause and resume | Freeze/restore all animations | On request | — | clock control | Both | Resume without jump | Set A-18 |

## Rules

1. One `elapsed` and one `delta` per instance; all time-driven visuals read the same values.
2. Time-based, never frame-count based.
3. Rotation speed/direction changes modify angular velocity, never absolute orientation directly.
4. Nodes, connection curves and data particles use a shared deterministic position/path function (NR-07). Moving endpoints update one typed array per frame; shaders read the same data.
5. GPU for per-vertex/per-particle effects; CPU only for the single group transform and shared path parameters.
6. Pause stops clock advancement while preserving phase; resume continues from the same phase.
7. Reduced-motion preference disables or reduces decorative motion only; the globe and required network animations remain available by default unless the consumer opts out.
8. No automatic quality or animation removal due to viewport width.
9. Every animation has an acceptance test in `docs/TEST_CASE_REGISTER.md` and a requirement reference in `docs/MASTER_PROJECT_REQUIREMENTS.md`.

## Prohibited

Per-particle `setInterval`/`setTimeout`; per-frame React state updates; per-frame geometry/material creation; independent clocks per layer; orientation jumps on parameter changes.
