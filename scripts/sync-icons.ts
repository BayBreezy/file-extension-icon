/**
 * Regenerates src/data from the upstream icon themes:
 *   - Material Icon Theme: the `material-icon-theme` npm package
 *   - VSCode Icons: the .vsix attached to vscode-icons GitHub releases
 *
 * Both ship a standard VS Code icon theme manifest plus SVG files, so nothing
 * from upstream is executed: the script only downloads, unpacks and reads them.
 *
 * By default the sync MERGES into the existing data so it never removes a key
 * (the exported *Keys types are derived from the keys):
 *   - keys upstream knows are updated to upstream's icon
 *   - new upstream keys are added
 *   - existing keys upstream no longer has are kept; if their icon is gone
 *     upstream, the previous SVG is carried over
 * Use --replace to write upstream data only (can remove keys: breaking).
 *
 * Usage:
 *   npm run sync:icons -- [--material <version>] [--vsi <version>]
 *                         [--only material|vsi] [--replace] [--dry-run]
 *                         [--summary <file.md>]
 *
 * Requires `tar` and `unzip` on PATH. Set GITHUB_TOKEN to avoid GitHub API
 * rate limits.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import * as prettier from "prettier";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = join(ROOT, "src/data");
// Target size of each chunk in file-icons.ts (keeps individual objects manageable)
const CHUNK_BYTES = 150_000;

type StringMap = Record<string, string>;

interface ThemeManifest {
  iconDefinitions: Record<string, { iconPath: string }>;
  file: string;
  folder: string;
  folderExpanded: string;
  fileExtensions?: StringMap;
  fileNames?: StringMap;
  folderNames?: StringMap;
  folderNamesExpanded?: StringMap;
  languageIds?: StringMap;
}

/** Icon data in the shape of src/data/<theme>/*.ts */
interface ThemeData {
  fileIcons: StringMap;
  extensions: StringMap;
  fileNames: StringMap;
  folderIcons: StringMap;
  folderIconsOpen: StringMap;
  folderNames: StringMap;
}

interface ThemeConfig {
  id: "material" | "vsi";
  title: string;
  /** Export name prefix in src/data, e.g. "material" -> materialFileIcons */
  prefix: string;
  download(version: string, workDir: string): Promise<{ version: string; manifestPath: string }>;
  /** Turns a manifest icon id into the icon name stored in src/data */
  iconName(id: string): string;
}

interface Report {
  theme: string;
  version: string;
  counts: Record<keyof ThemeData, number>;
  added: Record<string, number>;
  changed: Record<string, number>;
  kept: Record<string, number>;
  carriedIcons: string[];
  unknownLanguages: string[];
  warnings: string[];
}

// ---------------------------------------------------------------------------
// Downloading
// ---------------------------------------------------------------------------

async function fetchJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const response = await fetch(url, { headers: { accept: "application/json", ...headers } });
  if (!response.ok) throw new Error(`GET ${url} failed: ${response.status} ${response.statusText}`);
  return (await response.json()) as T;
}

async function download(url: string, target: string, headers: Record<string, string> = {}) {
  const response = await fetch(url, { headers, redirect: "follow" });
  if (!response.ok) throw new Error(`GET ${url} failed: ${response.status} ${response.statusText}`);
  await writeFile(target, Buffer.from(await response.arrayBuffer()));
}

function githubHeaders(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN;
  return token ? { authorization: `Bearer ${token}` } : {};
}

const THEMES: ThemeConfig[] = [
  {
    id: "material",
    title: "Material Icon Theme",
    prefix: "material",
    async download(version, workDir) {
      const meta = await fetchJson<{ version: string; dist: { tarball: string } }>(
        `https://registry.npmjs.org/material-icon-theme/${version}`
      );
      const archive = join(workDir, "material.tgz");
      await download(meta.dist.tarball, archive);
      execFileSync("tar", ["-xzf", archive, "-C", workDir]);
      return {
        version: meta.version,
        manifestPath: join(workDir, "package/dist/material-icons.json"),
      };
    },
    iconName: (id) => id,
  },
  {
    id: "vsi",
    title: "VSCode Icons",
    prefix: "vsi",
    async download(version, workDir) {
      const release = await fetchJson<{
        tag_name: string;
        assets: { name: string; browser_download_url: string }[];
      }>(
        version === "latest"
          ? "https://api.github.com/repos/vscode-icons/vscode-icons/releases/latest"
          : `https://api.github.com/repos/vscode-icons/vscode-icons/releases/tags/v${version.replace(/^v/, "")}`,
        githubHeaders()
      );
      const asset = release.assets.find((a) => a.name.endsWith(".vsix"));
      if (!asset) throw new Error(`No .vsix asset in vscode-icons ${release.tag_name}`);
      const archive = join(workDir, "vsi.vsix");
      await download(asset.browser_download_url, archive);
      execFileSync("unzip", [
        "-q",
        archive,
        "extension/dist/src/vsicons-icon-theme.json",
        "extension/icons/*",
        "-d",
        workDir,
      ]);
      return {
        version: release.tag_name.replace(/^v/, ""),
        manifestPath: join(workDir, "extension/dist/src/vsicons-icon-theme.json"),
      };
    },
    // "_f_typescript" -> "typescript", "_fd_src" -> "src", "_file" -> "file"
    iconName: (id) => id.replace(/^_fd?_/, "").replace(/^_/, ""),
  },
];

// ---------------------------------------------------------------------------
// Reading upstream data
// ---------------------------------------------------------------------------

/**
 * Light cleanup that keeps the SVG valid: drops the XML prolog, doctype and
 * comments, trims whitespace between tags, and escapes non-ASCII characters as
 * XML character references (so browsers' btoa never sees them).
 */
function cleanSvg(svg: string): string {
  return svg
    .replace(/<\?xml[^>]*\?>/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/[\u0080-\u{10FFFF}]/gu, (char) => `&#x${char.codePointAt(0)!.toString(16)};`)
    .trim();
}

async function readUpstream(
  config: ThemeConfig,
  manifestPath: string,
  languages: Record<string, string[]>,
  report: Report
): Promise<ThemeData> {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as ThemeManifest;
  const manifestDir = dirname(manifestPath);
  const svgCache = new Map<string, string>();

  async function svgOf(id: string): Promise<string | undefined> {
    if (svgCache.has(id)) return svgCache.get(id);
    const definition = manifest.iconDefinitions[id];
    const path = definition && resolve(manifestDir, definition.iconPath);
    if (!path || !existsSync(path)) {
      report.warnings.push(`Icon "${id}" has no SVG file, skipped`);
      return undefined;
    }
    const svg = cleanSvg(await readFile(path, "utf8"));
    svgCache.set(id, svg);
    return svg;
  }

  const data: ThemeData = {
    fileIcons: {},
    extensions: {},
    fileNames: {},
    folderIcons: {},
    folderIconsOpen: {},
    folderNames: {},
  };

  // Generic icons first, under the fixed names the library falls back to
  data.fileIcons.file = (await svgOf(manifest.file))!;
  data.folderIcons.folder = (await svgOf(manifest.folder))!;
  data.folderIconsOpen.folder = (await svgOf(manifest.folderExpanded))!;

  async function addFileMapping(target: StringMap, key: string, id: string, overwrite = true) {
    const normalized = key.toLowerCase();
    if (normalized === "__proto__" || (!overwrite && normalized in target)) return;
    const name = config.iconName(id);
    if (!(name in data.fileIcons)) {
      const svg = await svgOf(id);
      if (svg === undefined) return;
      data.fileIcons[name] = svg;
    }
    target[normalized] = name;
  }

  for (const [key, id] of Object.entries(manifest.fileExtensions ?? {})) {
    await addFileMapping(data.extensions, key, id);
  }
  for (const [key, id] of Object.entries(manifest.fileNames ?? {})) {
    await addFileMapping(data.fileNames, key, id);
  }
  // Language ids map to icons in VS Code; translate them to extensions without
  // overriding explicit extension mappings.
  for (const [languageId, id] of Object.entries(manifest.languageIds ?? {})) {
    const extensions = languages[languageId];
    if (!extensions) {
      report.unknownLanguages.push(languageId);
      continue;
    }
    for (const extension of extensions) {
      await addFileMapping(data.extensions, extension, id, false);
    }
  }

  for (const [key, closedId] of Object.entries(manifest.folderNames ?? {})) {
    const normalized = key.toLowerCase();
    if (normalized === "__proto__") continue;
    const name = config.iconName(closedId);
    if (!(name in data.folderIcons)) {
      const closed = await svgOf(closedId);
      const open = await svgOf(manifest.folderNamesExpanded?.[key] ?? closedId);
      if (closed === undefined) continue;
      data.folderIcons[name] = closed;
      data.folderIconsOpen[name] = open ?? closed;
    }
    data.folderNames[normalized] = name;
  }

  return data;
}

// ---------------------------------------------------------------------------
// Merging with the existing data
// ---------------------------------------------------------------------------

async function readExisting(prefix: string, theme: string): Promise<ThemeData | undefined> {
  const dir = join(DATA_DIR, theme);
  if (!existsSync(join(dir, "file-icons.ts"))) return undefined;
  const load = (file: string) => import(join(dir, file)) as Promise<Record<string, unknown>>;
  const [fileIcons, names, folderIcons, folderNames] = await Promise.all([
    load("file-icons.ts"),
    load("file-names.ts"),
    load("folder-icons.ts"),
    load("folder-names.ts"),
  ]);
  return {
    fileIcons: Object.assign({}, ...(fileIcons[`${prefix}FileIcons`] as StringMap[])),
    extensions: names[`${prefix}FileExtensionsToIcons`] as StringMap,
    fileNames: names[`${prefix}FileNamesToIcons`] as StringMap,
    folderIcons: folderIcons[`${prefix}FolderIcons`] as StringMap,
    folderIconsOpen: folderIcons[`${prefix}FolderIconsOpen`] as StringMap,
    folderNames: folderNames[`${prefix}FolderNamesToIcons`] as StringMap,
  };
}

function merge(existing: ThemeData, upstream: ThemeData, report: Report): ThemeData {
  const result: ThemeData = {
    fileIcons: { ...upstream.fileIcons },
    extensions: {},
    fileNames: {},
    folderIcons: { ...upstream.folderIcons },
    folderIconsOpen: { ...upstream.folderIconsOpen },
    folderNames: {},
  };

  const mergeMap = (
    label: "extensions" | "fileNames" | "folderNames",
    carryIcon: (iconName: string) => boolean
  ) => {
    const current = existing[label];
    const next = upstream[label];
    const out: StringMap = {};
    const seen = new Set<string>();
    report.added[label] = 0;
    report.changed[label] = 0;
    report.kept[label] = 0;

    // Existing keys first, in their current order and spelling
    for (const [key, iconName] of Object.entries(current)) {
      const lower = key.toLowerCase();
      seen.add(lower);
      if (lower in next) {
        out[key] = next[lower];
        if (next[lower] !== iconName) report.changed[label]++;
      } else if (carryIcon(iconName)) {
        out[key] = iconName;
        report.kept[label]++;
      } else {
        report.warnings.push(`Dropped ${label} key "${key}": icon "${iconName}" not found`);
      }
    }
    // Then new upstream keys
    for (const [key, iconName] of Object.entries(next)) {
      if (seen.has(key)) continue;
      out[key] = iconName;
      report.added[label]++;
    }
    result[label] = out;
  };

  const carryFileIcon = (iconName: string) => {
    if (iconName in result.fileIcons) return true;
    const svg = existing.fileIcons[iconName];
    if (svg === undefined) return false;
    result.fileIcons[iconName] = svg;
    report.carriedIcons.push(`file:${iconName}`);
    return true;
  };
  const carryFolderIcon = (iconName: string) => {
    if (iconName in result.folderIcons) return true;
    const closed = existing.folderIcons[iconName];
    if (closed === undefined) return false;
    result.folderIcons[iconName] = closed;
    result.folderIconsOpen[iconName] = existing.folderIconsOpen[iconName] ?? closed;
    report.carriedIcons.push(`folder:${iconName}`);
    return true;
  };

  mergeMap("extensions", carryFileIcon);
  mergeMap("fileNames", carryFileIcon);
  mergeMap("folderNames", carryFolderIcon);
  return result;
}

// ---------------------------------------------------------------------------
// Writing src/data
// ---------------------------------------------------------------------------

function objectLiteral(map: StringMap): string {
  const lines = Object.entries(map).map(
    ([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`
  );
  return `{\n${lines.join("\n")}\n}`;
}

function chunk(icons: StringMap): StringMap[] {
  const chunks: StringMap[] = [];
  let current: StringMap = {};
  let size = 0;
  for (const [name, svg] of Object.entries(icons)) {
    if (size > 0 && size + svg.length > CHUNK_BYTES) {
      chunks.push(current);
      current = {};
      size = 0;
    }
    current[name] = svg;
    size += svg.length;
  }
  if (size > 0) chunks.push(current);
  return chunks;
}

async function writeTheme(prefix: string, theme: string, data: ThemeData) {
  const dir = join(DATA_DIR, theme);
  const config = await prettier.resolveConfig(join(dir, "file-names.ts"));
  const write = async (file: string, source: string) => {
    const path = join(dir, file);
    const formatted = await prettier.format(source, { ...config, filepath: path });
    await writeFile(path, formatted);
  };

  await write(
    "file-icons.ts",
    `import type { IconCollection } from "../../types/icons";\n\n` +
      `export const ${prefix}FileIcons: IconCollection = [\n${chunk(data.fileIcons)
        .map(objectLiteral)
        .join(",\n")}\n];\n`
  );
  await write(
    "file-names.ts",
    `export const ${prefix}FileExtensionsToIcons = ${objectLiteral(data.extensions)};\n\n` +
      `export const ${prefix}FileNamesToIcons = ${objectLiteral(data.fileNames)};\n`
  );
  await write(
    "folder-icons.ts",
    `export const ${prefix}FolderIcons = ${objectLiteral(data.folderIcons)};\n\n` +
      `export const ${prefix}FolderIconsOpen = ${objectLiteral(data.folderIconsOpen)};\n`
  );
  await write(
    "folder-names.ts",
    `export const ${prefix}FolderNamesToIcons = ${objectLiteral(data.folderNames)};\n`
  );
}

/** Every mapping must point at an icon that exists */
function validate(data: ThemeData, report: Report) {
  const missing = [
    ...Object.entries(data.extensions).filter(([, icon]) => !(icon in data.fileIcons)),
    ...Object.entries(data.fileNames).filter(([, icon]) => !(icon in data.fileIcons)),
    ...Object.entries(data.folderNames).filter(
      ([, icon]) => !(icon in data.folderIcons) || !(icon in data.folderIconsOpen)
    ),
  ];
  if (missing.length > 0) {
    throw new Error(
      `${report.theme}: ${missing.length} mappings point to missing icons, e.g. ${missing
        .slice(0, 5)
        .map(([key, icon]) => `${key} -> ${icon}`)
        .join(", ")}`
    );
  }
  for (const required of ["file"]) {
    if (!(required in data.fileIcons)) throw new Error(`${report.theme}: no "${required}" icon`);
  }
  if (!("folder" in data.folderIcons)) throw new Error(`${report.theme}: no "folder" icon`);
}

// ---------------------------------------------------------------------------
// Reporting
// ---------------------------------------------------------------------------

function summarize(reports: Report[], mode: string): string {
  const lines = [
    "## Icon data sync",
    "",
    `Mode: **${mode}**${mode === "merge" ? " (existing keys are never removed)" : ""}`,
    "",
    "| Theme | Version | File icons | Folder icons | Extensions | File names | Folder names |",
    "| --- | --- | --: | --: | --: | --: | --: |",
    ...reports.map(
      (r) =>
        `| ${r.theme} | ${r.version} | ${r.counts.fileIcons} | ${r.counts.folderIcons} | ${r.counts.extensions} | ${r.counts.fileNames} | ${r.counts.folderNames} |`
    ),
    "",
  ];
  for (const r of reports) {
    lines.push(`### ${r.theme} ${r.version}`, "");
    for (const label of ["extensions", "fileNames", "folderNames"]) {
      if (label in r.added) {
        lines.push(
          `- **${label}**: ${r.added[label]} added, ${r.changed[label]} now use a different icon, ${r.kept[label]} kept that upstream no longer lists`
        );
      }
    }
    if (r.carriedIcons.length > 0) {
      lines.push(
        `- ${r.carriedIcons.length} icons removed upstream were carried over so existing keys keep working`
      );
    }
    if (r.unknownLanguages.length > 0) {
      lines.push(
        `- ${r.unknownLanguages.length} language ids have no entry in scripts/language-extensions.json and were skipped: ${r.unknownLanguages
          .slice(0, 40)
          .map((id) => `\`${id}\``)
          .join(", ")}${r.unknownLanguages.length > 40 ? ", ..." : ""}`
      );
    }
    for (const warning of r.warnings.slice(0, 20)) lines.push(`- ⚠️ ${warning}`);
    if (r.warnings.length > 20) lines.push(`- ⚠️ ...and ${r.warnings.length - 20} more warnings`);
    lines.push("");
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const { values } = parseArgs({
    options: {
      material: { type: "string", default: "latest" },
      vsi: { type: "string", default: "latest" },
      only: { type: "string" },
      replace: { type: "boolean", default: false },
      "dry-run": { type: "boolean", default: false },
      summary: { type: "string" },
    },
  });
  if (values.only && !THEMES.some((t) => t.id === values.only)) {
    throw new Error(`--only must be one of: ${THEMES.map((t) => t.id).join(", ")}`);
  }

  const languages = JSON.parse(
    await readFile(join(ROOT, "scripts/language-extensions.json"), "utf8")
  ) as Record<string, string[]>;
  const mode = values.replace ? "replace" : "merge";
  const reports: Report[] = [];

  for (const theme of THEMES) {
    if (values.only && values.only !== theme.id) continue;
    const workDir = await mkdtemp(join(tmpdir(), `icon-sync-${theme.id}-`));
    try {
      const requested = theme.id === "material" ? values.material : values.vsi;
      console.error(`→ ${theme.title}: downloading ${requested}...`);
      const { version, manifestPath } = await theme.download(requested!, workDir);

      const report: Report = {
        theme: theme.title,
        version,
        counts: {} as Report["counts"],
        added: {},
        changed: {},
        kept: {},
        carriedIcons: [],
        unknownLanguages: [],
        warnings: [],
      };
      const upstream = await readUpstream(theme, manifestPath, languages, report);
      const existing = values.replace ? undefined : await readExisting(theme.prefix, theme.id);
      const data = existing ? merge(existing, upstream, report) : upstream;
      validate(data, report);

      report.counts = Object.fromEntries(
        Object.entries(data).map(([key, map]) => [key, Object.keys(map).length])
      ) as Report["counts"];
      reports.push(report);

      if (!values["dry-run"]) {
        console.error(`→ ${theme.title} ${version}: writing src/data/${theme.id}...`);
        await writeTheme(theme.prefix, theme.id, data);
      }
    } finally {
      await rm(workDir, { recursive: true, force: true });
    }
  }

  const summary = summarize(reports, mode);
  if (values.summary) await writeFile(resolve(values.summary), summary + "\n");
  console.log(summary);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
