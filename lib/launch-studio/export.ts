"use client";

import { toPng } from "html-to-image";
import { designDownloadName } from "./utils";

export async function exportDesignNodeAsPng({
  node,
  projectSlug,
  designTitle
}: {
  node: HTMLElement;
  projectSlug: string;
  designTitle: string;
}) {
  const dataUrl = await toPng(node, {
    cacheBust: true,
    pixelRatio: 2
  });
  const link = document.createElement("a");
  link.download = designDownloadName(projectSlug, designTitle);
  link.href = dataUrl;
  link.click();
}
