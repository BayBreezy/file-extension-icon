#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import {
  autocomplete,
  cancel,
  intro,
  isCancel,
  outro,
  select,
  spinner,
  text,
} from "@clack/prompts";
import { program } from "commander";
import pc from "picocolors";
import type { IconFormat, IconInfo, IconTheme } from "../src/index.js";

import { version } from "../package.json";
import {
  getAssociations,
  getFileIcon,
  getFileIconInfo,
  getFolderIcon,
  getFolderIconInfo,
} from "../src/index.js";

type IconType = "file" | "folder";

interface CliOptions {
  theme?: string;
  type?: string;
  name?: string;
  output?: string;
  copy?: boolean;
  format?: string;
  open?: boolean;
  print?: boolean;
  json?: boolean;
}

const THEME_ALIASES: Record<string, IconTheme> = {
  material: "material",
  vscode: "vsi",
  vsi: "vsi",
};
const TYPES: readonly IconType[] = ["file", "folder"];
const FORMATS: readonly IconFormat[] = ["base64", "utf8", "svg"];

class UsageError extends Error {}

// Dynamic import for clipboard to avoid bundling issues
async function copyToClipboard(value: string): Promise<void> {
  try {
    const clipboardy = await import("clipboardy");
    await clipboardy.default.write(value);
  } catch (error) {
    throw new Error("Clipboard not available: " + (error as Error).message, { cause: error });
  }
}

function exitCancelled(message = "Operation cancelled"): never {
  cancel(message);
  process.exit(0);
}

function parseTheme(value: string | undefined): IconTheme | undefined {
  if (value === undefined) return undefined;
  const theme = THEME_ALIASES[value.toLowerCase()];
  if (!theme) throw new UsageError(`Unknown theme "${value}". Use material or vscode.`);
  return theme;
}

function parseType(value: string | undefined): IconType | undefined {
  if (value === undefined) return undefined;
  const type = value.toLowerCase() as IconType;
  if (!TYPES.includes(type)) throw new UsageError(`Unknown type "${value}". Use file or folder.`);
  return type;
}

function parseFormat(value: string | undefined): IconFormat | undefined {
  if (value === undefined) return undefined;
  const format = value.toLowerCase() as IconFormat;
  if (!FORMATS.includes(format)) {
    throw new UsageError(`Unknown format "${value}". Use ${FORMATS.join(", ")}.`);
  }
  return format;
}

function themeLabel(theme: IconTheme): string {
  return theme === "vsi" ? "vscode" : "material";
}

function resolveIcon(
  theme: IconTheme,
  type: IconType,
  name: string,
  open: boolean,
  format: IconFormat
): { info: IconInfo; data: string } {
  if (type === "file") {
    return { info: getFileIconInfo(name, { theme }), data: getFileIcon(name, { theme, format }) };
  }
  return {
    info: getFolderIconInfo(name, { theme, open }),
    data: getFolderIcon(name, { theme, open, format }),
  };
}

function describeMatch(info: IconInfo): string {
  if (info.matchedBy === "default") return "no specific icon, using the default";
  const by = info.matchedBy === "extension" ? "extension" : "name";
  return `matched ${by} "${info.matchedKey}"`;
}

program
  .name("file-icon")
  .description("Get file and folder icons in your terminal")
  .version(version)
  .option("-t, --theme <theme>", "Icon theme (material|vscode)")
  .option("-y, --type <type>", "Icon type (file|folder)")
  .option("-n, --name <name>", "File or folder name (or path)")
  .option("-o, --output <file>", "Output file path (.svg files are saved as raw SVG)")
  .option("-c, --copy", "Copy to clipboard")
  .option("-f, --format <format>", "Output format (base64|utf8|svg), default base64")
  .option("--open", "Use the open folder icon")
  .option("-p, --print", "Print only the icon to stdout (no prompts), for piping")
  .option("--json", "Print the icon and match details as JSON (no prompts)")
  .addHelpText(
    "after",
    `
Examples:
  $ file-icon                                       Interactive mode
  $ file-icon -t material -y file -n index.ts -c    Copy a data URI to the clipboard
  $ file-icon -n package.json -o package.svg        Save the raw SVG
  $ file-icon -y folder -n src --open -p -f utf8    Print a URL-encoded data URI
  $ file-icon -n Dockerfile --json                  Print JSON with match details`
  )
  .action(async (options: CliOptions) => {
    try {
      if (options.print || options.json) {
        await runScripted(options);
      } else {
        await runInteractive(options);
      }
    } catch (error) {
      console.error(pc.red("✗ Error:"), (error as Error).message);
      process.exit(error instanceof UsageError ? 2 : 1);
    }
  });

/**
 * Non-interactive mode (--print / --json): no prompts, no decoration, so the
 * output can be piped. Theme defaults to material and type to file.
 */
async function runScripted(options: CliOptions) {
  if (!options.name) throw new UsageError("--name is required with --print or --json");
  const theme = parseTheme(options.theme) ?? "material";
  const type = parseType(options.type) ?? "file";
  const format = parseFormat(options.format) ?? "base64";
  const open = Boolean(options.open);
  const { info, data } = resolveIcon(theme, type, options.name, open, format);

  if (options.output) await writeFile(resolve(options.output), data, "utf-8");
  if (options.copy) await copyToClipboard(data);

  if (options.json) {
    const result = {
      theme: themeLabel(theme),
      type,
      name: options.name,
      ...(type === "folder" ? { open } : {}),
      iconName: info.iconName,
      matchedBy: info.matchedBy,
      matchedKey: info.matchedKey ?? null,
      format,
      data,
    };
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else {
    process.stdout.write(data + "\n");
  }
}

async function runInteractive(options: CliOptions) {
  // Validate flags before showing any UI
  let theme = parseTheme(options.theme);
  let type = parseType(options.type);
  let format = parseFormat(options.format);

  console.clear();
  intro(pc.bgCyan(pc.black(" File Extension Icon CLI ")));

  // Step 1: Select theme
  if (!theme) {
    const themeChoice = await select({
      message: "Which icon theme do you want to use?",
      options: [
        { value: "material", label: "Material Icon Theme", hint: "Modern, colorful icons" },
        { value: "vsi", label: "VSCode Icons", hint: "Classic VSCode style" },
      ],
    });
    if (isCancel(themeChoice)) exitCancelled();
    theme = themeChoice as IconTheme;
  }

  // Step 2: Select type
  if (!type) {
    const typeChoice = await select({
      message: "What type of icon do you need?",
      options: [
        { value: "file", label: "File Icon", hint: "For file extensions" },
        { value: "folder", label: "Folder Icon", hint: "For folder names" },
      ],
    });
    if (isCancel(typeChoice)) exitCancelled();
    type = typeChoice as IconType;
  }

  // Step 3: Enter or pick a name
  let iconName = options.name;
  let open = Boolean(options.open);
  if (!iconName) {
    const searchOrSelect = await select({
      message: "How would you like to find your icon?",
      options: [
        { value: "search", label: "Enter a name", hint: `Any ${type} name or path` },
        { value: "browse", label: "Browse known names", hint: "Type to filter the full list" },
      ],
    });
    if (isCancel(searchOrSelect)) exitCancelled();

    if (searchOrSelect === "search") {
      const searchInput = await text({
        message: `Enter ${type} name:`,
        placeholder: type === "file" ? "index.js" : "components",
        validate(value) {
          if (!value) return "Name is required";
          return undefined;
        },
      });
      if (isCancel(searchInput)) exitCancelled();
      iconName = searchInput;
    } else {
      const names = getAvailableNames(theme, type);
      const selected = await autocomplete({
        message: `Select a ${type} name (${names.length} known):`,
        options: names.map((name) => ({ value: name, label: name })),
        placeholder: type === "file" ? "e.g. tsx" : "e.g. components",
        maxItems: 10,
      });
      if (isCancel(selected)) exitCancelled();
      iconName = selected;
    }

    // Folder names chosen interactively: ask which variant
    if (type === "folder" && !options.open) {
      const variant = await select({
        message: "Which folder icon?",
        options: [
          { value: "closed", label: "Closed" },
          { value: "open", label: "Open" },
        ],
      });
      if (isCancel(variant)) exitCancelled();
      open = variant === "open";
    }
  }

  // Step 4: Output targets
  const outputs: string[] = [];
  if (options.copy) outputs.push("clipboard");
  if (options.output) outputs.push("file");

  if (outputs.length === 0) {
    const outputChoice = await select({
      message: "What would you like to do with the icon?",
      options: [
        { value: "display", label: "Display in terminal", hint: "Show the icon data" },
        { value: "clipboard", label: "Copy to clipboard", hint: "Ready to paste" },
        { value: "file", label: "Save to file", hint: "As .svg or .txt" },
        { value: "all", label: "All of the above", hint: "Do everything!" },
      ],
    });
    if (isCancel(outputChoice)) exitCancelled();
    if (outputChoice === "all") outputs.push("display", "clipboard", "file");
    else outputs.push(outputChoice as string);

    if (!format) {
      const formatChoice = await select({
        message: "Which format?",
        options: [
          { value: "base64", label: "Data URI (base64)", hint: "Default, works everywhere" },
          { value: "utf8", label: "Data URI (URL-encoded)", hint: "Smaller, readable" },
          { value: "svg", label: "Raw SVG", hint: "Markup, for .svg files or inline use" },
        ],
      });
      if (isCancel(formatChoice)) exitCancelled();
      format = formatChoice as IconFormat;
    }
  }

  // Saving to a .svg file without an explicit format means raw SVG
  if (!format) {
    format = options.output && extname(options.output).toLowerCase() === ".svg" ? "svg" : "base64";
  }

  // Step 5: Get the icon data
  const s = spinner();
  s.start("Generating icon...");
  const { info, data } = resolveIcon(theme, type, iconName, open, format);
  s.stop(pc.green("✓ Icon generated successfully!"));

  // Step 6: Display the icon info
  console.log("");
  console.log(pc.cyan("Icon Details:"));
  console.log(pc.dim("─".repeat(50)));
  console.log(`${pc.bold("Theme:")} ${themeLabel(theme)}`);
  console.log(
    `${pc.bold("Type:")} ${type}${type === "folder" ? (open ? " (open)" : " (closed)") : ""}`
  );
  console.log(`${pc.bold("Name:")} ${iconName}`);
  console.log(`${pc.bold("Icon:")} ${info.iconName} ${pc.dim(`(${describeMatch(info)})`)}`);
  console.log(`${pc.bold("Format:")} ${format}`);
  console.log(`${pc.bold("Size:")} ${(data.length / 1024).toFixed(2)} KB`);
  console.log(pc.dim("─".repeat(50)));
  console.log("");

  // Step 7: Execute outputs
  for (const output of outputs) {
    if (output === "display") {
      console.log(pc.cyan(`\nIcon Data (${format}):`));
      console.log(pc.dim("─".repeat(50)));
      console.log(pc.gray(data.length > 100 ? data.substring(0, 100) + "..." : data));
      console.log(pc.dim(`(${data.length} characters total)`));
      console.log(pc.dim("─".repeat(50)));
    }

    if (output === "clipboard") {
      const cs = spinner();
      cs.start("Copying to clipboard...");
      try {
        await copyToClipboard(data);
        cs.stop(pc.green("✓ Copied to clipboard!"));
      } catch (error) {
        cs.stop(pc.red("✗ Failed to copy to clipboard"));
        console.error(pc.red((error as Error).message));
      }
    }

    if (output === "file") {
      let filePath = options.output;

      if (!filePath) {
        const extension = format === "svg" ? "svg" : "txt";
        const suggested = `${iconName.replace(/[^a-z0-9]/gi, "-")}-icon.${extension}`;
        const fileInput = await text({
          message: "Enter output file path:",
          placeholder: suggested,
          initialValue: suggested,
        });
        if (isCancel(fileInput)) {
          cancel("File save cancelled");
          continue;
        }
        filePath = fileInput;
      }

      const fs = spinner();
      fs.start("Saving to file...");
      try {
        await writeFile(resolve(filePath), data, "utf-8");
        fs.stop(pc.green(`✓ Saved to ${pc.bold(filePath)}`));
      } catch (error) {
        fs.stop(pc.red("✗ Failed to save file"));
        console.error(pc.red((error as Error).message));
      }
    }
  }

  console.log("");
  outro(pc.green("Done! Happy coding! 🚀"));
}

function getAvailableNames(theme: IconTheme, type: IconType): string[] {
  const { fileNames, extensions, folderNames } = getAssociations(theme);
  if (type === "folder") return folderNames;
  return [...new Set([...fileNames, ...extensions])].sort();
}

program.parse();
