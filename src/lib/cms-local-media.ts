import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

const mediaDirectory = join(process.cwd(), ".local-cms", "media");
const contentTypes = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
} as const;

function isMediaKey(key: string): key is `${string}.${keyof typeof contentTypes}` {
  return /^[\da-f-]{36}\.(jpg|png|webp|avif)$/i.test(key);
}

export async function saveLocalMedia(key: string, bytes: Uint8Array) {
  if (!isMediaKey(key)) throw new Error("Invalid image key.");
  await mkdir(mediaDirectory, { recursive: true });
  const destination = join(mediaDirectory, key);
  const temporary = `${destination}.${crypto.randomUUID()}.tmp`;
  await writeFile(temporary, bytes);
  await rename(temporary, destination);
}

export async function getLocalMedia(key: string) {
  if (!isMediaKey(key)) throw new Error("Invalid image key.");
  try {
    const bytes = await readFile(join(mediaDirectory, key));
    const extension = key.slice(key.lastIndexOf(".") + 1).toLowerCase();
    const contentType =
      extension === "jpg"
        ? contentTypes.jpg
        : extension === "png"
          ? contentTypes.png
          : extension === "webp"
            ? contentTypes.webp
            : contentTypes.avif;
    return {
      body: new Blob([new Uint8Array(bytes)]).stream(),
      httpMetadata: { contentType },
    };
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

export async function deleteLocalMedia(key: string) {
  if (!isMediaKey(key)) throw new Error("Invalid image key.");
  try {
    await unlink(join(mediaDirectory, key));
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return;
    }
    throw error;
  }
}
