export const SITE_URL = "https://diwali-card-maker.netlify.app";
export const SHARE_TEXT = `Happy Diwali! 🪔✨ I made this card for you. Make yours free: ${SITE_URL}`;
const FILE_NAME = "diwali-card.jpg";

export const canShareFiles = () => {
  if (typeof navigator === "undefined" || !navigator.canShare) return false;
  try {
    const probe = new File([new Blob(["x"], { type: "image/jpeg" })], FILE_NAME, { type: "image/jpeg" });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
};

export function downloadBlob(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = FILE_NAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// Opens the phone's share sheet with the actual image file.
// Returns "shared" | "cancelled" | "unsupported" | "needs-tap".
export async function shareBlob(blob) {
  const file = new File([blob], FILE_NAME, { type: "image/jpeg" });
  if (!navigator.canShare?.({ files: [file] })) return "unsupported";
  try {
    await navigator.share({ files: [file], text: SHARE_TEXT, title: "Happy Diwali!" });
    return "shared";
  } catch (err) {
    if (err?.name === "AbortError") return "cancelled";
    // Safari needs the share call to happen right after a tap; if the image
    // took too long to render we ask for one more tap (the image is now ready).
    if (err?.name === "NotAllowedError") return "needs-tap";
    throw err;
  }
}
