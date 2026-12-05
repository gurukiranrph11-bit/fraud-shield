/**
 * Deep space navy (#020612) viewport backdrop with a subtle blue
 * ambient underglow along the bottom edge. Keeps the background dark at all times.
 */
export default function CyberBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#020612]"
    >
      {/* Subtle top-center cool telemetry vignette */}
      <div className="absolute left-1/2 top-0 h-72 w-[56rem] -translate-x-1/2 rounded-full bg-[#0066FF]/10 blur-[140px]" />

      {/* Subtle blue ambient underglow at the bottom */}
      <div className="absolute -bottom-32 left-1/2 h-80 w-[72rem] -translate-x-1/2 rounded-full bg-[#00A3FF]/20 blur-[150px]" />
      <div className="absolute -bottom-16 left-1/4 h-48 w-[34rem] rounded-full bg-[#00E5FF]/10 blur-[120px]" />
    </div>
  )
}
