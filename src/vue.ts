import { defineComponent, h } from "vue";
import type { IconTheme } from "./types/icons";
import type { DefineSetupFnComponent, PropType } from "vue";

import { getFileIcon, getFolderIcon } from "./api/unified";

// Vue 3 components: import from "@baybreezy/file-extension-icon/vue"

/**
 * Props for {@link FileIcon}. Other attributes (class, alt, ...) fall through to the `<img>`.
 */
export interface FileIconProps {
  /** The file name (or path) to show the icon for */
  name: string;
  /** Icon theme (default: `"material"`) */
  theme?: IconTheme;
  /** Width and height in pixels or any CSS length (default: `16`) */
  size?: number | string;
}

/**
 * Props for {@link FolderIcon}. Other attributes (class, alt, ...) fall through to the `<img>`.
 */
export interface FolderIconProps extends FileIconProps {
  /** Show the open folder icon */
  open?: boolean;
}

const sharedProps = {
  name: { type: String, required: true as const },
  theme: { type: String as PropType<IconTheme> },
  size: { type: [Number, String] as PropType<number | string>, default: 16 },
};

/**
 * Renders the icon for a file name as an `<img>`
 *
 * @example
 * ```vue
 * <FileIcon name="index.ts" />
 * <FileIcon name="package.json" theme="vsi" :size="24" />
 * ```
 */
export const FileIcon: DefineSetupFnComponent<FileIconProps> = defineComponent(
  (props: FileIconProps) => () =>
    h("img", {
      src: getFileIcon(props.name, { theme: props.theme, format: "utf8" }),
      alt: "",
      width: props.size,
      height: props.size,
    }),
  { name: "FileIcon", props: sharedProps }
);

/**
 * Renders the icon for a folder name as an `<img>`
 *
 * @example
 * ```vue
 * <FolderIcon name="src" :open="isExpanded" />
 * ```
 */
export const FolderIcon: DefineSetupFnComponent<FolderIconProps> = defineComponent(
  (props: FolderIconProps) => () =>
    h("img", {
      src: getFolderIcon(props.name, { theme: props.theme, open: props.open, format: "utf8" }),
      alt: "",
      width: props.size,
      height: props.size,
    }),
  { name: "FolderIcon", props: { ...sharedProps, open: { type: Boolean, default: false } } }
);
