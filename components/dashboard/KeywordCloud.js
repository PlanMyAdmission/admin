"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_HEIGHT = 320;
const MAX_WORDS = 60;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getShade(weight) {
  const normalized = clamp(weight ?? 0, 0, 1);
  const channel = Math.round(48 + (1 - normalized) * 140);
  return `rgb(${channel}, ${channel}, ${channel})`;
}

function buildWords(keywords, width) {
  const list = (keywords || []).slice(0, MAX_WORDS);
  const maxCount = list[0]?.count || 1;
  const wordDensityScale = clamp(
    Math.sqrt(28 / Math.max(list.length, 28)),
    0.72,
    1,
  );
  const baseMinFont = width < 480 ? 11 : 12;
  const baseMaxFont = width < 480 ? 22 : width < 900 ? 28 : 34;
  const minFont = Math.max(10, Math.round(baseMinFont * wordDensityScale));
  const maxFont = Math.max(
    minFont + 8,
    Math.round(baseMaxFont * wordDensityScale),
  );

  return list.map((keyword, index) => {
    const normalizedWeight = clamp(keyword.weight ?? keyword.count ?? 0, 0, 1);
    const scaledWeight = Math.pow(normalizedWeight, 1.35);

    return {
      text: keyword.word,
      count: keyword.count,
      weight: normalizedWeight,
      fontSize: clamp(
        minFont + scaledWeight * (maxFont - minFont),
        minFont,
        maxFont,
      ),
      fontWeight: keyword.count > maxCount * 0.7 ? 600 : 400,
      index,
    };
  });
}

export default function KeywordCloud({ keywords = [] }) {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({
    width: 0,
    height: DEFAULT_HEIGHT,
  });
  const [placedWords, setPlacedWords] = useState([]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;

    const updateDimensions = () => {
      const nextWidth = Math.round(node.clientWidth);
      const nextHeight = Math.round(node.clientHeight) || DEFAULT_HEIGHT;

      setDimensions((current) => {
        if (current.width === nextWidth && current.height === nextHeight) {
          return current;
        }

        return { width: nextWidth, height: nextHeight };
      });
    };

    updateDimensions();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateDimensions);
      observer.observe(node);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const words = useMemo(
    () => buildWords(keywords, dimensions.width),
    [dimensions.width, keywords],
  );

  useEffect(() => {
    if (!words.length || !dimensions.width || !dimensions.height) {
      setPlacedWords([]);
      return undefined;
    }

    let active = true;
    let layout;

    const runLayout = async () => {
      try {
        const d3CloudModule = await import("d3-cloud");
        const createCloud =
          d3CloudModule.default?.default ||
          d3CloudModule.default ||
          d3CloudModule;

        layout = createCloud()
          .size([dimensions.width, dimensions.height])
          .words(words.map((word) => ({ ...word, size: word.fontSize })))
          .padding(dimensions.width < 480 ? 3 : 5)
          .rotate(() => 0)
          .font("sans-serif")
          .fontSize((word) => word.size)
          .on("end", (nextWords) => {
            if (active) {
              setPlacedWords(nextWords);
            }
          });

        layout.start();
      } catch (error) {
        console.error("Failed to render keyword cloud", error);
        if (active) {
          setPlacedWords([]);
        }
      }
    };

    runLayout();

    return () => {
      active = false;
      if (layout?.stop) {
        layout.stop();
      }
    };
  }, [dimensions.height, dimensions.width, words]);

  return (
    <div
      ref={containerRef}
      className="relative h-[320px] w-full overflow-hidden"
    >
      <svg
        aria-label="Keyword cloud"
        className="h-full w-full"
        viewBox={`0 0 ${dimensions.width || 1} ${dimensions.height || DEFAULT_HEIGHT}`}
        role="img"
      >
        {placedWords.map((word) => (
          <text
            key={`${word.text}-${word.index}`}
            fill={getShade(word.weight)}
            fontSize={word.size}
            fontWeight={word.fontWeight}
            textAnchor="middle"
            transform={`translate(${word.x + dimensions.width / 2}, ${word.y + dimensions.height / 2}) rotate(${word.rotate || 0})`}
          >
            <title>{`${word.text}: ${word.count} occurrences`}</title>
            {word.text}
          </text>
        ))}
      </svg>

      {!placedWords.length && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-xs text-[#888888]">Preparing keyword cloud...</p>
        </div>
      )}
    </div>
  );
}
