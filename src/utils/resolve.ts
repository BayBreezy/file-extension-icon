import type { IconCollection, IconMap } from "../types/icons";

import { createDataUri } from "./base64";
import { findIconInCollection, getIconFromMap } from "./icon-map";

/**
 * The data a theme needs to resolve file icons
 */
interface FileIconSource {
  /** SVG collection keyed by icon name */
  icons: IconCollection;
  /** Exact file names (e.g. "package.json") to icon names */
  fileNames: IconMap;
  /** File extensions (e.g. "json") to icon names */
  extensions: IconMap;
}

/**
 * The data a theme needs to resolve folder icons
 */
interface FolderIconSource {
  /** Closed folder SVGs keyed by icon name */
  closed: IconMap;
  /** Open folder SVGs keyed by icon name */
  open: IconMap;
  /** Folder names to icon names */
  folderNames: IconMap;
}

/**
 * Resolves a file name to a base64 SVG data URI for the given theme.
 *
 * Matches from most to least specific: for "test.spec.ts" it tries
 * "test.spec.ts", then "spec.ts", then "ts". At each step exact file
 * names win over extensions. Falls back to the theme's generic "file" icon.
 */
export function resolveFileIcon(fileName: string, source: FileIconSource): string {
  const parts = fileName.toLowerCase().split(".");
  let iconName = "file";

  for (let i = 0; i < parts.length; i++) {
    const candidate = parts.slice(i).join(".");
    const match =
      getIconFromMap(source.fileNames, candidate) || getIconFromMap(source.extensions, candidate);
    if (match) {
      iconName = match;
      break;
    }
  }

  return createDataUri(findIconInCollection(source.icons, iconName));
}

/**
 * Resolves a folder name to a base64 SVG data URI for the given theme.
 * Falls back to the theme's generic "folder" icon.
 */
export function resolveFolderIcon(
  folderName: string,
  open: boolean,
  source: FolderIconSource
): string {
  const iconName = getIconFromMap(source.folderNames, folderName.toLowerCase()) || "folder";
  const iconMap = open ? source.open : source.closed;
  const icon = getIconFromMap(iconMap, iconName) || getIconFromMap(iconMap, "folder") || "";

  return createDataUri(icon);
}
