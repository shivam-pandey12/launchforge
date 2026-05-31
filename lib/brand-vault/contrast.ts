const hexPattern = /^#[0-9a-f]{6}$/i;

function channelToLinear(value: number) {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

function luminance(hex: string) {
  if (!hexPattern.test(hex)) return null;
  const red = parseInt(hex.slice(1, 3), 16);
  const green = parseInt(hex.slice(3, 5), 16);
  const blue = parseInt(hex.slice(5, 7), 16);

  return (0.2126 * channelToLinear(red)) + (0.7152 * channelToLinear(green)) + (0.0722 * channelToLinear(blue));
}

export function getContrastRatio(foreground: string, background: string) {
  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);

  if (foregroundLuminance == null || backgroundLuminance == null) return null;

  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrastWarning(foreground: string, background: string) {
  const ratio = getContrastRatio(foreground, background);

  if (ratio == null) return "Enter valid hex colors to check readability.";
  if (ratio < 4.5) return `Text/background contrast is ${ratio.toFixed(1)}:1. Aim for 4.5:1 or higher for readable launch assets.`;
  if (ratio < 7) return `Text/background contrast is ${ratio.toFixed(1)}:1. Readable, but stronger contrast will look better in exports.`;

  return "";
}
