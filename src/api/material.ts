import { materialFileIcons } from "../data/material/file-icons";
import {
  materialFileExtensionsToIcons,
  materialFileNamesToIcons,
} from "../data/material/file-names";
import { materialFolderIcons, materialFolderIconsOpen } from "../data/material/folder-icons";
import { materialFolderNamesToIcons } from "../data/material/folder-names";
import { resolveFileIcon, resolveFolderIcon } from "../utils/resolve";

const fileSource = {
  icons: materialFileIcons,
  fileNames: materialFileNamesToIcons,
  extensions: materialFileExtensionsToIcons,
};

const folderSource = {
  closed: materialFolderIcons,
  open: materialFolderIconsOpen,
  folderNames: materialFolderNamesToIcons,
};

/**
 * Gets the Material Icon for a given file name
 * @param fileName - The file name (with or without extension)
 * @returns A base64-encoded SVG data URI
 *
 * @example
 * ```ts
 * const icon = getMaterialFileIcon('index.js');
 * // Returns: "data:image/svg+xml;base64,..."
 * ```
 */
export function getMaterialFileIcon(fileName: string): string {
  return resolveFileIcon(fileName, fileSource);
}

/**
 * Gets the Material Icon for a given folder name
 * @param folderName - The folder name
 * @param open - Whether to get the open folder icon (default: false)
 * @returns A base64-encoded SVG data URI
 *
 * @example
 * ```ts
 * const closedIcon = getMaterialFolderIcon('components');
 * const openIcon = getMaterialFolderIcon('components', true);
 * ```
 */
export function getMaterialFolderIcon(folderName: string, open = false): string {
  return resolveFolderIcon(folderName, open, folderSource);
}
