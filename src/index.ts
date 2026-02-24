import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { loadConfig } from "./config";

function formatTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

function addNote(text: string, tag: string | null): void {
  const config = loadConfig();
  const inboxPath = join(config.vaultPath, config.inboxFile);

  if (!existsSync(inboxPath)) {
    mkdirSync(dirname(inboxPath), { recursive: true });
    writeFileSync(inboxPath, "");
  }

  const tagStr = tag ? ` #${tag}` : "";
  const entry = `- ${formatTimestamp()} — ${text}${tagStr}\n`;
  appendFileSync(inboxPath, entry);
  process.stdout.write(`Added: ${entry}`);
}

function listNotes(): void {
  const config = loadConfig();
  const inboxPath = join(config.vaultPath, config.inboxFile);

  if (!existsSync(inboxPath)) {
    console.log("No notes yet.");
    return;
  }

  const contents = readFileSync(inboxPath, "utf-8");
  if (!contents.trim()) {
    console.log("No notes yet.");
    return;
  }

  process.stdout.write(contents);
}

function showHelp(): void {
  console.log(
    `Usage:
  note "text"                Add a note
  note "text" --tag <tag>    Add a note with a tag
  note --list                Show all notes
  note --help                Show this help`
  );
}

function main(): void {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    showHelp();
    return;
  }

  if (args[0] === "--list" || args[0] === "-l") {
    listNotes();
    return;
  }

  const text = args[0];
  if (!text) {
    showHelp();
    return;
  }

  let tag: string | null = null;
  const tagIdx = args.indexOf("--tag");
  if (tagIdx !== -1) {
    const tagVal = args[tagIdx + 1];
    if (!tagVal || tagVal.startsWith("--")) {
      console.error("--tag requires a value");
      process.exit(1);
    }
    tag = tagVal;
  }

  addNote(text, tag);
}

main();
