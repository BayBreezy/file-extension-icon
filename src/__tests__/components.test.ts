import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

import { getFileIcon, getFolderIcon } from "../index";
import { FileIcon as ReactFileIcon, FolderIcon as ReactFolderIcon } from "../react";
import { FileIcon as VueFileIcon, FolderIcon as VueFolderIcon } from "../vue";

const renderVue = (component: Parameters<typeof h>[0], props: Record<string, unknown>) =>
  renderToString(createSSRApp({ render: () => h(component, props) }));

const decodeAttr = (html: string, attr: string) =>
  html
    .match(new RegExp(`${attr}="([^"]*)"`))?.[1]
    ?.replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");

describe("React components", () => {
  it("FileIcon renders an img with the icon", () => {
    const element = ReactFileIcon({ name: "index.ts" });
    expect(element.type).toBe("img");
    expect(element.props).toMatchObject({
      src: getFileIcon("index.ts", { format: "utf8" }),
      alt: "",
      width: 16,
      height: 16,
    });
  });

  it("FileIcon supports theme, size and passes other attributes through", () => {
    const element = ReactFileIcon({
      name: "index.ts",
      theme: "vsi",
      size: 32,
      alt: "TypeScript",
      className: "icon",
    });
    expect(element.props).toMatchObject({
      src: getFileIcon("index.ts", { theme: "vsi", format: "utf8" }),
      alt: "TypeScript",
      width: 32,
      className: "icon",
    });
  });

  it("FolderIcon renders open and closed icons", () => {
    expect(ReactFolderIcon({ name: "src" }).props).toMatchObject({
      src: getFolderIcon("src", { format: "utf8" }),
    });
    expect(ReactFolderIcon({ name: "src", open: true, theme: "vsi" }).props).toMatchObject({
      src: getFolderIcon("src", { open: true, theme: "vsi", format: "utf8" }),
    });
  });
});

describe("Vue components", () => {
  it("FileIcon renders an img with the icon", async () => {
    const html = await renderVue(VueFileIcon, { name: "index.ts" });
    expect(html).toMatch(/^<img /);
    expect(decodeAttr(html, "src")).toBe(getFileIcon("index.ts", { format: "utf8" }));
    expect(html).toContain('width="16"');
  });

  it("FileIcon supports theme, size and falls through other attributes", async () => {
    const html = await renderVue(VueFileIcon, {
      name: "index.ts",
      theme: "vsi",
      size: 24,
      class: "icon",
      alt: "TypeScript",
    });
    expect(decodeAttr(html, "src")).toBe(getFileIcon("index.ts", { theme: "vsi", format: "utf8" }));
    expect(html).toContain('width="24"');
    expect(html).toContain('class="icon"');
    expect(html).toContain('alt="TypeScript"');
  });

  it("FolderIcon renders open and closed icons", async () => {
    const closed = await renderVue(VueFolderIcon, { name: "src" });
    const open = await renderVue(VueFolderIcon, { name: "src", open: true });
    expect(decodeAttr(closed, "src")).toBe(getFolderIcon("src", { format: "utf8" }));
    expect(decodeAttr(open, "src")).toBe(getFolderIcon("src", { open: true, format: "utf8" }));
  });
});
