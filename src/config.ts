import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

function expandHome(p: string): string {
  if (p === "~" || p.startsWith("~/")) {
    return join(homedir(), p.slice(2));
  }
  return p;
}

export interface Config {
  vaultPath: string;
  inboxFile: string;
}

function getConfigDir(): string {
  const xdgConfigHome =
    process.env["XDG_CONFIG_HOME"] ?? join(homedir(), ".config");
  return join(xdgConfigHome, "obsidian-note");
}

function getConfigPath(): string {
  return join(getConfigDir(), "config.json");
}

const BOILERPLATE: Config = {
  vaultPath: "",
  inboxFile: "",
};

export function loadConfig(): Config {
  const configDir = getConfigDir();
  const configPath = getConfigPath();

  if (!existsSync(configPath)) {
    mkdirSync(configDir, { recursive: true });
    writeFileSync(configPath, JSON.stringify(BOILERPLATE, null, 2) + "\n");
    console.error(`Config created at: ${configPath}`);
    console.error("Set vaultPath and inboxFile, then run note again.");
    process.exit(1);
  }

  let config: Config;
  try {
    config = JSON.parse(readFileSync(configPath, "utf-8")) as Config;
  } catch {
    console.error(`Failed to parse config: ${configPath}`);
    process.exit(1);
  }

  if (!config.vaultPath) {
    console.error(`vaultPath is not set in: ${configPath}`);
    process.exit(1);
  }

  if (!config.inboxFile) {
    console.error(`inboxFile is not set in: ${configPath}`);
    process.exit(1);
  }

  config.vaultPath = expandHome(config.vaultPath);

  return config;
}
