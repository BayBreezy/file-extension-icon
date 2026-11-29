import type {
  FolderIconOptions,
  IconAssociations,
  IconByNameOptions,
  IconCollection,
  IconCustomizations,
  IconFormat,
  IconInfo,
  IconMap,
  IconNames,
  IconOptions,
  IconResolver,
} from "../types/icons";

import { createDataUri } from "./base64";

/**
 * The raw data of one icon theme
 */
interface ThemeData {
  fileIcons: IconCollection;
  fileNames: IconMap;
  extensions: IconMap;
  folderIcons: IconMap;
  folderIconsOpen: IconMap;
  folderNames: IconMap;
}

interface Match {
  iconName: string;
  matchedBy: IconInfo["matchedBy"];
  matchedKey?: string;
}

const FORMATS: readonly IconFormat[] = ["base64", "utf8", "svg"];

// Returned when a theme has no usable icon at all (never the case for the
// bundled themes, but keeps the return type a valid SVG).
const EMPTY_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none"/></svg>';

/**
 * Builds a case-insensitive lookup from icon maps. Later maps override
 * earlier ones. Within one map, a key that is already lower case wins over a
 * mixed-case duplicate, so existing lookups never change.
 */
function toLookup(maps: (Record<string, string> | undefined)[], stripDot = false) {
  const lookup = new Map<string, string>();
  for (const map of maps) {
    if (!map) continue;
    const mixedCase: [string, string][] = [];
    for (const [rawKey, value] of Object.entries(map)) {
      const key = stripDot ? rawKey.replace(/^\./, "") : rawKey;
      const lower = key.toLowerCase();
      if (lower === key) lookup.set(key, value);
      else mixedCase.push([lower, value]);
    }
    for (const [lower, value] of mixedCase) {
      if (!Object.hasOwn(map, lower)) lookup.set(lower, value);
    }
  }
  return lookup;
}

/**
 * Returns the last segment of a path ("src/app/main.ts" -> "main.ts"),
 * accepting both "/" and "\" separators and trailing separators.
 */
function baseName(path: string): string {
  const segments = path.split(/[\\/]/).filter((segment) => segment !== "");
  return segments.at(-1) ?? "";
}

function assertFormat(format: IconFormat): void {
  if (!FORMATS.includes(format)) {
    throw new TypeError(
      `Unknown icon format "${String(format)}". Expected one of: ${FORMATS.join(", ")}`
    );
  }
}

/**
 * Creates the icon functions for one theme, optionally layered with
 * custom associations and icons.
 */
export function createThemeResolver(
  data: ThemeData,
  custom: IconCustomizations = {}
): IconResolver {
  // Lookups are built on first use so importing the package stays cheap.
  let lookups:
    | {
        fileNames: Map<string, string>;
        extensions: Map<string, string>;
        folderNames: Map<string, string>;
        fileIcons: Map<string, string>;
        folderIcons: Map<string, string>;
        folderIconsOpen: Map<string, string>;
      }
    | undefined;

  function getLookups() {
    if (lookups) return lookups;
    const fileIcons = new Map<string, string>();
    for (const map of data.fileIcons) {
      for (const [name, svg] of Object.entries(map)) fileIcons.set(name, svg);
    }
    for (const [name, svg] of Object.entries(custom.fileIcons ?? {})) fileIcons.set(name, svg);

    const folderIcons = new Map(Object.entries(data.folderIcons));
    const folderIconsOpen = new Map(Object.entries(data.folderIconsOpen));
    for (const [name, { closed, open }] of Object.entries(custom.folderIcons ?? {})) {
      folderIcons.set(name, closed);
      folderIconsOpen.set(name, open ?? closed);
    }

    lookups = {
      fileNames: toLookup([data.fileNames, custom.fileNames]),
      extensions: toLookup([data.extensions, custom.extensions], true),
      folderNames: toLookup([data.folderNames, custom.folderNames]),
      fileIcons,
      folderIcons,
      folderIconsOpen,
    };
    return lookups;
  }

  // Encoded data URIs per icon. Bounded by the number of icons in the theme.
  const cache = new Map<string, string>();

  function render(svg: string, cacheKey: string, format: IconFormat = "base64"): string {
    assertFormat(format);
    if (format === "svg") return svg;
    const key = `${format}:${cacheKey}`;
    let uri = cache.get(key);
    if (uri === undefined) {
      uri = createDataUri(svg, format);
      cache.set(key, uri);
    }
    return uri;
  }

  /**
   * Matches from most to least specific: for "test.spec.ts" it tries
   * "test.spec.ts", then "spec.ts", then "ts". At each step exact file
   * names win over extensions.
   */
  function matchFile(fileName: string): Match {
    const { fileNames, extensions, fileIcons } = getLookups();
    const parts = baseName(fileName).toLowerCase().split(".");

    for (let i = 0; i < parts.length; i++) {
      const candidate = parts.slice(i).join(".");
      const byName = fileNames.get(candidate);
      if (byName && fileIcons.has(byName)) {
        return { iconName: byName, matchedBy: "fileName", matchedKey: candidate };
      }
      const byExtension = extensions.get(candidate);
      if (byExtension && fileIcons.has(byExtension)) {
        return { iconName: byExtension, matchedBy: "extension", matchedKey: candidate };
      }
    }
    return { iconName: "file", matchedBy: "default" };
  }

  function matchFolder(folderName: string): Match {
    const { folderNames, folderIcons } = getLookups();
    const key = baseName(folderName).toLowerCase();
    const iconName = folderNames.get(key);
    if (iconName && folderIcons.has(iconName)) {
      return { iconName, matchedBy: "folderName", matchedKey: key };
    }
    return { iconName: "folder", matchedBy: "default" };
  }

  function fileSvg(iconName: string): string {
    return getLookups().fileIcons.get(iconName) ?? EMPTY_SVG;
  }

  function folderSvg(iconName: string, open: boolean): string {
    const { folderIcons, folderIconsOpen } = getLookups();
    const map = open ? folderIconsOpen : folderIcons;
    return map.get(iconName) ?? map.get("folder") ?? "";
  }

  function toInfo(match: Match, svg: string, cacheKey: string): IconInfo {
    return { ...match, svg, dataUri: render(svg, cacheKey) };
  }

  return {
    getFileIcon(fileName, options: IconOptions = {}) {
      const { iconName } = matchFile(fileName);
      return render(fileSvg(iconName), `file:${iconName}`, options.format);
    },

    getFolderIcon(folderName, openOrOptions: boolean | FolderIconOptions = {}) {
      // Anything that isn't an options object is the original `open` flag
      // (kept truthy-compatible for plain JavaScript callers).
      const options: FolderIconOptions =
        typeof openOrOptions === "object" && openOrOptions !== null
          ? openOrOptions
          : { open: Boolean(openOrOptions) };
      const open = options.open ?? false;
      const { iconName } = matchFolder(folderName);
      return render(folderSvg(iconName, open), `folder:${open}:${iconName}`, options.format);
    },

    getFileIconInfo(fileName) {
      const match = matchFile(fileName);
      return toInfo(match, fileSvg(match.iconName), `file:${match.iconName}`);
    },

    getFolderIconInfo(folderName, open = false) {
      const match = matchFolder(folderName);
      return toInfo(match, folderSvg(match.iconName, open), `folder:${open}:${match.iconName}`);
    },

    getIconByName(iconName, options: IconByNameOptions = {}) {
      const { type = "file", open = false, format } = options;
      const { fileIcons, folderIcons, folderIconsOpen } = getLookups();
      if (type === "folder") {
        const svg = (open ? folderIconsOpen : folderIcons).get(iconName);
        return svg === undefined ? undefined : render(svg, `folder:${open}:${iconName}`, format);
      }
      const svg = fileIcons.get(iconName);
      return svg === undefined ? undefined : render(svg, `file:${iconName}`, format);
    },

    getIconNames(): IconNames {
      const { fileIcons, folderIcons } = getLookups();
      return { file: [...fileIcons.keys()].sort(), folder: [...folderIcons.keys()].sort() };
    },

    getAssociations(): IconAssociations {
      const { fileNames, extensions, folderNames } = getLookups();
      return {
        fileNames: [...fileNames.keys()].sort(),
        extensions: [...extensions.keys()].sort(),
        folderNames: [...folderNames.keys()].sort(),
      };
    },
  };
}
