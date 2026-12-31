"use client";

import Link from "next/link";
import { useRef } from "react";

import { site } from "@/site.config";

import { LeftIcon, RightIcon } from "./icons";

/** The banners. They move only when the shopper swipes or presses an arrow. */
export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  function move(step: number) {
    const el = track.current;
    if (!el) return;
    const count = el.children.length;
    const now = Math.round(el.scrollLeft / el.clientWidth);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((now + step + count) % count) * el.clientWidth, behavior: calm ? "auto" : "smooth" });
  }
  return (
    <div className="hero">
      <div className="slides" ref={track} tabIndex={0} role="group" aria-label="Featured">
        {site.hero.map((slide, index) => {
          const Title = index === 0 ? "h1" : "h2";
          return (
            <section key={slide.href} className={`slide ${slide.tone}`}>
              <div>
                <p className="ur" lang="ur" dir="rtl">{slide.urdu}</p>
                <Title>{slide.title}</Title>
                <p>{slide.body}</p>
                <Link className={`btn ${slide.tone === "s3" ? "btn-primary" : "btn-pale"}`} href={slide.href}>{slide.cta}</Link>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slide.image} alt={slide.alt} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} />
            </section>
          );
        })}
      </div>
      <div className="hero-nav">
        <button type="button" aria-label="Previous banner" onClick={() => move(-1)}><LeftIcon /></button>
        <button type="button" aria-label="Next banner" onClick={() => move(1)}><RightIcon /></button>
      </div>
    </div>
  );
}
