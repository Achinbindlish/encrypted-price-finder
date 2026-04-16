export interface Article {
  price: number;
  qty: number;
  avail: number;
  content: string;
}

const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQHgQBSQhCU_h7szKndrv67vHAlvb-EnAGnJc_35WgF4ON1a_NydSlKOeqfpP1F1Hc4pxQ-vWw02LXC/pub?output=csv";

export const SECRET_PIN = "BRI01";

let cachedArticles: Record<string, Article> | null = null;
let lastFetch = 0;
const CACHE_MS = 60_000;

function splitCSVRow(line: string): string[] {
  const cells: string[] = [];
  let i = 0;
  while (i <= line.length) {
    if (i === line.length) { cells.push(""); break; }
    if (line[i] === '"') {
      const end = line.indexOf('"', i + 1);
      cells.push(line.substring(i + 1, end === -1 ? line.length : end));
      i = (end === -1 ? line.length : end + 1) + 1;
    } else {
      const next = line.indexOf(',', i);
      if (next === -1) { cells.push(line.substring(i)); break; }
      cells.push(line.substring(i, next));
      i = next + 1;
    }
  }
  return cells;
}

function parseEU(s: string): number {
  const cleaned = s.replace(/[€\s]/g, "").replace(",", ".");
  return parseFloat(cleaned);
}

function norm(h: string): string {
  return h.trim().toUpperCase().replace(/\s+/g, " ");
}

function parseCSV(csv: string): Record<string, Article> {
  const lines = csv.trim().split("\n");
  const articles: Record<string, Article> = {};

  let codeIdx = -1, qtyIdx = -1, availIdx = -1, contentIdx = -1, priceIdx = -1;

  for (const line of lines) {
    const cells = splitCSVRow(line);
    const upper = cells.map((c) => norm(c));

    if (upper.some((c) => c.includes("ARTICLE"))) {
      codeIdx = upper.findIndex((c) => c.includes("ARTICLE"));
      qtyIdx = upper.findIndex((c) => /^Q\.?TY\.?$/.test(c) || c === "QTY");
      availIdx = upper.findIndex((c) => c.includes("AVAIL"));
      contentIdx = upper.findIndex((c) => c.includes("CONTENT"));
      priceIdx = upper.findIndex((c) => c.includes("PRICE"));
      continue;
    }

    if (codeIdx === -1) continue;

    const code = cells[codeIdx]?.trim();
    if (!code || !code.match(/^[A-Za-z0-9]/)) continue;

    const price = priceIdx >= 0 ? parseEU(cells[priceIdx] || "") : NaN;
    const qty = qtyIdx >= 0 ? parseEU(cells[qtyIdx] || "") : NaN;
    const avail = availIdx >= 0 ? parseEU(cells[availIdx] || "") : NaN;
    const content = contentIdx >= 0 ? (cells[contentIdx]?.trim() || "") : "";

    if (code) {
      articles[code.toUpperCase()] = { price, qty, avail, content };
    }
  }
  return articles;
}

export async function fetchArticles(): Promise<Record<string, Article>> {
  if (!SHEET_CSV_URL) throw new Error("SHEET_URL_NOT_SET");

  const now = Date.now();
  if (cachedArticles && now - lastFetch < CACHE_MS) return cachedArticles;

  const res = await fetch(SHEET_CSV_URL);
  if (!res.ok) throw new Error("Failed to fetch sheet");
  cachedArticles = parseCSV(await res.text());
  lastFetch = now;
  return cachedArticles;
}

export function lookupArticle(
  articles: Record<string, Article>,
  articleNumber: string
): Article | null {
  return articles[articleNumber.trim().toUpperCase()] ?? null;
}