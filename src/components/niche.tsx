import type { ReactNode } from "react";

/**
 * The store's signature shape: a taaq, the arched niche set into a wall to display a lamp or a vase.
 * NicheShape is rendered once in the layout; `.niche` in globals.css clips to it.
 */
export function NicheShape() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <clipPath id="niche-shape" clipPathUnits="objectBoundingBox">
        <path d="M0 1V.34C0 .2 .16 .15 .32 .105 .42 .075 .47 .045 .5 0 .53 .045 .58 .075 .68 .105 .84 .15 1 .2 1 .34V1Z" />
      </clipPath>
    </svg>
  );
}

export function Niche({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`niche ${className}`}>
      <span className="niche-inner">{children}</span>
    </span>
  );
}

function Vase() {
  return (
    <>
      <g fill="none" stroke="#9fc7a4" strokeWidth="3.5" strokeLinecap="round">
        <path d="M100 166C98 130 86 104 70 82M100 166c2-44 6-70 14-98M101 166c8-28 22-44 38-54" />
      </g>
      <g fill="#9fc7a4">
        <path d="M84 108c-16 2-26-4-32-16 16-3 27 3 32 16ZM91 128c-16 6-27 3-36-7 14-7 28-4 36 7ZM107 104c12-6 17-16 16-30-13 5-19 16-16 30ZM118 132c5-14 15-20 30-19-4 14-15 21-30 19Z" />
      </g>
      <g fill="#f4b740">
        <circle cx="69" cy="78" r="11" />
        <circle cx="115" cy="62" r="13" />
        <circle cx="143" cy="109" r="10" />
      </g>
      <g fill="#d98a1c">
        <circle cx="69" cy="78" r="4" />
        <circle cx="115" cy="62" r="5" />
        <circle cx="143" cy="109" r="3.5" />
      </g>
      <path d="M86 162h28v16c0 10 30 20 30 54 0 26-16 48-28 48H84c-12 0-28-22-28-48 0-34 30-44 30-54Z" fill="#f3f7f5" />
      <path d="M57 222c14 10 28-10 43 0s29-10 43 0l1 14c-15 9-29-9-44 0s-29-9-44 0Z" fill="#1b7f86" />
      <path d="M82 162h36v8H82zM66 260h68l-4 8H70z" fill="#1b7f86" />
    </>
  );
}

function Lantern() {
  return (
    <>
      <ellipse cx="100" cy="196" rx="96" ry="104" fill="#f4b740" opacity=".16" />
      <ellipse cx="100" cy="200" rx="66" ry="76" fill="#f4b740" opacity=".22" />
      <circle cx="100" cy="104" r="11" fill="none" stroke="#e0a02a" strokeWidth="5" />
      <path d="M100 114c20 8 36 22 40 38H60c4-16 20-30 40-38Z" fill="#e0a02a" />
      <path d="M62 152h76l8 100H54Z" fill="#ffe3a0" />
      <path d="M100 178c12 16 18 25 18 36a18 18 0 0 1-36 0c0-11 6-20 18-36Z" fill="#f08a24" />
      <path d="M100 200c6 8 9 13 9 19a9 9 0 0 1-18 0c0-6 3-11 9-19Z" fill="#fff6dc" />
      <g fill="none" stroke="#c4841a" strokeWidth="5">
        <path d="M62 152h76l8 100H54ZM87 152l-5 100M113 152l5 100" />
      </g>
      <path d="M46 252h108v12H46zM58 264h84v16H58z" fill="#e0a02a" />
    </>
  );
}

function Bowls() {
  return (
    <>
      <path d="M118 74h20v96h-20z" fill="#f3f7f5" />
      <path d="M128 40c8 11 11 16 11 22a11 11 0 0 1-22 0c0-6 3-11 11-22Z" fill="#f4b740" />
      <path d="M108 170h40l-6 16h-28z" fill="#e0a02a" />
      <path d="M52 134h48c0 26-10 42-18 52H70c-8-10-18-26-18-52Z" fill="#c9573b" />
      <path d="M52 134h48l-1 10H53z" fill="#e58a6b" />
      <path d="M34 186h132v28H34z" fill="#f3f7f5" />
      <path d="M34 186h14v28H34zM150 192h16v4h-16zM150 203h16v4h-16z" fill="#1b7f86" />
      <path d="M44 214h122v30H44z" fill="#f4b740" />
      <path d="M44 214h14v30H44z" fill="#c4841a" />
      <path d="M28 244h136v36H28z" fill="#c9573b" />
      <path d="M28 244h14v36H28z" fill="#93381f" />
    </>
  );
}

const PIECES = [Vase, Lantern, Bowls];

/** A drawn piece for a niche that has no photo yet. */
export function DecorArt({ index }: { index: number }) {
  const Piece = PIECES[index % PIECES.length];
  return (
    <svg className="decor-art" viewBox="0 0 200 280" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <Piece />
    </svg>
  );
}
