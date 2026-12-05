---
name: Fraud Shield — Sci-Fi HUD Console
stitchProjectId: projects/669087375163024266
stitchDesignSystem: assets/4a8fc4e6927242d9bba0641b572091a6
colors:
  viewport-bg: '#020612'
  hud-frame: 'rgba(6, 13, 31, 0.90)'
  hud-panel: 'rgba(8, 17, 40, 0.78)'
  hud-cyan: '#00E5FF'
  accent-violet: '#8B5CF6'
  semantic-safe: '#00FF9D'
  semantic-verify: '#FFB800'
  semantic-high-risk: '#FF2A5F'
  on-surface: '#F8FAFC'
  on-surface-variant: '#94A3B8'
typography:
  headline: Inter
  telemetry: JetBrains Mono
---

## Sci-Fi HUD Console Design System

- **Outer Viewport:** Deep space navy (`#020612`) with a subtle ambient blue underglow along the bottom edge.
- **Centered HUD Console Frame:** `bg-[#060D1F]/90 backdrop-blur-xl` with chamfered corners, thin `1px` cyan circuit-line borders along top and bottom, and glowing electric-cyan (`#00E5FF`) side-wing brackets with outer bloom (`0 0 30px #00E5FF`).
- **3-Column HUD Bento Layout:**
  - **Left:** Evidence Input panel with glowing square cyan/violet Audio, Video, and Screenshot badges, text paste area, and quick demo presets.
  - **Center:** Interactive Three.js `Shield3D` centerpiece above a crisp white title, subtitle, HUD-bordered `Scan for Fraud` CTA, and 3 compact status tiles (`Latency`, `Model Pipeline`, `Zero-Retention`).
  - **Right:** Threat Assessment telemetry stack with circular neon ring-gauge indicators (`Voice/Face Spoof %`, `Urgency Manipulation %`, `Sender Integrity %`) and a glowing line sparkline chart.
- **Zero-Flash View Transition:** 300ms frosted-glass crossfade (`backdrop-blur-md` + opacity + 4px vertical slide) paired with a thin `2px` low-opacity (`25%`) cyan hairline scan gliding smoothly down the HUD frame.
