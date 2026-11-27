import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";

import {
  randomUUID,
  randomBytes,
  createCipheriv,
  createDecipheriv,
} from "node:crypto";

import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import { fail } from "./appointment.js";

const storageDirectory = fileURLToPath(
  new URL("../../private/identity/", import.meta.url),
);

// Retrieve encryption key
function getEncryptionKey() {
  const value = process.env.IDENTITY_ENCRYPTION_KEY;

  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
    throw new Error(
      "IDENTITY_ENCRYPTION_KEY must contain 64 hexadecimal characters.",
    );
  }

  return Buffer.from(value, "hex");
}

function getDocumentPath(storageKey) {
  if (!/^[a-f0-9-]{36}\.bin$/i.test(storageKey)) {
    throw new Error("Invalid identity storage key.");
  }

  return path.join(storageDirectory, storageKey);
}

async function processImage(buffer) {
  try {
    const image = sharp(buffer, {
      limitInputPixels: 16000000,
    });

    const metadata = await image.metadata();

    if (!["jpeg", "png"].includes(metadata.format)) {
      fail(400, "Only JPEG and PNG images are supported.");
    }

    if ((metadata.pages || 1) > 1) {
      fail(400, "Animated images are not supported.");
    }

    return await image
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 90 })
      .toBuffer();
  } catch (error) {
    if (error.statusCode) throw error;

    fail(400, "The uploaded image is invalid or unsupported.");
  }
}

export async function storeIdentityDocument(buffer) {
  const image = await processImage(buffer);

  const key = getEncryptionKey();
  const iv = randomBytes(12);

  const cipher = createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([cipher.update(image), cipher.final()]);

  const authTag = cipher.getAuthTag();

  const storageKey = `${randomUUID()}.bin`;

  const payload = Buffer.concat([iv, authTag, encrypted]);

  await mkdir(storageDirectory, {
    recursive: true,
    mode: 0o700,
  });

  await writeFile(getDocumentPath(storageKey), payload, {
    flag: "wx",
    mode: 0o600,
  });

  return storageKey;
}

export async function readIdentityDocument(storageKey) {
  const payload = await readFile(getDocumentPath(storageKey));

  if (payload.length <= 28) {
    throw new Error("Invalid encrypted document.");
  }

  const iv = payload.subarray(0, 12);
  const authTag = payload.subarray(12, 28);
  const encrypted = payload.subarray(28);

  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);

  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}

// Delete stored identity document
export async function deleteIdentityDocument(storageKey) {
  try {
    await unlink(getDocumentPath(storageKey));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error(
        "Identity document deletion failed:",
        error.code || error.name,
      );
    }
  }
}
