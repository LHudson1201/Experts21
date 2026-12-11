// Prepares ad screenshots and photos on the phone before upload: shrinks them, and cuts very tall
// screenshots (a whole scrolled ad page) into overlapping strips so small print stays readable.

const MAX_EDGE = 1568; // larger images are scaled down by the Claude API anyway
const STRIP_WIDTH = 1100;
const STRIP_RATIO = 1.4; // strip height = width x 1.4
const OVERLAP = 0.12;
const MAX_STRIPS = 10;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, done: () => URL.revokeObjectURL(url) });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Couldn't open ${file.name || "that image"}. Try a screenshot (PNG or JPG).`));
    };
    img.src = url;
  });
}

function toJpeg(img, sx, sy, sw, sh, w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
}

/** Returns [{data (base64 JPEG), mediaType}] — one entry, or several strips for a tall page. */
export async function prepareAdImage(file) {
  const { img, done } = await loadImage(file);
  try {
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    if (!W || !H) throw new Error("That image looks empty.");
    if (H / W <= 1.9) {
      const s = Math.min(1, MAX_EDGE / Math.max(W, H));
      return [{ data: toJpeg(img, 0, 0, W, H, Math.round(W * s), Math.round(H * s)), mediaType: "image/jpeg" }];
    }
    const s = Math.min(1, STRIP_WIDTH / W);
    const stripH = Math.round(W * STRIP_RATIO); // in source pixels
    const step = Math.round(stripH * (1 - OVERLAP));
    const strips = [];
    for (let y = 0; y < H && strips.length < MAX_STRIPS; y += step) {
      const h = Math.min(stripH, H - y);
      if (strips.length && h < stripH * 0.25) break; // the last bit is already in the overlap
      strips.push({ data: toJpeg(img, 0, y, W, h, Math.round(W * s), Math.round(h * s)), mediaType: "image/jpeg" });
      if (y + h >= H) break;
    }
    return strips;
  } finally {
    done();
  }
}
