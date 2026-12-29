"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Photo } from "@/components/shared";
import { MotionReveal } from "@/components/motion-reveal";
import type { GalleryItem } from "@/lib/types";

function GalleryDirectoryCard({ item, onOpen }: { item: GalleryItem; onOpen: (item: GalleryItem) => void }) {
  return (
    <button
      type="button"
      className="gallery-card"
      onClick={() => onOpen(item)}
      aria-label={`View ${item.caption || item.alt_text || "photo"}`}
    >
      <Photo src={item.image_url} className="gallery-photo" label={item.alt_text || item.caption} />
      <div className="gallery-card-overlay">
        <div><span>{item.category}</span><h3>{item.caption || item.alt_text || "Moment"}</h3></div>
        <ArrowUpRight size={20} />
      </div>
    </button>
  );
}

export function GalleryDirectory({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const categories = useMemo(() => ["All", ...new Set(items.map((item) => item.category))], [items]);
  const filtered = filter === "All" ? items : items.filter((item) => item.category === filter);
  const selectedIndex = selected ? items.findIndex((item) => item.id === selected.id) : -1;

  const move = useCallback((direction: number) => {
    if (selectedIndex < 0 || items.length < 2) return;
    setSelected(items[(selectedIndex + direction + items.length) % items.length]);
  }, [items, selectedIndex]);

  useEffect(() => {
    if (!selected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [move, selected]);

  return (
    <>
      <div className="gallery-toolbar gallery-directory-toolbar">
        <div className="gallery-filters" role="group" aria-label="Filter gallery photographs">
          {categories.map((category) => (
            <button key={category} type="button" className={filter === category ? "filter-active" : ""} aria-pressed={filter === category} onClick={() => setFilter(category)}>
              {category}
            </button>
          ))}
        </div>
        <span className="gallery-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? "moment" : "moments"}</span>
      </div>
      {filtered.length > 0 ? (
        <MotionReveal className="gallery-grid" delay={0.05}>
          {filtered.map((item, index) => (
            <div key={item.id} className={index === 0 ? "gallery-tall" : index === 3 ? "gallery-wide" : ""}>
              <GalleryDirectoryCard item={item} onOpen={setSelected} />
            </div>
          ))}
        </MotionReveal>
      ) : (
        <p className="members-directory-empty">No photographs in this collection yet.</p>
      )}
      {selected && (
        <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={selected.caption || selected.alt_text || "Gallery photograph"} onClick={() => setSelected(null)}>
          <button type="button" className="gallery-lightbox-close" aria-label="Close gallery" onClick={() => setSelected(null)}><X size={22} /></button>
          {items.length > 1 && (
            <>
              <button type="button" className="gallery-lightbox-nav gallery-lightbox-prev" aria-label="Previous photograph" onClick={(event) => { event.stopPropagation(); move(-1); }}><ChevronLeft size={24} /></button>
              <button type="button" className="gallery-lightbox-nav gallery-lightbox-next" aria-label="Next photograph" onClick={(event) => { event.stopPropagation(); move(1); }}><ChevronRight size={24} /></button>
            </>
          )}
          <div className="gallery-lightbox-content" onClick={(event) => event.stopPropagation()}>
            <Photo src={selected.image_url} className="gallery-lightbox-photo" label={selected.alt_text || selected.caption} />
            <div><span>{selected.category}</span><h3>{selected.caption || selected.alt_text || "Moment"}</h3></div>
          </div>
        </div>
      )}
    </>
  );
}
