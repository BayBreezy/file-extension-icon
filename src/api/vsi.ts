import { vsiFileIcons } from "../data/vsi/file-icons";
import { vsiFileExtensionsToIcons, vsiFileNamesToIcons } from "../data/vsi/file-names";
import { vsiFolderIcons, vsiFolderIconsOpen } from "../data/vsi/folder-icons";
import { vsiFolderNamesToIcons } from "../data/vsi/folder-names";
import { resolveFileIcon, resolveFolderIcon } from "../utils/resolve";

const fileSource = {
  icons: vsiFileIcons,
  fileNames: vsiFileNamesToIcons,
  extensions: vsiFileExtensionsToIcons,
};

const folderSource = {
  closed: vsiFolderIcons,
  open: vsiFolderIconsOpen,
  folderNames: vsiFolderNamesToIcons,
};

/**
 * Gets the VSCode Icon for a given file name
 * @param fileName - The file name (with or without extension)
 * @returns A base64-encoded SVG data URI
 *
 * @example
 * ```ts
 * const icon = getVSIFileIcon('index.ts');
 * // Returns: "data:image/svg+xml;base64,..."
 * ```
 */
export function getVSIFileIcon(fileName: string): string {
  return resolveFileIcon(fileName, fileSource);
}

/**
 * Gets the VSCode Icon for a given folder name
 * @param folderName - The folder name
 * @param open - Whether to get the open folder icon (default: false)
 * @returns A base64-encoded SVG data URI
 *
 * @example
 * ```ts
 * const closedIcon = getVSIFolderIcon('src');
 * const openIcon = getVSIFolderIcon('src', true);
 * ```
 */
export function getVSIFolderIcon(folderName: string, open = false): string {
  return resolveFolderIcon(folderName, open, folderSource);
}
