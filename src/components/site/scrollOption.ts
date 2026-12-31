// Scroll designs under review: add ?scroll=through, seams, box or logo to a page address.
export type Option = "through" | "seams" | "box" | "logo";
let chosen: Option | null | undefined;
export const readOption = (): Option | null => {
  if (chosen === undefined) {
    const v = new URLSearchParams(window.location.search).get("scroll");
    chosen = v === "through" || v === "seams" || v === "box" || v === "logo" ? v : null;
  }
  return chosen;
};
