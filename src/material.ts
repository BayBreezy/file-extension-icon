// Material Icon Theme only: importing from "@baybreezy/file-extension-icon/material"
// loads just the Material icon data, not the VSCode Icons data.
export {
  createMaterialIconResolver,
  getMaterialAssociations,
  getMaterialFileIcon,
  getMaterialFileIconInfo,
  getMaterialFolderIcon,
  getMaterialFolderIconInfo,
  getMaterialIconByName,
  getMaterialIconNames,
} from "./api/material";

export type {
  MaterialFileExtensionKeys,
  MaterialFileNameKeys,
  MaterialFolderNameKeys,
} from "./types/icons";
export type {
  FolderIconOptions,
  IconAssociations,
  IconByNameOptions,
  IconCustomizations,
  IconFormat,
  IconInfo,
  IconNames,
  IconOptions,
  IconResolver,
} from "./types/icons";
