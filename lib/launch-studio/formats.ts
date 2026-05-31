import type { LaunchDesignFormat, LaunchFormatPreset } from "./types";

export const customCanvasMin = 128;
export const customCanvasMax = 6000;
export const customCanvasLargeWarning = 3200;

export const formatPresets: Record<LaunchDesignFormat, LaunchFormatPreset> = {
  "Instagram Square": {
    format: "Instagram Square",
    width: 1080,
    height: 1080,
    description: "Square social launch card."
  },
  "Instagram Story": {
    format: "Instagram Story",
    width: 1080,
    height: 1920,
    description: "Vertical story poster."
  },
  "YouTube Thumbnail": {
    format: "YouTube Thumbnail",
    width: 1280,
    height: 720,
    description: "Wide thumbnail canvas."
  },
  "X/Twitter Post": {
    format: "X/Twitter Post",
    width: 1200,
    height: 675,
    description: "Wide feed graphic."
  },
  "LinkedIn Banner": {
    format: "LinkedIn Banner",
    width: 1200,
    height: 627,
    description: "Professional launch card."
  },
  "Website Hero Card": {
    format: "Website Hero Card",
    width: 1600,
    height: 900,
    description: "Hero preview for landing pages."
  },
  "Update Card": {
    format: "Update Card",
    width: 1200,
    height: 1200,
    description: "Square product update card."
  },
  Custom: {
    format: "Custom",
    width: 1200,
    height: 1200,
    description: "Set your own canvas size."
  }
};

export const activeFormatPresets = Object.values(formatPresets);

export function getFormatPreset(format: LaunchDesignFormat) {
  return formatPresets[format] || formatPresets["Instagram Square"];
}

export function getCanvasPreset(format: LaunchDesignFormat, customWidth?: number, customHeight?: number) {
  const preset = getFormatPreset(format);
  if (format !== "Custom") return preset;

  const width = Number(customWidth || preset.width);
  const height = Number(customHeight || preset.height);

  return {
    ...preset,
    width: Number.isFinite(width) ? Math.min(customCanvasMax, Math.max(customCanvasMin, Math.round(width))) : preset.width,
    height: Number.isFinite(height) ? Math.min(customCanvasMax, Math.max(customCanvasMin, Math.round(height))) : preset.height
  };
}
