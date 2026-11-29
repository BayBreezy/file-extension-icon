// Theme-agnostic API
export {
  createIconResolver,
  getAssociations,
  getFileIcon,
  getFileIconInfo,
  getFolderIcon,
  getFolderIconInfo,
  getIconByName,
  getIconNames,
} from "./api/unified";

// Material Icon Theme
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

// VSCode Icons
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

// Type exports
export type * from "./types/icons";

// Utility exports
export { getIconFromMap, findIconInCollection } from "./utils/icon-map";
export { createDataUri, convertToBase64 } from "./utils/base64";
