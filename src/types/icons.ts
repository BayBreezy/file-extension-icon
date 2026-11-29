import {
  materialFileExtensionsToIcons,
  materialFileNamesToIcons,
} from "../data/material/file-names";
import { materialFolderNamesToIcons } from "../data/material/folder-names";
import { vsiFileExtensionsToIcons, vsiFileNamesToIcons } from "../data/vsi/file-names";
import { vsiFolderNamesToIcons } from "../data/vsi/folder-names";

/**
 * Represents a mapping from icon names to their SVG content
 */
export type IconMap = Record<string, string>;

/**
 * Represents a collection of icon maps (for split icon files)
 */
export type IconCollection = IconMap[];

/**
 * The icon themes bundled with this package
 * - `"material"`: Material Icon Theme
 * - `"vsi"`: VSCode Icons
 */
export type IconTheme = "material" | "vsi";

/**
 * How an icon is returned
 * - `"base64"` (default): `data:image/svg+xml;base64,...`
 * - `"utf8"`: URL-encoded `data:image/svg+xml,...` (usually smaller than base64)
 * - `"svg"`: the raw `<svg>...</svg>` markup
 */
export type IconFormat = "base64" | "utf8" | "svg";

/**
 * Options for getting file icons
 */
export interface IconOptions {
  /** How the icon is returned (default: `"base64"`) */
  format?: IconFormat;
}

/**
 * Options for getting folder icons
 */
export interface FolderIconOptions {
  /** Whether to get the open folder icon */
  open?: boolean;
  /** How the icon is returned (default: `"base64"`) */
  format?: IconFormat;
}

/**
 * Options for getting an icon directly by its icon name
 */
export interface IconByNameOptions {
  /** Whether to look in the file or the folder icons (default: `"file"`) */
  type?: "file" | "folder";
  /** For folder icons: whether to get the open variant */
  open?: boolean;
  /** How the icon is returned (default: `"base64"`) */
  format?: IconFormat;
}

/**
 * Adds a theme choice to the options of the theme-agnostic functions
 */
export interface ThemeOption {
  /** Which icon theme to use (default: `"material"`) */
  theme?: IconTheme;
}

/**
 * Details about how a file or folder name was resolved
 */
export interface IconInfo {
  /** The name of the icon that was used, e.g. `"typescript"` or `"folder-src"` */
  iconName: string;
  /**
   * What matched: an exact file name, a file extension, a folder name, or
   * nothing (`"default"`, in which case the generic file or folder icon is used)
   */
  matchedBy: "fileName" | "extension" | "folderName" | "default";
  /** The key that matched, e.g. `"package.json"` or `"ts"` (undefined for `"default"`) */
  matchedKey?: string;
  /** The raw SVG markup */
  svg: string;
  /** The icon as a base64 data URI */
  dataUri: string;
}

/**
 * Lists of all the icon names in a theme
 */
export interface IconNames {
  /** File icon names */
  file: string[];
  /** Folder icon names */
  folder: string[];
}

/**
 * Lists of all the names a theme recognises
 */
export interface IconAssociations {
  /** Exact file names, e.g. `"package.json"` */
  fileNames: string[];
  /** File extensions without the leading dot, e.g. `"ts"` or `"spec.ts"` */
  extensions: string[];
  /** Folder names, e.g. `"src"` */
  folderNames: string[];
}

/**
 * Custom associations and icons layered on top of a theme
 *
 * @example
 * ```ts
 * const icons = createMaterialIconResolver({
 *   extensions: { tpl: "html" },          // map to an existing icon
 *   fileNames: { "my.config": "acme" },   // map to a custom icon below
 *   fileIcons: { acme: "<svg ...>...</svg>" },
 *   folderNames: { infra: "folder-server" },
 * });
 * ```
 */
export interface IconCustomizations {
  /** Exact file names to icon names. Takes priority over the theme's own. */
  fileNames?: Record<string, string>;
  /** File extensions (with or without a leading dot) to icon names */
  extensions?: Record<string, string>;
  /** Folder names to icon names */
  folderNames?: Record<string, string>;
  /** Extra file icons: icon name to SVG markup */
  fileIcons?: Record<string, string>;
  /** Extra folder icons: icon name to SVG markup (`open` defaults to `closed`) */
  folderIcons?: Record<string, { closed: string; open?: string }>;
}

/**
 * A set of icon functions for one theme, optionally with customizations
 */
export interface IconResolver {
  /** Gets the icon for a file name or path */
  getFileIcon(fileName: string, options?: IconOptions): string;
  /** Gets the icon for a folder name or path */
  getFolderIcon(folderName: string, openOrOptions?: boolean | FolderIconOptions): string;
  /** Gets the icon for a file name or path, with details about the match */
  getFileIconInfo(fileName: string): IconInfo;
  /** Gets the icon for a folder name or path, with details about the match */
  getFolderIconInfo(folderName: string, open?: boolean): IconInfo;
  /** Gets an icon by its icon name, or `undefined` if there is no such icon */
  getIconByName(iconName: string, options?: IconByNameOptions): string | undefined;
  /** Lists every file and folder icon name */
  getIconNames(): IconNames;
  /** Lists every file name, extension and folder name that has a specific icon */
  getAssociations(): IconAssociations;
}

/**
 * The Material File Extension Keys
 */
export type MaterialFileExtensionKeys = keyof typeof materialFileExtensionsToIcons;

/**
 * The Material File Name Keys
 */
export type MaterialFileNameKeys = keyof typeof materialFileNamesToIcons;

/**
 * The Material Folder Name Keys
 */
export type MaterialFolderNameKeys = keyof typeof materialFolderNamesToIcons;

/**
 * The VSCode File Extension Keys
 */
export type VSIFileExtensionKeys = keyof typeof vsiFileExtensionsToIcons;

/**
 * The VSCode File Name Keys
 */
export type VSIFileNameKeys = keyof typeof vsiFileNamesToIcons;

/**
 * The VSCode Folder Name Keys
 */
export type VSIFolderNameKeys = keyof typeof vsiFolderNamesToIcons;
