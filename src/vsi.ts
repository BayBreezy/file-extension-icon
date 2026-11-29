// VSCode Icons only: importing from "@baybreezy/file-extension-icon/vsi"
// loads just the VSCode Icons data, not the Material icon data.
export {
  createVSIIconResolver,
  getVSIAssociations,
  getVSIFileIcon,
  getVSIFileIconInfo,
  getVSIFolderIcon,
  getVSIFolderIconInfo,
  getVSIIconByName,
  getVSIIconNames,
} from "./api/vsi";

export type { VSIFileExtensionKeys, VSIFileNameKeys, VSIFolderNameKeys } from "./types/icons";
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
