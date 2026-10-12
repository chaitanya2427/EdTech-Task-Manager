import { useEffect, useState } from "react";

/**
 * CurtainsMixed:
 * Implements the exact transition:
 * effect: [wipe({ direction: 'left', angle: 12 }), iris()]
 * transition: [{ duration: 0.3 }, { duration: 0.5 }]
 *
 * Tailored with Apple-grade dark and light theme colors from our design system:
 * - Dark: Sleek deep midnight space black (#0a0a0c) with glowing Apple blue/indigo rim
 * - Light: Crisp pure pearlescent white/silver-slate (#fbfbfd / #007aff) with subtle iris aperture
 */
export default function CurtainsMixed({ active, onCovered, onComplete }) {
  const [phase, setPhase] = useState("idle"); // 'idle' | 'covering' | 'covered' | 'revealing'

  useEffect(() => {
    if (!active) {
      setPhase("idle");
      return;
    }

    // Step 1: Cover phase - Wipe from right to left with 12 degree angle (0.3s)
    setPhase("covering");

    // At 300ms, screen is fully covered by the wipe
    const coverTimer = setTimeout(() => {
      setPhase("covered");
      if (onCovered) onCovered();

      // Step 2: Reveal phase - Iris circular expand (0.5s)
      setTimeout(() => {
        setPhase("revealing");
      }, 50);
    }, 320);

    // Total animation: 0.3s (wipe) + 0.05s (swap) + 0.5s (iris) = ~870ms
    const completeTimer = setTimeout(() => {
      setPhase("idle");
      if (onComplete) onComplete();
    }, 900);

    return () => {
      clearTimeout(coverTimer);
      clearTimeout(completeTimer);
    };
  }, [active]);

  if (phase === "idle") return null;

  return (
    <div className={`motion-curtains-stage ${phase}`}>
      {/* Wipe Curtain: direction 'left', angle 12deg */}
      <div className="motion-wipe-curtain">
        <div className="motion-wipe-edge-glow" />
      </div>

      {/* Iris Curtain: Circular reveal aperture */}
      <div className="motion-iris-aperture">
        <div className="motion-iris-mask" />
      </div>
    </div>
  );
}
