import type { Copy, Locale } from "./copy";
import type { StudioCard } from "./guide";
import type { Entry } from "./table";

const width = 1080;
const ivory = "#fff3d9";
const gold = "#edce94";

function image(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Studio artwork unavailable"));
    element.src = src;
  });
}

function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not encode studio image"));
    }, "image/png");
  });
}

function download(blob: Blob, filename: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.hidden = true;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Keep the Blob alive while the browser hands it to its download manager.
    window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  }
}

/** Render a keepsake from the visible spread only. No DOM snapshot or private journal text. */
export async function exportCard(
  entry: Entry,
  cards: StudioCard[],
  copy: Copy,
  locale: Locale,
): Promise<void> {
  const { mode, at, placed } = entry;
  if (placed.length < 1 || placed.length > 78) throw new Error("Invalid spread");

  // Three fixed positions include empty slots. Free play uses stable slot numbers
  // so coincident cards stay legible, even if all 78 are stacked on the table.
  const spread =
    mode === "three"
      ? [0, 1, 2].map((slot) => placed.find((p) => p.slot === slot))
      : [...placed].sort((a, b) => a.slot - b.slot);
  const grid = spread.length > 3;
  const columns = grid ? Math.ceil(Math.sqrt(spread.length)) : spread.length;
  const rows = Math.ceil(spread.length / columns);
  const cell = 936 / columns;
  const faceWidth = grid ? Math.min(254, Math.floor(cell * 0.77)) : [0, 368, 330, 268][columns];
  const faceHeight = Math.round(faceWidth * 1.72);
  const labelSize = grid ? Math.min(31, Math.floor(cell * 0.14)) : [0, 48, 40, 34][columns];
  const rowHeight = faceHeight + labelSize * 4 + 28;
  const height = grid ? 300 + rows * rowHeight + 132 : 1350;
  const serif = `Georgia, "Songti ${locale === "zh-TW" ? "TC" : "SC"}", serif`;
  const sans = `"Helvetica Neue", "PingFang ${locale === "zh-TW" ? "TC" : "SC"}", sans-serif`;

  // Fixed backing size (under 3 MP), independent of device pixel ratio.
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  try {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Studio canvas unavailable");
    const text = (
      value: string,
      x: number,
      y: number,
      size: number,
      color: string,
      family = serif,
      max = 900,
    ) => {
      ctx.fillStyle = color;
      ctx.font = `${size}px ${family}`;
      ctx.fillText(value, x, y, max);
    };
    const [lake, mark, back] = await Promise.all([
      image("/tarot-studio/lake.webp"),
      image("/tarot-studio/mark.svg"),
      image("/tarot-studio/back.svg"),
    ]);
    const lakeWidth = (height * lake.naturalWidth) / lake.naturalHeight;
    ctx.drawImage(lake, (width - lakeWidth) / 2, 0, lakeWidth, height);
    const shade = ctx.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, "#02141f66");
    shade.addColorStop(0.47, grid ? "#03121f99" : "#03121f28");
    shade.addColorStop(0.62, "#03121f88");
    shade.addColorStop(1, "#03131fbb");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#d7b57894";
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, width - 68, height - 68);
    ctx.strokeStyle = "#d7b5784a";
    ctx.lineWidth = 1;
    ctx.strokeRect(42, 42, width - 84, height - 84);

    const center = width / 2;
    const top = grid ? 112 : 132;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.drawImage(mark, center - 54, top - 54, 108, 108);
    ctx.fillStyle = "#d7b57899";
    for (const direction of [-1, 1]) {
      ctx.fillRect(center + direction * 84, top, direction * 148, 1);
      ctx.fillRect(center + direction * 218, height - 91, direction * 162, 1);
    }
    text(copy[mode], center, top + 102, grid ? 52 : 62, ivory);
    const time = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(at);
    text(time, center, top + 161, 27, gold, sans);
    text("D E S T I N Y P I X E L", center, height - 90, 25, gold, sans);

    // Load one face at a time: retaining 78 decoded full-resolution images can
    // consume well over 100 MB. Face-down slots never request their artwork.
    for (const [i, piece] of spread.entries()) {
      const row = Math.floor(i / columns);
      const count = Math.min(columns, spread.length - row * columns);
      const x = center + ((i % columns) - (count - 1) / 2) * cell;
      const y = grid ? 300 + row * rowHeight + labelSize * 1.65 : 711 - faceHeight / 2;
      if (mode !== "today") {
        const position =
          mode === "three"
            ? [copy.past, copy.now, copy.future][i]
            : String((piece?.slot ?? i) + 1).padStart(2, "0");
        text(position, x, y - (grid ? labelSize : 51), grid ? labelSize : 31, gold, sans);
      }
      const card = piece?.up ? cards.find((c) => c.id === piece.id) : undefined;
      if (piece?.up && !card) throw new Error("Missing studio face");
      const art = card ? await image(card.image) : back;

      ctx.save();
      ctx.translate(x, y + faceHeight / 2);
      if (card && piece?.reversed) ctx.rotate(Math.PI);
      ctx.beginPath();
      const left = -faceWidth / 2;
      const upper = -faceHeight / 2;
      if (ctx.roundRect) ctx.roundRect(left, upper, faceWidth, faceHeight, faceWidth * 0.048);
      else ctx.rect(left, upper, faceWidth, faceHeight);
      if (piece) {
        ctx.shadowColor = "#000b";
        ctx.shadowBlur = grid ? 9 : 27;
        ctx.fillStyle = "#081b29";
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.clip();
        ctx.drawImage(art, left, upper, faceWidth, faceHeight);
      } else {
        ctx.setLineDash([8, 9]);
      }
      ctx.lineWidth = grid ? 2 : 4;
      ctx.strokeStyle = piece ? gold : "#edce9490";
      ctx.stroke();
      ctx.restore();

      if (!piece) continue;
      const baseline = y + faceHeight + (grid ? labelSize : 62);
      const max = cell * (grid ? 0.96 : 0.94);
      text(card?.name ?? copy.unrevealed, x, baseline, labelSize, ivory, serif, max);
      if (card) {
        text(
          piece.reversed ? copy.reversed : copy.upright,
          x,
          baseline + (grid ? labelSize * 1.23 : 55),
          grid ? labelSize : 28,
          gold,
          sans,
          max,
        );
      }
    }
    download(await png(canvas), `destinypixel-${mode}-${at}.png`);
  } finally {
    canvas.width = canvas.height = 0;
  }
}
