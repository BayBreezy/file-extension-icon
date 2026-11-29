import type {
  FolderIconOptions,
  IconAssociations,
  IconByNameOptions,
  IconCustomizations,
  IconInfo,
  IconNames,
  IconOptions,
  IconResolver,
} from "../types/icons";

import { vsiFileIcons } from "../data/vsi/file-icons";
import { vsiFileExtensionsToIcons, vsiFileNamesToIcons } from "../data/vsi/file-names";
import { vsiFolderIcons, vsiFolderIconsOpen } from "../data/vsi/folder-icons";
import { vsiFolderNamesToIcons } from "../data/vsi/folder-names";
import { createThemeResolver } from "../utils/resolve";

const data = {
  fileIcons: vsiFileIcons,
  fileNames: vsiFileNamesToIcons,
  extensions: vsiFileExtensionsToIcons,
  folderIcons: vsiFolderIcons,
  folderIconsOpen: vsiFolderIconsOpen,
  folderNames: vsiFolderNamesToIcons,
};

const vsi: IconResolver = createThemeResolver(data);

/**
 * Gets the VSCode icon for a given file name
 * @param fileName - The file name or path (with or without extension)
 * @param options - `format`: `"base64"` (default), `"utf8"` or `"svg"`
 * @returns A base64-encoded SVG data URI (or the requested format)
 *
 * @example
 * ```ts
 * const icon = getVSIFileIcon('index.ts');
 * // Returns: "data:image/svg+xml;base64,..."
 * const svg = getVSIFileIcon('src/index.ts', { format: 'svg' });
 * ```
 */
export function getVSIFileIcon(fileName: string, options?: IconOptions): string {
  return vsi.getFileIcon(fileName, options);
}

/**
 * Gets the VSCode icon for a given folder name
 * @param folderName - The folder name or path
 * @param openOrOptions - Whether to get the open folder icon (default: false),
 *   or an options object: `{ open, format }`
 * @returns A base64-encoded SVG data URI (or the requested format)
 *
 * @example
 * ```ts
 * const closedIcon = getVSIFolderIcon('src');
 * const openIcon = getVSIFolderIcon('src', true);
 * const openSvg = getVSIFolderIcon('src', { open: true, format: 'svg' });
 * ```
 */
export function getVSIFolderIcon(
  folderName: string,
  openOrOptions?: boolean | FolderIconOptions
): string {
  return vsi.getFolderIcon(folderName, openOrOptions);
}

/**
 * Gets the VSCode icon for a file name or path, with details about what matched
 *
 * @example
 * ```ts
 * getVSIFileIconInfo('package.json');
 * // { iconName: '...', matchedBy: 'fileName', matchedKey: 'package.json', svg: '<svg...', dataUri: 'data:...' }
 * ```
 */
export function getVSIFileIconInfo(fileName: string): IconInfo {
  return vsi.getFileIconInfo(fileName);
}

/**
 * Gets the VSCode icon for a folder name or path, with details about what matched
 */
export function getVSIFolderIconInfo(folderName: string, open?: boolean): IconInfo {
  return vsi.getFolderIconInfo(folderName, open);
}

/**
 * Gets a VSCode icon by its icon name (see {@link getVSIIconNames})
 * @returns The icon, or `undefined` if the theme has no icon with that name
 *
 * @example
 * ```ts
 * getVSIIconByName('angular');
 * getVSIIconByName('android', { type: 'folder', open: true });
 * ```
 */
export function getVSIIconByName(
  iconName: string,
  options?: IconByNameOptions
): string | undefined {
  return vsi.getIconByName(iconName, options);
}

/**
 * Lists every VSCode file and folder icon name
 */
export function getVSIIconNames(): IconNames {
  return vsi.getIconNames();
}

/**
 * Lists every file name, extension and folder name that has a specific VSCode icon
 */
export function getVSIAssociations(): IconAssociations {
  return vsi.getAssociations();
}

/**
 * Creates VSCode icon functions with your own associations and icons layered on top
 *
 * @example
 * ```ts
 * const icons = createVSIIconResolver({ extensions: { tpl: 'angular' } });
 * icons.getFileIcon('page.tpl');
 * ```
 */
export function createVSIIconResolver(customizations?: IconCustomizations): IconResolver {
  return createThemeResolver(data, customizations);
}
