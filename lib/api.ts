/** A picture, as the file itself. Anything that isn't one is a failure, whatever its status says. */
export async function fetchPicture(url: string): Promise<Blob> {
  const response = await fetch(url);
  const blob = await response.blob();
  if (!response.ok || !blob.type.startsWith("image/")) throw new Error("That wasn't a picture");
  return blob;
}
