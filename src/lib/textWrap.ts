export type MeasureTextWidthFn = (candidate: string) => number;

function trimToFitWithEllipsis(
  line: string,
  maxWidth: number,
  measureWidth: MeasureTextWidthFn
): string {
  const ellipsis = "…";
  let trimmed = line.trimEnd();
  while (trimmed.length > 0 && measureWidth(`${trimmed}${ellipsis}`) > maxWidth) {
    trimmed = trimmed.slice(0, -1).trimEnd();
  }
  return trimmed.length > 0 ? `${trimmed}${ellipsis}` : ellipsis;
}

/**
 * Membungkus teks ke beberapa baris berdasarkan lebar piksel terukur.
 * Memecah di spasi bila memungkinkan, atau per karakter untuk kata tunggal
 * yang lebih lebar dari maxWidth. Menambahkan "…" hanya jika melebihi maxLines.
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  measureWidth: MeasureTextWidthFn,
  maxLines = 2
): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized || maxWidth <= 0 || maxLines <= 0) {
    return [];
  }

  const lines: string[] = [];
  const words = normalized.split(" ");
  let current = "";
  let overflowed = false;

  const pushLine = (line: string): boolean => {
    if (lines.length < maxLines) {
      lines.push(line);
      return true;
    }
    overflowed = true;
    return false;
  };

  for (let wi = 0; wi < words.length; wi++) {
    const word = words[wi];
    const candidate = current ? `${current} ${word}` : word;

    if (measureWidth(candidate) <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      if (!pushLine(current)) {
        break;
      }
      current = "";
    }

    if (measureWidth(word) <= maxWidth) {
      if (lines.length >= maxLines) {
        overflowed = true;
        break;
      }
      current = word;
      continue;
    }

    // Word itself is wider than maxWidth -> split by character
    let chunk = "";
    for (let ci = 0; ci < word.length; ci++) {
      const ch = word[ci];
      const nextChunk = `${chunk}${ch}`;
      if (measureWidth(nextChunk) <= maxWidth || chunk.length === 0) {
        chunk = nextChunk;
      } else {
        if (!pushLine(chunk)) {
          chunk = "";
          break;
        }
        chunk = ch;
      }
    }
    if (overflowed) break;
    if (chunk) {
      if (lines.length >= maxLines) {
        overflowed = true;
        break;
      }
      current = chunk;
    }
  }

  if (!overflowed && current) {
    if (!pushLine(current)) {
      overflowed = true;
    }
  }

  if (overflowed && lines.length > 0) {
    const lastIdx = lines.length - 1;
    lines[lastIdx] = trimToFitWithEllipsis(
      lines[lastIdx],
      maxWidth,
      measureWidth
    );
  }

  return lines;
}
