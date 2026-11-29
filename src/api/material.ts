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

import { materialFileIcons } from "../data/material/file-icons";
import {
  materialFileExtensionsToIcons,
  materialFileNamesToIcons,
} from "../data/material/file-names";
import { materialFolderIcons, materialFolderIconsOpen } from "../data/material/folder-icons";
import { materialFolderNamesToIcons } from "../data/material/folder-names";
import { createThemeResolver } from "../utils/resolve";

const data = {
  fileIcons: materialFileIcons,
  fileNames: materialFileNamesToIcons,
  extensions: materialFileExtensionsToIcons,
  folderIcons: materialFolderIcons,
  folderIconsOpen: materialFolderIconsOpen,
  folderNames: materialFolderNamesToIcons,
};

const material: IconResolver = createThemeResolver(data);

/**
 * Gets the Material icon for a given file name
 * @param fileName - The file name or path (with or without extension)
 * @param options - `format`: `"base64"` (default), `"utf8"` or `"svg"`
 * @returns A base64-encoded SVG data URI (or the requested format)
 *
 * @example
 * ```ts
 * const icon = getMaterialFileIcon('index.js');
 * // Returns: "data:image/svg+xml;base64,..."
 * const svg = getMaterialFileIcon('src/index.js', { format: 'svg' });
 * ```
 */
export function getMaterialFileIcon(fileName: string, options?: IconOptions): string {
  return material.getFileIcon(fileName, options);
}

/**
 * Gets the Material icon for a given folder name
 * @param folderName - The folder name or path
 * @param openOrOptions - Whether to get the open folder icon (default: false),
 *   or an options object: `{ open, format }`
 * @returns A base64-encoded SVG data URI (or the requested format)
 *
 * @example
 * ```ts
 * const closedIcon = getMaterialFolderIcon('components');
 * const openIcon = getMaterialFolderIcon('components', true);
 * const openSvg = getMaterialFolderIcon('components', { open: true, format: 'svg' });
 * ```
 */
export function getMaterialFolderIcon(
  folderName: string,
  openOrOptions?: boolean | FolderIconOptions
): string {
  return material.getFolderIcon(folderName, openOrOptions);
}

/**
 * Gets the Material icon for a file name or path, with details about what matched
 *
 * @example
 * ```ts
 * getMaterialFileIconInfo('package.json');
 * // { iconName: '...', matchedBy: 'fileName', matchedKey: 'package.json', svg: '<svg...', dataUri: 'data:...' }
 * ```
 */
export function getMaterialFileIconInfo(fileName: string): IconInfo {
  return material.getFileIconInfo(fileName);
}

/**
 * Gets the Material icon for a folder name or path, with details about what matched
 */
export function getMaterialFolderIconInfo(folderName: string, open?: boolean): IconInfo {
  return material.getFolderIconInfo(folderName, open);
}

/**
 * Gets a Material icon by its icon name (see {@link getMaterialIconNames})
 * @returns The icon, or `undefined` if the theme has no icon with that name
 *
 * @example
 * ```ts
 * getMaterialIconByName('html');
 * getMaterialIconByName('folder-src', { type: 'folder', open: true });
 * ```
 */
export function getMaterialIconByName(
  iconName: string,
  options?: IconByNameOptions
): string | undefined {
  return material.getIconByName(iconName, options);
}

/**
 * Lists every Material file and folder icon name
 */
export function getMaterialIconNames(): IconNames {
  return material.getIconNames();
}

/**
 * Lists every file name, extension and folder name that has a specific Material icon
 */
export function getMaterialAssociations(): IconAssociations {
  return material.getAssociations();
}

/**
 * Creates Material icon functions with your own associations and icons layered on top
 *
 * @example
 * ```ts
 * const icons = createMaterialIconResolver({ extensions: { tpl: 'html' } });
 * icons.getFileIcon('page.tpl');
 * ```
 */
export function createMaterialIconResolver(customizations?: IconCustomizations): IconResolver {
  return createThemeResolver(data, customizations);
}
