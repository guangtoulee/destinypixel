import { beadLayout, stoneById, type Bracelet } from "@/lib/bracelet-board";
import { crystalTrio } from "@/lib/atelier-chart";
import type { CrystalChartCopy } from "@/lib/atelier-guide";
import type { AtelierPanelCopy } from "@/lib/atelier-panel-copy";
import type { Gemstone } from "@/lib/energy-style";

type Context = CanvasRenderingContext2D;
const turn = 2 * Math.PI;

function disk(ctx: Context, x: number, y: number, r: number, color: string | CanvasGradient) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, turn);
  ctx.fill();
}

// Use the same colour, texture and light direction in the palette, on the ring
// and in the export. Keep the inclusions stable across re-renders.
export function paintGem(ctx: Context, stone: Gemstone, x: number, y: number, r: number, index = 0) {
  const { accent, color, texture } = stone;
  let seed = 353 * (index + 1) + stone.id.charCodeAt(0);
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(r,r);
  const light = ctx.createRadialGradient(-.32,-.33,.05,0,0,1);
  light.addColorStop(0, accent);
  light.addColorStop(.62, color);
  light.addColorStop(1, color);
  disk(ctx,0,0,1,light);
  ctx.clip();
  ctx.save();
  ctx.rotate((random() - .5) * 2);
  if (texture === "cloud" || texture === "grain" || texture === "clear") {
    const grain = texture === "grain";
    for (let i=0; i < (grain ? 165 : 36); i++) {
      const x = random() * 2 - 1, y = random() * 2 - 1;
      const radius = (grain ? .018 : .07) + random() * (grain ? .049 : .52);
      const mist = ctx.createRadialGradient(x,y,0,x,y,radius);
      mist.addColorStop(0, grain && i % 4 === 0 ? "#ffe5a3" : i % 3 ? accent : "#271836");
      mist.addColorStop(1, "#ffffff00");
      ctx.globalAlpha = grain ? .8 : texture === "clear" ? .085 : .28;
      disk(ctx,x,y,radius,mist);
    }
  }
  if (texture === "silk" || texture === "metallic" || texture === "grain") {
    const metal = texture === "metallic";
    const stripe = ctx.createLinearGradient(-.78,0,.88,0);
    stripe.addColorStop(0, "#0c0b2b66");
    stripe.addColorStop(.34, accent);
    stripe.addColorStop(.52, "#ffffff90");
    stripe.addColorStop(.72, "#1b162799");
    stripe.addColorStop(1, accent);
    ctx.globalAlpha = metal ? .96 : texture === "grain" ? .2 : .68;
    disk(ctx,0,0,1,stripe);
    for (let i=0; i<55; i++) {
      const offset = random()*2 - 1;
      ctx.strokeStyle = i%2 ? accent : "#27131b";
      ctx.globalAlpha = random() * (metal ? .09 : .23);
      ctx.lineWidth = .005+random()*.023;
      ctx.beginPath();
      ctx.moveTo(offset,-1);
      ctx.quadraticCurveTo(offset-.18,0,offset+.15,1);
      ctx.stroke();
    }
  }
  ctx.restore();
  const edge = ctx.createRadialGradient(-.18,-.27,.26,0,0,1);
  edge.addColorStop(0,"#18102b00");
  edge.addColorStop(.73,"#1915284f");
  edge.addColorStop(.94,"#09071387");
  edge.addColorStop(1,"#32223e44");
  disk(ctx,0,0,1,edge);
  const glow = ctx.createRadialGradient(.28,.61,0,.28,.61,.58);
  glow.addColorStop(0,accent);
  glow.addColorStop(1,"#ffffff00");
  ctx.globalAlpha = .64;
  disk(ctx,0,0,1,glow);
  ctx.globalAlpha = .97;
  ctx.rotate(-.57);
  ctx.fillStyle = "#fffcf2e8";
  ctx.beginPath();
  ctx.ellipse(0,-.63,.285,.117,0,0,turn);
  ctx.fill();
  disk(ctx,-.405,-.49,.067,"#ffffffad");
  ctx.lineWidth = .028;
  ctx.strokeStyle = "#fffbe4b0";
  ctx.beginPath();
  ctx.arc(0,0,.91,-2.52,-1.26);
  ctx.stroke();
  ctx.restore();
}

// The public chart never takes an editor state, a birth date or a visitor URL.
export function exportCrystalChart(panel: AtelierPanelCopy, chart: CrystalChartCopy, publicUrl: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 1800;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const paper = ctx.createLinearGradient(0, 0, 1440, 1800);
  paper.addColorStop(0, "#f7e9cc");
  paper.addColorStop(.42, "#fffdf7");
  paper.addColorStop(1, "#efe8f5");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1440, 1800);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#ad885c99";
  ctx.strokeRect(34, 34, 1372, 1732);
  ctx.textAlign = "center";
  ctx.fillStyle = "#835522";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("DestinyPixel", 720, 128);
  ctx.fillStyle = "#332344";
  ctx.font = "64px Georgia, serif";
  ctx.fillText(chart.title, 720, 228, 1240);

  for (const [row, { element, ids }] of crystalTrio.entries()) {
    const y = 308 + 251 * row;
    ctx.fillStyle = "#b59c7d77";
    ctx.fillRect(94, y, 1252, 2);
    ctx.textAlign = "left";
    ctx.fillStyle = "#412e55";
    ctx.font = "52px Georgia, serif";
    ctx.fillText(panel.elements[element], 108, y + 112, 310);
    ctx.fillStyle = "#665976";
    ctx.font = "28px system-ui, sans-serif";
    ctx.fillText(chart.colors[element], 108, y + 164, 310);
    ctx.textAlign = "center";
    for (const [col, id] of ids.entries()) {
      const x = 575 + col * 307;
      const stone = stoneById.get(id)!;
      ctx.save();
      ctx.shadowColor = "#38294355";
      ctx.shadowOffsetY = 9;
      ctx.shadowBlur = 15;
      disk(ctx, x, y + 104, 64, stone.color);
      ctx.restore();
      paintGem(ctx, stone, x, y + 104, 64);
      ctx.fillStyle = "#342843";
      ctx.fillText(panel.stones[id].name, x, y + 218, 282);
    }
  }
  ctx.fillStyle = "#5a486b";
  ctx.font = "26px system-ui, sans-serif";
  ctx.fillText(chart.chartNote, 720, 1625, 1190);
  ctx.fillStyle = "#71512c";
  ctx.font = "32px Georgia, serif";
  ctx.fillText(publicUrl.replace(/^https:\/\//, ""), 720, 1700, 1210);
  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png"));
}

export function exportBracelet(board: Bracelet, name: (stone: Gemstone) => string, fit: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const size = 1600;
  const ring = 1130;
  canvas.width = size;
  canvas.height = 1900;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const paper = ctx.createLinearGradient(0,0,size,canvas.height);
  paper.addColorStop(0,"#f6e8cc");
  paper.addColorStop(.54,"#fffbf2");
  paper.addColorStop(1,"#ede6f0");
  ctx.fillStyle = paper;
  ctx.fillRect(0,0,size,canvas.height);
  ctx.strokeStyle = "#ae8b5466";
  ctx.lineWidth = 2;
  ctx.strokeRect(38,38,1524,1824);
  ctx.fillStyle = "#51415e";
  ctx.textAlign = "center";
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText("DestinyPixel",800,138);
  ctx.font = '27px Georgia, serif';
  ctx.fillStyle = "#85613a";
  ctx.fillText("✦     B R A C E L E T      A T E L I E R     ✦",800,198);
  const cy = 804;
  disk(ctx,800,cy,ring/2,"#fffdf6bc");
  ctx.stroke();
  disk(ctx,800,cy,ring/2-12,"#ffffff00");
  ctx.stroke();
  for (const [i,slot] of beadLayout(board.count).entries()) {
    const x = 800 + (slot.x - .5)*ring;
    const y = cy + (slot.y - .5)*ring;
    const r = slot.diameter*ring/2;
    const stone = stoneById.get(board.ids[i]);
    if (stone) {
      ctx.save();
      ctx.shadowColor = "#35233e5c";
      ctx.shadowOffsetY = 11;
      ctx.shadowBlur = 16;
      disk(ctx,x,y,r*.98,stone.color);
      ctx.restore();
      paintGem(ctx,stone,x,y,r,i);
    } else {
      ctx.setLineDash([4,6]);
      disk(ctx,x,y,r*.96,"#f3eadc66");
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.fillStyle = "#322640";
  ctx.font = "68px Georgia,serif";
  ctx.fillText(`${board.size} mm`,800,cy-24);
  ctx.font = "38px system-ui, sans-serif";
  ctx.fillText(`${fit}   ·   ${board.ids.length} / ${board.count}`,800,cy+64,520);
  const stones = [...new Set(board.ids)].map(id=>stoneById.get(id)!);
  const columns = Math.min(stones.length,4);
  const column = 1380 / columns;
  const rows = Math.ceil(stones.length/columns);
  const row = Math.min(95, 380 / rows);
  ctx.textAlign = "left";
  ctx.font = "30px system-ui, sans-serif";
  ctx.fillStyle = "#3a3047";
  stones.forEach((stone,i)=>{
    const x = 110+(i%columns)*column;
    const y = 1604 - row * (rows-1)/2 + row*Math.floor(i/columns);
    const label = `${name(stone)} × ${board.ids.filter(id=>id===stone.id).length}`;
    const pos = x + Math.max(32, (column - ctx.measureText(label).width - 52)/2);
    paintGem(ctx,stone,pos-12,y,21);
    ctx.fillText(label,pos+24,y+10,column - 88);
  });
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png"));
}
