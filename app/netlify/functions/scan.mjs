// POST /api/scan: read one weekly-ad image (or pasted ad text) and stream back the deals printed on it.
import { handleClaude } from "../../server/http.mjs";
import { buildScan, normalizeScanLine } from "../../server/claude.mjs";

export default async (req) => handleClaude(req, (body) => ({ request: buildScan(body), normalize: normalizeScanLine }));

export const config = { path: "/api/scan", method: ["POST"] };
