/// <reference types="node" />
import { describe, expect, it } from "vitest";
import type { IconFormat } from "../index";

import {
  createDataUri,
  createIconResolver,
  createMaterialIconResolver,
  createVSIIconResolver,
  getAssociations,
  getFileIcon,
  getFileIconInfo,
  getFolderIcon,
  getFolderIconInfo,
  getIconByName,
  getIconNames,
  getMaterialFileIcon,
  getMaterialFileIconInfo,
  getMaterialFolderIcon,
  getMaterialIconByName,
  getVSIFileIcon,
  getVSIFolderIcon,
  getVSIFolderIconInfo,
} from "../index";

const decodeBase64 = (uri: string) =>
  Buffer.from(uri.replace("data:image/svg+xml;base64,", ""), "base64").toString();

describe("Output formats", () => {
  it("defaults to a base64 data URI", () => {
    expect(getMaterialFileIcon("a.ts")).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(getMaterialFileIcon("a.ts", { format: "base64" })).toBe(getMaterialFileIcon("a.ts"));
  });

  it("returns raw SVG markup", () => {
    const svg = getMaterialFileIcon("a.ts", { format: "svg" });
    expect(svg).toMatch(/^<svg[\s>]/);
    expect(decodeBase64(getMaterialFileIcon("a.ts"))).toBe(svg);
  });

  it("returns a URL-encoded data URI that decodes to the same SVG", () => {
    for (const name of ["a.ts", "package.json", "Dockerfile", "unknown.zzz"]) {
      const svg = getVSIFileIcon(name, { format: "svg" });
      const uri = getVSIFileIcon(name, { format: "utf8" });
      expect(uri).toMatch(/^data:image\/svg\+xml,/);
      expect(uri).not.toMatch(/[<>"#\n]/);
      const decoded = decodeURIComponent(uri.replace("data:image/svg+xml,", ""));
      // Double quotes may be swapped for single quotes when the SVG has none
      expect(decoded).toBe(svg.includes("'") ? svg : svg.replaceAll('"', "'"));
    }
  });

  it("utf8 is smaller than base64 for the bundled icons", () => {
    const base64 = getMaterialFileIcon("a.ts").length;
    const utf8 = getMaterialFileIcon("a.ts", { format: "utf8" }).length;
    expect(utf8).toBeLessThan(base64);
  });

  it("supports formats for folders via an options object", () => {
    expect(getMaterialFolderIcon("src", { open: true, format: "svg" })).toBe(
      decodeBase64(getMaterialFolderIcon("src", true))
    );
    expect(getVSIFolderIcon("src", { format: "utf8" })).toMatch(/^data:image\/svg\+xml,/);
  });

  it("keeps the boolean open argument working", () => {
    expect(getMaterialFolderIcon("src", true)).toBe(getMaterialFolderIcon("src", { open: true }));
    expect(getMaterialFolderIcon("src", false)).toBe(getMaterialFolderIcon("src"));
    expect(getMaterialFolderIcon("src", true)).not.toBe(getMaterialFolderIcon("src"));
  });

  it("rejects unknown formats", () => {
    expect(() => getMaterialFileIcon("a.ts", { format: "png" as IconFormat })).toThrow(TypeError);
  });

  it("createDataUri keeps base64 as the default", () => {
    expect(createDataUri("<svg/>")).toBe(`data:image/svg+xml;base64,${btoa("<svg/>")}`);
    expect(createDataUri('<svg a="1"/>', "utf8")).toBe(
      "data:image/svg+xml,%3Csvg a='1'%2F%3E".replace("%2F", "/")
    );
  });

  it("encodes non-ASCII SVGs as UTF-8", () => {
    const svg = "<svg><title>Ünïcødé ✓</title></svg>";
    expect(decodeBase64(createDataUri(svg))).toBe(svg);
    expect(decodeURIComponent(createDataUri(svg, "utf8").slice(19))).toBe(svg);
  });
});

describe("Paths", () => {
  it("uses the last path segment for files", () => {
    expect(getMaterialFileIcon("src/app/package.json")).toBe(getMaterialFileIcon("package.json"));
    expect(getMaterialFileIcon("C:\\repo\\package.json")).toBe(getMaterialFileIcon("package.json"));
    expect(getVSIFileIcon("/abs/path/index.ts")).toBe(getVSIFileIcon("index.ts"));
    expect(getMaterialFileIcon("my.dir/README")).toBe(getMaterialFileIcon("README"));
  });

  it("uses the last path segment for folders, ignoring trailing separators", () => {
    expect(getMaterialFolderIcon("project/src/")).toBe(getMaterialFolderIcon("src"));
    expect(getVSIFolderIcon("a\\b\\node_modules", true)).toBe(
      getVSIFolderIcon("node_modules", true)
    );
  });
});

describe("Case-insensitive names", () => {
  it("matches mixed-case keys from the icon data", () => {
    const docker = getMaterialFileIconInfo("Dockerfile.dev");
    expect(docker.matchedBy).toBe("fileName");
    expect(docker.iconName).toBe("docker");
    expect(getMaterialFileIcon("dockerfile.dev")).toBe(getMaterialFileIcon("Dockerfile.dev"));
  });
});

describe("Icon info", () => {
  it("reports file name matches", () => {
    const info = getMaterialFileIconInfo("project/package.json");
    expect(info.matchedBy).toBe("fileName");
    expect(info.matchedKey).toBe("package.json");
    expect(info.dataUri).toBe(getMaterialFileIcon("package.json"));
    expect(decodeBase64(info.dataUri)).toBe(info.svg);
  });

  it("reports extension matches, most specific first", () => {
    expect(getMaterialFileIconInfo("index.ts")).toMatchObject({
      matchedBy: "extension",
      matchedKey: "ts",
    });
    expect(getMaterialFileIconInfo("app.spec.ts").matchedKey).not.toBe("ts");
  });

  it("reports defaults", () => {
    const info = getMaterialFileIconInfo("zzz.unknown");
    expect(info).toMatchObject({ iconName: "file", matchedBy: "default" });
    expect(info.matchedKey).toBeUndefined();
    expect(getVSIFolderIconInfo("zzz-unknown")).toMatchObject({
      iconName: "folder",
      matchedBy: "default",
    });
  });

  it("reports folder matches with open variants", () => {
    const closed = getFolderIconInfo("src");
    const open = getFolderIconInfo("src", { open: true });
    expect(closed.matchedBy).toBe("folderName");
    expect(closed.iconName).toBe(open.iconName);
    expect(closed.svg).not.toBe(open.svg);
  });
});

describe("Icons by name", () => {
  it("finds file and folder icons by icon name", () => {
    const tsIcon = getMaterialFileIconInfo("a.ts");
    expect(getMaterialIconByName(tsIcon.iconName)).toBe(tsIcon.dataUri);
    const src = getFolderIconInfo("src", { open: true });
    expect(getIconByName(src.iconName, { type: "folder", open: true, format: "svg" })).toBe(
      src.svg
    );
  });

  it("returns undefined for unknown icon names", () => {
    expect(getMaterialIconByName("definitely-not-an-icon")).toBeUndefined();
    expect(
      getIconByName("definitely-not-an-icon", { theme: "vsi", type: "folder" })
    ).toBeUndefined();
  });

  it("lists icon names, including icons no name maps to", () => {
    const names = getIconNames();
    expect(names.file).toContain("file");
    expect(names.folder).toContain("folder");
    expect(names.file.length).toBeGreaterThan(300);
    expect(getIconNames("vsi").file.length).toBeGreaterThan(600);
    expect([...names.file].sort()).toEqual(names.file);
  });

  it("every listed icon name resolves", () => {
    for (const theme of ["material", "vsi"] as const) {
      const { file, folder } = getIconNames(theme);
      for (const name of file) expect(getIconByName(name, { theme })).toBeDefined();
      for (const name of folder) {
        expect(getIconByName(name, { theme, type: "folder", open: true })).toBeDefined();
      }
    }
  });

  it("lists associations", () => {
    const material = getAssociations();
    expect(material.fileNames).toContain("package.json");
    expect(material.extensions).toContain("ts");
    expect(material.folderNames).toContain("src");
    expect(material.extensions.every((ext) => ext === ext.toLowerCase())).toBe(true);
    expect(getAssociations("vsi").extensions).toContain("ts");
  });
});

describe("Theme-agnostic API", () => {
  it("defaults to Material", () => {
    expect(getFileIcon("a.ts")).toBe(getMaterialFileIcon("a.ts"));
    expect(getFolderIcon("src", { open: true })).toBe(getMaterialFolderIcon("src", true));
    expect(getFileIconInfo("a.ts")).toEqual(getMaterialFileIconInfo("a.ts"));
  });

  it("switches to VSCode Icons", () => {
    expect(getFileIcon("a.ts", { theme: "vsi" })).toBe(getVSIFileIcon("a.ts"));
    expect(getFolderIcon("src", { theme: "vsi", format: "svg" })).toBe(
      getVSIFolderIcon("src", { format: "svg" })
    );
  });

  it("rejects unknown themes", () => {
    // @ts-expect-error -- testing a runtime guard
    expect(() => getFileIcon("a.ts", { theme: "nope" })).toThrow(TypeError);
  });
});

describe("Custom resolvers", () => {
  const customSvg = '<svg xmlns="http://www.w3.org/2000/svg"><circle r="4"/></svg>';

  it("maps new names to existing icons", () => {
    const icons = createMaterialIconResolver({
      extensions: { ".tpl": "html", tmpl: "html" },
      fileNames: { "My.Config": "json" },
      folderNames: { infra: "folder-src" },
    });
    expect(icons.getFileIcon("page.tpl")).toBe(getMaterialFileIcon("index.html"));
    expect(icons.getFileIcon("PAGE.TMPL")).toBe(getMaterialFileIcon("index.html"));
    expect(icons.getFileIconInfo("dir/my.config")).toMatchObject({
      iconName: "json",
      matchedBy: "fileName",
    });
    expect(icons.getFolderIcon("infra", true)).toBe(getMaterialFolderIcon("src", true));
  });

  it("overrides built-in associations", () => {
    const jsIcon = createVSIIconResolver().getFileIconInfo("a.js").iconName;
    const icons = createVSIIconResolver({ extensions: { ts: jsIcon } });
    expect(icons.getFileIconInfo("a.ts").iconName).toBe(jsIcon);
    // The built-in functions are unaffected
    expect(getVSIFileIcon("a.ts")).not.toBe(icons.getFileIcon("a.ts"));
  });

  it("adds custom file and folder icons", () => {
    const icons = createIconResolver({
      theme: "vsi",
      fileIcons: { acme: customSvg },
      fileNames: { "acme.yml": "acme" },
      folderIcons: { "acme-folder": { closed: customSvg } },
      folderNames: { acme: "acme-folder" },
    });
    expect(icons.getFileIcon("acme.yml", { format: "svg" })).toBe(customSvg);
    expect(icons.getFolderIcon("acme", { open: true, format: "svg" })).toBe(customSvg);
    expect(icons.getIconByName("acme", { format: "svg" })).toBe(customSvg);
    expect(icons.getIconNames().file).toContain("acme");
    expect(icons.getAssociations().fileNames).toContain("acme.yml");
  });

  it("falls back to the generic icon when a mapping points to a missing icon", () => {
    const icons = createMaterialIconResolver({ extensions: { foo: "no-such-icon" } });
    expect(icons.getFileIconInfo("a.foo")).toMatchObject({
      iconName: "file",
      matchedBy: "default",
    });
  });
});

describe("Caching", () => {
  it("returns identical strings for repeated lookups", () => {
    const first = getMaterialFileIcon("a.ts", { format: "utf8" });
    expect(getMaterialFileIcon("b.ts", { format: "utf8" })).toBe(first);
  });
});
