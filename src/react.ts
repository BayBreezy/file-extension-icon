import { createElement } from "react";
import type { IconTheme } from "./types/icons";
import type { ImgHTMLAttributes, ReactElement } from "react";

import { getFileIcon, getFolderIcon } from "./api/unified";

// React components: import from "@baybreezy/file-extension-icon/react"

interface BaseIconProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  /** The file or folder name (or path) to show the icon for */
  name: string;
  /** Icon theme (default: `"material"`) */
  theme?: IconTheme;
  /** Width and height in pixels or any CSS length (default: `16`) */
  size?: number | string;
}

/**
 * Props for {@link FileIcon}. Any other `<img>` attribute is passed through.
 */
export type FileIconProps = BaseIconProps;

/**
 * The element both components render
 */
export type IconElement = ReactElement<ImgHTMLAttributes<HTMLImageElement>>;

/**
 * Props for {@link FolderIcon}. Any other `<img>` attribute is passed through.
 */
export interface FolderIconProps extends BaseIconProps {
  /** Show the open folder icon */
  open?: boolean;
}

/**
 * Renders the icon for a file name as an `<img>`
 *
 * @example
 * ```tsx
 * <FileIcon name="index.ts" />
 * <FileIcon name="package.json" theme="vsi" size={24} alt="package.json" />
 * ```
 */
export function FileIcon({
  name,
  theme,
  size = 16,
  alt = "",
  ...rest
}: FileIconProps): IconElement {
  return createElement("img", {
    src: getFileIcon(name, { theme, format: "utf8" }),
    alt,
    width: size,
    height: size,
    ...rest,
  });
}

/**
 * Renders the icon for a folder name as an `<img>`
 *
 * @example
 * ```tsx
 * <FolderIcon name="src" open={isExpanded} />
 * ```
 */
export function FolderIcon({
  name,
  theme,
  open = false,
  size = 16,
  alt = "",
  ...rest
}: FolderIconProps): IconElement {
  return createElement("img", {
    src: getFolderIcon(name, { theme, open, format: "utf8" }),
    alt,
    width: size,
    height: size,
    ...rest,
  });
}
