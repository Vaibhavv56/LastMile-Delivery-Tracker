import fs from "fs";

const file = process.argv[2];
const lines = fs.readFileSync(file, "utf8").split(/\n/);
const drop = new Set(["dropLat", "dropLng", "pickupLat", "pickupLng"]);
let inOrder = false;
let keepIdx = [];
const out = [];

for (const line of lines) {
  if (line.startsWith('COPY public."Order"')) {
    const match = line.match(/\((.*)\) FROM stdin;/);
    const cols = match[1].split(", ").map((col) => col.replaceAll('"', ""));
    keepIdx = cols.map((col, index) => (drop.has(col) ? -1 : index)).filter((index) => index >= 0);
    const kept = cols.filter((col) => !drop.has(col)).map((col) => `"${col}"`).join(", ");
    out.push(`COPY public."Order" (${kept}) FROM stdin;`);
    inOrder = true;
    continue;
  }

  if (inOrder) {
    if (line === "\\.") {
      inOrder = false;
      out.push(line);
      continue;
    }
    if (!line) {
      out.push(line);
      continue;
    }
    const parts = line.split("\t");
    out.push(keepIdx.map((index) => parts[index]).join("\t"));
    continue;
  }

  out.push(line);
}

fs.writeFileSync(file, out.join("\n"));
console.log("rewritten");
