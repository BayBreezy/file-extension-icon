import type {
  FolderIconOptions,
  IconAssociations,
  IconByNameOptions,
  IconCustomizations,
  IconInfo,
  IconNames,
  IconOptions,
  IconResolver,
  IconTheme,
  ThemeOption,
} from "../types/icons";

import {
  createMaterialIconResolver,
  getMaterialAssociations,
  getMaterialFileIcon,
  getMaterialFileIconInfo,
  getMaterialFolderIcon,
  getMaterialFolderIconInfo,
  getMaterialIconByName,
  getMaterialIconNames,
} from "./material";
import {
  createVSIIconResolver,
  getVSIAssociations,
  getVSIFileIcon,
  getVSIFileIconInfo,
  getVSIFolderIcon,
  getVSIFolderIconInfo,
  getVSIIconByName,
  getVSIIconNames,
} from "./vsi";

const THEMES: readonly IconTheme[] = ["material", "vsi"];

function isVsi(theme: IconTheme = "material"): boolean {
  if (!THEMES.includes(theme)) {
    throw new TypeError(
      `Unknown icon theme "${String(theme)}". Expected one of: ${THEMES.join(", ")}`
    );
  }
  return theme === "vsi";
}

/**
 * Gets the icon for a file name or path in either theme
 * @param fileName - The file name or path
 * @param options - `theme`: `"material"` (default) or `"vsi"`; `format`: `"base64"` (default), `"utf8"` or `"svg"`
 *
 * @example
 * ```ts
 * getFileIcon('index.ts');                                  // Material, base64 data URI
 * getFileIcon('index.ts', { theme: 'vsi', format: 'svg' }); // VSCode Icons, raw SVG
 * ```
 */
export function getFileIcon(fileName: string, options: IconOptions & ThemeOption = {}): string {
  return isVsi(options.theme)
    ? getVSIFileIcon(fileName, options)
    : getMaterialFileIcon(fileName, options);
}

/**
 * Gets the icon for a folder name or path in either theme
 * @param folderName - The folder name or path
 * @param options - `theme`: `"material"` (default) or `"vsi"`; `open`; `format`
 *
 * @example
 * ```ts
 * getFolderIcon('src', { open: true });
 * getFolderIcon('src', { theme: 'vsi', format: 'utf8' });
 * ```
 */
export function getFolderIcon(
  folderName: string,
  options: FolderIconOptions & ThemeOption = {}
): string {
  return isVsi(options.theme)
    ? getVSIFolderIcon(folderName, options)
    : getMaterialFolderIcon(folderName, options);
}

/**
 * Gets the icon for a file name or path, with details about what matched
 */
export function getFileIconInfo(fileName: string, options: ThemeOption = {}): IconInfo {
  return isVsi(options.theme) ? getVSIFileIconInfo(fileName) : getMaterialFileIconInfo(fileName);
}

/**
 * Gets the icon for a folder name or path, with details about what matched
 */
export function getFolderIconInfo(
  folderName: string,
  options: { open?: boolean } & ThemeOption = {}
): IconInfo {
  return isVsi(options.theme)
    ? getVSIFolderIconInfo(folderName, options.open)
    : getMaterialFolderIconInfo(folderName, options.open);
}

/**
 * Gets an icon by its icon name (see {@link getIconNames})
 * @returns The icon, or `undefined` if the theme has no icon with that name
 */
export function getIconByName(
  iconName: string,
  options: IconByNameOptions & ThemeOption = {}
): string | undefined {
  return isVsi(options.theme)
    ? getVSIIconByName(iconName, options)
    : getMaterialIconByName(iconName, options);
}

/**
 * Lists every file and folder icon name in a theme (default: `"material"`)
 */
export function getIconNames(theme?: IconTheme): IconNames {
  return isVsi(theme) ? getVSIIconNames() : getMaterialIconNames();
}

/**
 * Lists every file name, extension and folder name that has a specific icon in a theme
 */
export function getAssociations(theme?: IconTheme): IconAssociations {
  return isVsi(theme) ? getVSIAssociations() : getMaterialAssociations();
}

/**
 * Creates icon functions for a theme with your own associations and icons layered on top
 *
 * @example
 * ```ts
 * const icons = createIconResolver({ theme: 'vsi', folderNames: { infra: 'docker' } });
 * icons.getFolderIcon('infra');
 * ```
 */
export function createIconResolver(options: IconCustomizations & ThemeOption = {}): IconResolver {
  const { theme, ...customizations } = options;
  return isVsi(theme)
    ? createVSIIconResolver(customizations)
    : createMaterialIconResolver(customizations);
}
