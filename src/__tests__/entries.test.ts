import { describe, expect, it } from "vitest";

import * as root from "../index";
import * as material from "../material";
import * as vsi from "../vsi";

describe("Entry points", () => {
  it("material entry exposes only the Material API", () => {
    expect(Object.keys(material).sort()).toEqual(["getMaterialFileIcon", "getMaterialFolderIcon"]);
    expect(material.getMaterialFileIcon).toBe(root.getMaterialFileIcon);
    expect(material.getMaterialFolderIcon).toBe(root.getMaterialFolderIcon);
  });

  it("vsi entry exposes only the VSCode Icons API", () => {
    expect(Object.keys(vsi).sort()).toEqual(["getVSIFileIcon", "getVSIFolderIcon"]);
    expect(vsi.getVSIFileIcon).toBe(root.getVSIFileIcon);
    expect(vsi.getVSIFolderIcon).toBe(root.getVSIFolderIcon);
  });
});

describe("Object.prototype key names", () => {
  const names = ["constructor", "toString", "__proto__", "hasOwnProperty", "valueOf"];

  it("fall back to the generic file icon", () => {
    for (const name of names) {
      expect(root.getMaterialFileIcon(name)).toBe(root.getMaterialFileIcon("zzz-unknown"));
      expect(root.getVSIFileIcon(name)).toBe(root.getVSIFileIcon("zzz-unknown"));
    }
  });

  it("fall back to the generic folder icon", () => {
    for (const name of names) {
      expect(root.getMaterialFolderIcon(name)).toBe(root.getMaterialFolderIcon("zzz-unknown"));
      expect(root.getVSIFolderIcon(name, true)).toBe(root.getVSIFolderIcon("zzz-unknown", true));
    }
  });
});
