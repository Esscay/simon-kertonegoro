"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * Hero: one portrait of Simon, full screen, with the name over the bottom
 * gradient. The scroll cue fades as the page starts to move.
 */
export default function Hero() {
  const { scrollY } = useScroll();
  const cueOpacity = useTransform(
    scrollY,
    [0, 55, 105, 150],
    [1, 0.88, 0.45, 0]
  );

  return (
    <section className="relative h-svh overflow-hidden">
      <Image
        src="/simon-portrait-r.webp"
        alt="Simon Kertonegoro"
        fill
        priority
        quality={90}
        sizes="100vw"
        className="object-cover object-[50%_30%]"
      />

      {/* Bottom gradient into the page background */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep to-transparent" />

      {/* Scroll cue + name (persistent) */}
      <div className="absolute inset-x-0 bottom-14 flex flex-col items-center text-center px-6">
        <motion.div style={{ opacity: cueOpacity }} className="mb-8">
          <button
            type="button"
            aria-label="Scroll to next section"
            onClick={() =>
              document
                .getElementById("shipped")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="flex cursor-pointer flex-col items-center gap-2 text-white/60 transition-colors hover:text-white"
          >
            <span className="text-[11px] tracking-[0.3em] uppercase">
              Scroll
            </span>
            {/* static line with a down arrow pulsing along it */}
            <span
              className="relative block h-10 w-px"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(255,255,255,0.55), rgba(255,255,255,0.3), transparent)",
              }}
            >
              <motion.span
                style={{ x: "-50%" }}
                animate={{ y: [0, 32], opacity: [0, 1, 1, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.6,
                  ease: "easeIn",
                  repeatDelay: 0.4,
                }}
                className="absolute left-1/2 top-0 block"
              >
                {/* thick solid triangle pointing down */}
                <span
                  className="block h-0 w-0"
                  style={{
                    borderLeft: "6px solid transparent",
                    borderRight: "6px solid transparent",
                    borderTop: "9px solid rgba(255,255,255,0.95)",
                    filter: "drop-shadow(0 0 5px rgba(255,255,255,0.8))",
                  }}
                />
              </motion.span>
            </span>
          </button>
        </motion.div>
        <h1 className="pb-3 font-display text-4xl sm:text-6xl font-bold tracking-tight text-white drop-shadow-[0_2px_24px_var(--shadow-deep)]">
          Simon Kertonegoro
        </h1>
        <p className="mt-1 flex items-center gap-4 text-xs sm:text-sm tracking-[0.35em] uppercase text-white/70">
          <span
            aria-hidden
            className="hidden sm:block h-px w-10 bg-gradient-to-r from-transparent to-accent-1/70"
          />
          Full-Stack Developer · Technical Lead
          <span
            aria-hidden
            className="hidden sm:block h-px w-10 bg-gradient-to-l from-transparent to-accent-2/70"
          />
        </p>
      </div>
    </section>
  );
}
