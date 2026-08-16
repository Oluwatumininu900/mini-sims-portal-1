import axios from "axios";

/**
 * Two modes, controlled by VITE_API_URL:
 *  - If VITE_API_URL is set (e.g. running `npm run server` locally, or pointed
 *    at a hosted json-server), every call below is a real axios request.
 *  - If it's unset (the default for static hosts like Vercel/GitHub Pages,
 *    which can't run a backend), we fall back to a mock client that reads
 *    /db.json (bundled as a static asset) and keeps writes in memory for the
 *    session. Every page's code is identical either way — only this file
 *    changes what "the server" means.
 */
const REAL_API_URL = import.meta.env.VITE_API_URL;

export const axiosApi = axios.create({ baseURL: REAL_API_URL, timeout: 8000 });

let FAILURE_FLAG = false;
export function setSimulateFailure(v) { FAILURE_FLAG = v; }

let dbPromise = null;
function loadDb() {
  if (!dbPromise) {
    dbPromise = fetch(`${import.meta.env.BASE_URL}db.json`).then((r) => r.json());
  }
  return dbPromise;
}
const overrides = { attendance: null, invoices: null };
const wait = (ms = 350 + Math.random() * 300) => new Promise((res) => setTimeout(res, ms));

async function mockGet(url) {
  await wait();
  if (FAILURE_FLAG) throw new Error("Network request failed (simulated)");
  const db = await loadDb();
  if (url.startsWith("/students")) return { data: db.students };
  if (url.startsWith("/attendance")) return { data: overrides.attendance ?? db.attendance };
  if (url.startsWith("/invoices")) return { data: overrides.invoices ?? db.invoices };
  if (url.startsWith("/timetable")) return { data: db.timetable };
  if (url.startsWith("/notifications")) return { data: db.notifications };
  throw new Error(`No mock route for GET ${url}`);
}

async function mockPost(url, body) {
  await wait();
  if (FAILURE_FLAG) throw new Error("Network request failed (simulated)");
  if (url.startsWith("/attendance")) {
    const db = await loadDb();
    const records = [...(overrides.attendance ?? db.attendance)];
    const i = records.findIndex((r) => r.studentId === body.studentId && r.date === body.date);
    const record = { id: i >= 0 ? records[i].id : Date.now(), ...body };
    if (i >= 0) records[i] = record; else records.push(record);
    overrides.attendance = records;
    return { data: record };
  }
  throw new Error(`No mock route for POST ${url}`);
}

async function mockPatch(url, body) {
  await wait();
  if (FAILURE_FLAG) throw new Error("Network request failed (simulated)");
  const match = url.match(/^\/invoices\/(.+)$/);
  if (match) {
    const db = await loadDb();
    const invoices = (overrides.invoices ?? db.invoices).map((inv) => (inv.id === match[1] ? { ...inv, ...body } : inv));
    overrides.invoices = invoices;
    return { data: invoices.find((i) => i.id === match[1]) };
  }
  throw new Error(`No mock route for PATCH ${url}`);
}

export const api = REAL_API_URL
  ? axiosApi
  : { get: mockGet, post: mockPost, patch: mockPatch };

/**
 * Wraps a request-returning function with retry + exponential backoff.
 * Used by thunks that need resilience against flaky connectivity.
 */
export async function withRetry(requestFn, { retries = 2, baseDelayMs = 400 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await requestFn();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((res) => setTimeout(res, baseDelayMs * 2 ** attempt));
      }
    }
  }
  throw lastError;
}

export function apiErrorMessage(err) {
  if (err?.response) return `Server responded ${err.response.status}: ${err.response.statusText}`;
  if (err?.request) return "No response from server — check your connection.";
  return err?.message || "Unexpected error.";
}