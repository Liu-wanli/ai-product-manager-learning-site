const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const notesDir = path.join(rootDir, "notes");
const outputFile = path.join(notesDir, "list.json");

function extractTitle(html, fileName) {
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = h1?.[1] || title?.[1] || fileName.replace(/\.html$/i, "");

  return rawTitle
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function dayNumber(fileName) {
  const match = fileName.match(/day\s*0*(\d+)/i);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

const notes = fs
  .readdirSync(notesDir, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
  .sort((a, b) => {
    const dayDiff = dayNumber(a.name) - dayNumber(b.name);
    return dayDiff || a.name.localeCompare(b.name, "zh-CN");
  })
  .map((entry) => {
    const filePath = path.join(notesDir, entry.name);
    const html = fs.readFileSync(filePath, "utf8");

    return {
      title: extractTitle(html, entry.name),
      url: `notes/${entry.name}`
    };
  });

fs.writeFileSync(outputFile, `${JSON.stringify(notes, null, 2)}\n`, "utf8");
console.log(`Generated ${path.relative(rootDir, outputFile)} with ${notes.length} notes.`);
