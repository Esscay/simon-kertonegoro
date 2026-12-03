import { Archivo } from "next/font/google";

const archivo = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], display: "swap" });

/**
 * Sibling of the hub's "About Simon" tag on inner pages: always on, pinned top
 * left, and it takes you back to the home page (the hub at /).
 * Same look as the tag in public/hub/index.html.
 */
export default function HomeTag() {
  return (
    <a
      href="/"
      aria-label="Back to the home page"
      className={`${archivo.className} group fixed left-[clamp(16px,2.4vw,40px)] top-[calc(clamp(16px,2.4vw,40px)*0.8)] z-50 inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[rgba(3,22,28,0.6)] py-0 pl-2 pr-5 text-[13px] font-extrabold uppercase leading-none tracking-[0.12em] text-white no-underline shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] backdrop-blur-md transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:bg-[rgba(3,22,28,0.8)] hover:shadow-[inset_0_0_0_1px_rgba(95,242,234,0.55),0_6px_22px_rgba(0,0,0,0.25)] active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white sm:text-sm`}
      style={{ fontStretch: "110%" }}
    >
      <span
        aria-hidden
        className="-ml-1 mr-0.5 grid h-[26px] w-[26px] flex-none place-items-center rounded-full bg-[#5FF2EA] text-[#06232A] shadow-[0_0_12px_rgba(95,242,234,0.55)] transition-transform group-hover:-translate-x-[3px]"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.5 8h-9M7.5 4l-4 4 4 4" />
        </svg>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hub/menu/simon_avatar.png"
        alt=""
        width={34}
        height={34}
        className="h-[30px] w-[30px] flex-none rounded-full shadow-[0_0_0_2px_#5FF2EA,0_0_14px_rgba(46,230,240,0.45)] sm:h-[34px] sm:w-[34px]"
      />
      Home
    </a>
  );
}
