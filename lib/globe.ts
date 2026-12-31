import { RAD, TAU, clamp, easeInOut, mix, seg } from "./motion";

type Vec3 = [number, number, number];
type LonLat = [number, number];
/** Coastline rings of [longitude, latitude]. */
export type Land = number[][][];

const NEW_YORK: LonLat = [-74, 40.7];
const LONDON: LonLat = [-0.1, 51.5];
const TOKYO: LonLat = [139.7, 35.7];

const INK = "#16181d";

/** The clocks for a point in the scene: 4 PM in New York at 0, noon the next day at 1. */
export function clocks(q: number) {
  const newYork = 16 + q * 20;
  const utc = newYork + 5;
  const tokyo = utc + 9;
  const hour = tokyo % 24;
  const answer =
    hour >= 9 && hour < 18 ? "No." : hour >= 18 && hour < 21 ? "Nearly." : hour >= 6 && hour < 9 ? "It’s too early." : "Yes.";
  return { utc, newYork: formatHour(newYork), london: formatHour(utc), tokyo: formatHour(tokyo), answer };
}

function formatHour(h: number) {
  const minutes = Math.floor(((h % 24) * 60) / 10) * 10;
  const hour = Math.floor(minutes / 60) % 24;
  return `${((hour + 11) % 12) + 1}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

export function drawGlobe(g: CanvasRenderingContext2D, W: number, H: number, q: number, land: Land | null, font: string) {
  const { utc } = clocks(q);
  const turn = easeInOut(seg(q, 0, 1));
  const lon0 = mix(-62, -222, turn) * RAD;
  const lat0 = mix(28, 24, turn) * RAD;
  const R = Math.min(H * 0.41, W * 0.44);
  const X = W / 2;
  const Y = H / 2;
  const sinLat0 = Math.sin(lat0);
  const cosLat0 = Math.cos(lat0);

  // Orthographic projection: x, y on the unit disc, z towards the viewer
  const project = (lon: number, lat: number): Vec3 => {
    const l = lon * RAD - lon0;
    const f = lat * RAD;
    const cf = Math.cos(f);
    const sf = Math.sin(f);
    return [cf * Math.sin(l), -(cosLat0 * sf - sinLat0 * cf * Math.cos(l)), sinLat0 * sf + cosLat0 * cf * Math.cos(l)];
  };

  g.fillStyle = "#c4d0e0";
  g.beginPath();
  g.arc(X, Y, R, 0, TAU);
  g.fill();

  g.save();
  g.beginPath();
  g.arc(X, Y, R, 0, TAU);
  g.clip();

  g.fillStyle = "#ffffff";
  for (const ring of land ?? []) {
    // Clip each coastline at the horizon and follow the rim across the hidden part
    const pts = ring.map((p) => project(p[0], p[1]));
    const first = pts.findIndex((p) => p[2] > 0);
    if (first < 0) continue;
    g.beginPath();
    let hiddenFrom: number | null = null;
    let prev = pts[first];
    for (let n = 0; n <= pts.length; n++) {
      const p = pts[(first + n) % pts.length];
      if (p[2] <= 0) {
        if (hiddenFrom === null) hiddenFrom = Math.atan2(prev[1], prev[0]);
        continue;
      }
      if (hiddenFrom !== null) {
        let d = Math.atan2(p[1], p[0]) - hiddenFrom;
        while (d > Math.PI) d -= TAU;
        while (d < -Math.PI) d += TAU;
        for (let m = 0; m <= 12; m++) {
          const a = hiddenFrom + (d * m) / 12;
          g.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * R);
        }
        hiddenFrom = null;
      }
      g.lineTo(X + p[0] * R, Y + p[1] * R);
      prev = p;
    }
    g.closePath();
    g.fill();
  }

  // Night side, in five soft steps
  const sun = project((12 - utc) * 15, -23);
  const angle = Math.atan2(sun[1], sun[0]);
  g.fillStyle = "rgba(28,38,64,.17)";
  for (const edge of [0.06, 0.03, 0, -0.03, -0.06]) {
    g.save();
    g.translate(X, Y);
    g.rotate(angle);
    g.beginPath();
    for (let i = -40; i <= 40; i++) {
      const v = i / 40;
      const u = Math.sqrt(1 - v * v);
      g.lineTo(clamp(-sun[2] * u + edge, -u, u) * R, v * R);
    }
    for (let i = 40; i >= -40; i--) {
      const v = i / 40;
      g.lineTo(-Math.sqrt(1 - v * v) * R - 2, v * R);
    }
    g.closePath();
    g.fill();
    g.restore();
  }
  g.restore();

  g.strokeStyle = "rgba(28,38,64,.25)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(X, Y, R + 1, 0, TAU);
  g.stroke();

  const arc = (from: LonLat, to: LonLat) => {
    const a = toVector(from);
    const b = toVector(to);
    const w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.lineCap = "round";
    g.beginPath();
    let drawing = false;
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const ka = Math.sin((1 - t) * w) / Math.sin(w);
      const kb = Math.sin(t * w) / Math.sin(w);
      const [x, y, z] = a.map((v, n) => v * ka + b[n] * kb);
      const lift = 1 + 0.16 * Math.sin(Math.PI * t);
      const p = project(Math.atan2(y, x) / RAD, Math.asin(clamp(z, -1, 1)) / RAD);
      const visible = p[2] > 0 || Math.hypot(p[0], p[1]) * lift > 1;
      if (visible) {
        const px = X + p[0] * R * lift;
        const py = Y + p[1] * R * lift;
        if (drawing) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      drawing = visible;
    }
    g.stroke();
  };
  arc(NEW_YORK, TOKYO);
  arc(NEW_YORK, LONDON);

  g.font = `500 ${W < 520 ? 14 : 16}px ${font}`;
  g.lineJoin = "round";
  const cities: [LonLat, string][] = [[NEW_YORK, "New York"], [LONDON, "London"], [TOKYO, "Tokyo"]];
  for (const [at, name] of cities) {
    const p = project(...at);
    if (p[2] < 0.08) continue;
    const x = X + p[0] * R;
    const y = Y + p[1] * R;
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x, y, 5, 0, TAU);
    g.fill();
    const flip = x > W - 110;
    const tx = x + (flip ? -13 : 13);
    g.textAlign = flip ? "right" : "left";
    g.lineWidth = 4;
    g.strokeStyle = "rgba(255,255,255,.92)";
    g.strokeText(name, tx, y + 6);
    g.fillText(name, tx, y + 6);
  }
}

function toVector([lon, lat]: LonLat): Vec3 {
  const cf = Math.cos(lat * RAD);
  return [cf * Math.cos(lon * RAD), cf * Math.sin(lon * RAD), Math.sin(lat * RAD)];
}
