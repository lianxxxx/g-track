const saveFailed = "That didn't save. Try again in a moment.";
const signedOut = "You got signed out. Sign in and try again.";

/** Fetches a file and hands it to the browser as a download. Returns what to tell the user if it failed, or null. */
export async function saveFile(href: string, filename: string) {
  try {
    const response = await fetch(href);
    if (!response.ok) return response.status === 401 ? signedOut : saveFailed;

    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    // Later, since some browsers only start reading it after the click.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return null;
  } catch {
    return saveFailed;
  }
}
