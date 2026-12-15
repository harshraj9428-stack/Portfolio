"use client";

import { useEffect, useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";

const DESKTOP_FRAME_COUNT = 192;
const MOBILE_FRAME_COUNT = 96;

function buildPriorityOrder(frameCount: number): number[] {
  const seen = new Set<number>([0]);
  const order: number[] = [];

  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < frameCount; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }

  return order;
}

function findNearestLoadedFrame(
  target: number,
  images: (HTMLImageElement | null)[]
): { index: number; img: HTMLImageElement } | null {
  const exact = images[target];
  if (exact && exact.complete && exact.naturalWidth > 0) {
    return { index: target, img: exact };
  }

  for (let delta = 1; delta < images.length; delta++) {
    const prev = target - delta;
    if (prev >= 0) {
      const img = images[prev];
      if (img && img.complete && img.naturalWidth > 0) {
        return { index: prev, img };
      }
    }
    const next = target + delta;
    if (next < images.length) {
      const img = images[next];
      if (img && img.complete && img.naturalWidth > 0) {
        return { index: next, img };
      }
    }
  }

  return null;
}

export default function ScrollyCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const frameCountRef = useRef<number>(DESKTOP_FRAME_COUNT);
  const lastDrawnFrameRef = useRef<number>(-1);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Subtle push-in parallax on desktop; keep 1:1 on mobile to avoid extra resampling
  const canvasScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stickyEl = stickyRef.current;
    if (!canvas || !stickyEl) return;

    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    const isMobile = window.innerWidth < 768;
    const frameCount = isMobile ? MOBILE_FRAME_COUNT : DESKTOP_FRAME_COUNT;
    const basePath = isMobile ? "/sequence-mobile" : "/sequence";
    const maxDpr = isMobile ? 1.5 : 2;

    frameCountRef.current = frameCount;
    lastDrawnFrameRef.current = -1;
    const images: (HTMLImageElement | null)[] = new Array(frameCount).fill(null);
    imagesRef.current = images;

    let cancelled = false;
    let rafId: number | null = null;
    let pendingForce = false;

    const updateCanvasSize = () => {
      const rect = stickyEl.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      if (
        sizeRef.current.width !== width ||
        sizeRef.current.height !== height ||
        sizeRef.current.dpr !== dpr
      ) {
        sizeRef.current = { width, height, dpr };
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        lastDrawnFrameRef.current = -1;
      }
    };

    const drawCurrentFrame = (force: boolean) => {
      if (cancelled) return;
      const { width, height, dpr } = sizeRef.current;
      if (width === 0 || height === 0) return;

      const targetFrame = Math.min(
        frameCount - 1,
        Math.max(0, Math.round(scrollYProgress.get() * (frameCount - 1)))
      );

      const resolved = findNearestLoadedFrame(targetFrame, images);
      if (!resolved) return;

      if (!force && resolved.index === lastDrawnFrameRef.current) return;

      const { img, index } = resolved;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = width / height;

      let drawWidth: number;
      let drawHeight: number;
      let x: number;
      let y: number;

      if (canvasRatio > imgRatio) {
        drawWidth = width;
        drawHeight = width / imgRatio;
        x = 0;
        y = (height - drawHeight) / 2;
      } else {
        drawWidth = height * imgRatio;
        drawHeight = height;
        x = (width - drawWidth) / 2;
        y = 0;
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.drawImage(img, x, y, drawWidth, drawHeight);
      lastDrawnFrameRef.current = index;
    };

    const scheduleDraw = (force = false) => {
      if (cancelled) return;
      if (force) pendingForce = true;
      if (rafId !== null) return;

      rafId = requestAnimationFrame(() => {
        rafId = null;
        const shouldForce = pendingForce;
        pendingForce = false;
        drawCurrentFrame(shouldForce);
      });
    };

    updateCanvasSize();

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize();
      scheduleDraw(true);
    });
    resizeObserver.observe(stickyEl);

    const unsubscribeScroll = scrollYProgress.on("change", () => {
      scheduleDraw(false);
    });

    const loadFrame = (index: number, highPriority = false): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        if (highPriority && "fetchPriority" in img) {
          (img as HTMLImageElement & { fetchPriority: string }).fetchPriority = "high";
        }

        const done = () => resolve();
        img.onload = async () => {
          if (cancelled) {
            done();
            return;
          }
          if (typeof img.decode === "function") {
            await img.decode().catch(() => {});
          }
          if (cancelled) {
            done();
            return;
          }
          images[index] = img;
          const targetFrame = Math.min(
            frameCount - 1,
            Math.max(0, Math.round(scrollYProgress.get() * (frameCount - 1)))
          );
          if (
            lastDrawnFrameRef.current === -1 ||
            Math.abs(index - targetFrame) < Math.abs(lastDrawnFrameRef.current - targetFrame)
          ) {
            scheduleDraw(true);
          }
          done();
        };
        img.onerror = done;

        const id = index.toString().padStart(3, "0");
        img.src = `${basePath}/frame_${id}.webp`;
      });

    // Load frame 0 first for instant above-the-fold paint, then stream remaining frames with bounded concurrency
    const queue = buildPriorityOrder(frameCount);
    const concurrency = isMobile ? 4 : 6;

    loadFrame(0, true).then(() => {
      if (cancelled) return;
      let cursor = 0;

      const worker = async () => {
        while (!cancelled && cursor < queue.length) {
          const nextIndex = queue[cursor++];
          await loadFrame(nextIndex, false);
        }
      };

      for (let w = 0; w < concurrency; w++) {
        void worker();
      }
    });

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      unsubscribeScroll();
      for (const img of images) {
        if (img) {
          img.onload = null;
          img.onerror = null;
        }
      }
    };
  }, [scrollYProgress]);

  return (
    <div ref={containerRef} className="relative h-[550vh] md:h-[800vh] w-full bg-[#121212]">
      {/* 100dvh for mobile optimization */}
      <div ref={stickyRef} className="sticky top-0 left-0 w-full h-[100dvh] overflow-hidden">
        <motion.canvas
          ref={canvasRef}
          className="w-full h-full block"
          style={{ scale: canvasScale }}
        />

        {/* Dynamic Vignette Overlay purely for visual cinematic depth */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_10%,_#000000_110%)] opacity-90 z-[1]" />
      </div>
    </div>
  );
}
