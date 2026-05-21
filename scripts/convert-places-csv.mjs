import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";

const input = process.argv[2] || "data/place-import-template.csv";
const output = process.argv[3] || "data/imported-places.json";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (cell || row.length) {
        row.push(cell);
        rows.push(row);
      }
      cell = "";
      row = [];
      if (char === "\r" && next === "\n") index += 1;
    } else {
      cell += char;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function normalize(row) {
  return {
    ...row,
    rating: Number(row.rating || 0),
    reviewCount: Number.parseInt(row.reviewCount || "0", 10),
    coordinates: row.latitude && row.longitude ? { lat: Number(row.latitude), lng: Number(row.longitude) } : null,
    lastUpdated: new Date().toISOString(),
  };
}

const csv = await readFile(input, "utf8");
const [headers, ...records] = parseCsv(csv);
const places = records
  .filter((row) => row.some(Boolean))
  .map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] || ""])))
  .map(normalize);

await writeFile(output, `${JSON.stringify({ source: basename(input), places }, null, 2)}\n`);
console.log(`Converted ${places.length} place record(s) to ${output}`);
