"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type CarouselApi = {
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  index: number;
  count: number;
};

const CarouselContext = React.createContext<CarouselApi | null>(null);

function useCarousel() {
  const ctx = React.useContext(CarouselContext);
  if (!ctx) throw new Error("Carousel components must be used within <Carousel>");
  return ctx;
}

/** shadcn/ui-style Carousel built on a native scroll-snap track (no extra deps). */
export function Carousel({
  children,
  className,
  opts,
}: {
  children: React.ReactNode;
  className?: string;
  opts?: { align?: "start" | "center" };
}) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [count, setCount] = React.useState(0);

  const updateCount = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCount(track.children.length);
  }, []);

  React.useEffect(() => {
    updateCount();
  }, [updateCount]);

  const scrollTo = React.useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[i] as HTMLElement | undefined;
    if (child) track.scrollTo({ left: child.offsetLeft, behavior: "smooth" });
  }, []);

  const scrollPrev = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: -(track.clientWidth * 0.85), behavior: "smooth" });
  }, []);

  const scrollNext = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: track.clientWidth * 0.85, behavior: "smooth" });
  }, []);

  const onScroll = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let min = Infinity;
    children.forEach((child, i) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const d = Math.abs(childCenter - center);
      if (d < min) {
        min = d;
        closest = i;
      }
    });
    setIndex(closest);
  }, []);

  const api = React.useMemo<CarouselApi>(
    () => ({ scrollPrev, scrollNext, scrollTo, index, count }),
    [scrollPrev, scrollNext, scrollTo, index, count],
  );

  return (
    <CarouselContext.Provider value={api}>
      <div className={cn("carousel", className)} data-align={opts?.align ?? "start"}>
        <div
          ref={trackRef}
          className="carousel-track"
          onScroll={onScroll}
          role="region"
          aria-roledescription="carousel"
        >
          {children}
        </div>
      </div>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({ children }: { children: React.ReactNode; className?: string }) {
  return <>{children}</>;
}

export function CarouselItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("carousel-item", className)} role="group" aria-roledescription="slide">
      {children}
    </div>
  );
}

export function CarouselPrevious({ className }: { className?: string }) {
  const { scrollPrev } = useCarousel();
  return (
    <button type="button" className={cn("carousel-arrow carousel-arrow-prev", className)} onClick={scrollPrev} aria-label="Previous slide">
      <ChevronLeft />
    </button>
  );
}

export function CarouselNext({ className }: { className?: string }) {
  const { scrollNext } = useCarousel();
  return (
    <button type="button" className={cn("carousel-arrow carousel-arrow-next", className)} onClick={scrollNext} aria-label="Next slide">
      <ChevronRight />
    </button>
  );
}

export function CarouselDots({ className }: { className?: string }) {
  const { count, index, scrollTo } = useCarousel();
  return (
    <div className={cn("carousel-dots", className)} role="tablist" aria-label="Choose slide">
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={`Go to slide ${i + 1}`}
          className={i === index ? "active" : ""}
          onClick={() => scrollTo(i)}
        />
      ))}
    </div>
  );
}