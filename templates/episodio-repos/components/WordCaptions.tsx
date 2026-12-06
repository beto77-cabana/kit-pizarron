// Subtítulos por palabra (karaoke): palabra activa en amarillo, resto en
// blanco. Máx 42 caracteres por línea, máx 2 líneas (paginación por palabra).
// Motor INTACTO respecto del v1 (100 % de acierto en palabra activa).
// La capa no tiene transform ni reescalado: tamaño nativo.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";

export type CapWord = { word: string; start: number; end: number };

const MAX_CHARS = 42;
const MAX_LINES = 2;

const wrapLines = (words: string[], maxChars: number): string[] => {
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur.length === 0) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
};

export const WordCaptions: React.FC<{
  words: CapWord[];
  sceneStartSec: number;
  fontSize?: number;
  y?: number;
}> = ({ words, sceneStartSec, fontSize = 42, y = 880 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = frame / fps + sceneStartSec;

  let activeIdx = -1;
  for (let i = 0; i < words.length; i++) {
    if (now >= words[i].start && now < words[i].end) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (words[i].start <= now) {
        activeIdx = i;
        break;
      }
    }
  }
  const started = activeIdx >= 0 && words[activeIdx].start <= now;
  const lastEnd = words.length ? words[words.length - 1].end : 0;
  if (!started || activeIdx < 0 || now > lastEnd + 0.6) return null;

  const texts = words.map((w) => w.word);
  const lines = wrapLines(texts, MAX_CHARS);
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += MAX_LINES) {
    pages.push(lines.slice(i, i + MAX_LINES));
  }
  let count = 0;
  let activeLine = 0;
  for (let li = 0; li < lines.length; li++) {
    const cnt = lines[li].split(" ").length;
    if (count + cnt > activeIdx) {
      activeLine = li;
      break;
    }
    count += cnt;
  }
  const pageIdx = Math.min(pages.length - 1, Math.floor(activeLine / MAX_LINES));
  const page = pages[pageIdx];

  let pageStartWord = 0;
  for (let li = 0; li < pageIdx * MAX_LINES; li++) {
    pageStartWord += lines[li].split(" ").length;
  }

  const lineHeight = fontSize * 1.32;
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        width: 1728,
        top: y,
        textAlign: "center",
        fontFamily: TYPE.karaoke.fontFamily,
        fontWeight: TYPE.karaoke.fontWeight,
      }}
    >
      {page.map((line, li) => {
        const lineWords = line.split(" ");
        const lineStartIdx = pageStartWord
          + page.slice(0, li).reduce((acc, l) => acc + l.split(" ").length, 0);
        const spans = lineWords.map((w, wi) => {
          const myIdx = lineStartIdx + wi;
          const isActive = myIdx === activeIdx;
          const op = interpolate(
            now,
            [words[myIdx].start - 0.05, words[myIdx].start + 0.04],
            [0.55, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return (
            <span
              key={wi}
              style={{
                color: isActive ? COLORS.yellow : COLORS.chalk,
                opacity: op,
              }}
            >
              {w}
              {wi < lineWords.length - 1 ? " " : ""}
            </span>
          );
        });
        return (
          <div key={li} style={{ fontSize, lineHeight: `${lineHeight}px` }}>
            {spans}
          </div>
        );
      })}
    </div>
  );
};
