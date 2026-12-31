"use client";

import type { PublicImage } from "@commerce/sdk";
import { useState } from "react";

import { CloseIcon, SearchIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-card";
import { useDialog } from "@/components/use-dialog";
import { imageUrl } from "@/lib/format";

export function Gallery({ images, name, slug, active, onPick }: { images: PublicImage[]; name: string; slug: string; active: number; onPick: (index: number) => void }) {
  const [open, setOpen] = useState(false);
  const [near, setNear] = useState(false);
  const close = () => {
    setOpen(false);
    setNear(false);
  };
  const dialog = useDialog(open, close);
  const image = images[active] ?? images[0];
  if (!image) return <div className="gal"><ProductImage slug={slug} image={null} alt={name} sizes="58vw" /></div>;
  return (
    <div className="gal">
      <button type="button" className="gal-main" onClick={() => setOpen(true)} aria-label={`Zoom in on ${name}`}>
        <ProductImage image={image} alt={name} sizes="(max-width: 900px) 100vw, 58vw" min={1200} priority />
        <span className="hint"><SearchIcon /></span>
      </button>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((thumb, index) => (
            <button key={thumb.id} type="button" aria-current={index === active} aria-label={`Photo ${index + 1}`} onClick={() => onPick(index)}>
              <ProductImage image={thumb} alt="" sizes="110px" min={200} />
            </button>
          ))}
        </div>
      )}
      <dialog className="zoom" aria-label={`${name}, large photo`} {...dialog}>
        <button type="button" className="iconbtn" aria-label="Close photo" onClick={close}><CloseIcon /></button>
        {open && (
          <div className="pane">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(image, 4000)} alt={image.alt_text || name} className={near ? "near" : ""} onClick={() => setNear(!near)} />
          </div>
        )}
      </dialog>
    </div>
  );
}
