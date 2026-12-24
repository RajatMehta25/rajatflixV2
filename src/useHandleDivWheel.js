import { useEffect } from "react";

const RAIL_SELECTOR = ".rowPoster, .media-row, .episode-strip, .chip-row, .category-row, [data-hscroll]";

// Converts vertical wheel input into horizontal scroll for the nearest
// horizontal rail under the pointer (songs, posters, series/movies, channels).
// Only intercepts the wheel when that rail can actually scroll further.
const useHandleDivWheel = (incomingRef) => {
  useEffect(() => {
    const root = incomingRef?.current;
    if (!root) return undefined;

    const getRail = (target) => {
      const rail = target instanceof Element ? target.closest(RAIL_SELECTOR) : null;
      if (rail && root.contains(rail)) return rail;
      if (root.matches?.(RAIL_SELECTOR)) return root;
      return null;
    };

    const handleWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const element = getRail(event.target);
      if (!element || element.scrollWidth <= element.clientWidth) return;

      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1);
      const maxScroll = element.scrollWidth - element.clientWidth;
      const canScroll = delta > 0 ? element.scrollLeft < maxScroll - 1 : element.scrollLeft > 1;
      if (!canScroll) return;

      event.preventDefault();
      element.scrollLeft = Math.max(0, Math.min(maxScroll, element.scrollLeft + delta));
    };

    root.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      root.removeEventListener("wheel", handleWheel);
    };
  }, [incomingRef]);
};

export default useHandleDivWheel;
