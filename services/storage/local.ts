import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { AppError } from "@/lib/errors";
import { fileToValidatedPdfBuffer } from "@/services/storage/pdf-validation";
import type {
  FileStorageProvider,
  StoredPdf,
  UploadPdfParams
} from "@/services/storage/types";

function localUploadDirectory() {
  return resolve(process.cwd(), ".local-uploads");
}

function localUploadPath(key: string) {
  if (!/^local-[0-9a-f-]+\.pdf$/i.test(key)) {
    throw new AppError("Invalid local upload key.", 400);
  }

  const uploadDirectory = localUploadDirectory();
  const filePath = resolve(join(uploadDirectory, key));

  if (!filePath.startsWith(uploadDirectory)) {
    throw new AppError("Invalid local upload key.", 400);
  }

  return filePath;
}

export const localStorageProvider: FileStorageProvider = {
  id: "local",

  async uploadPdf({ file, origin }: UploadPdfParams): Promise<StoredPdf> {
    const buffer = await fileToValidatedPdfBuffer(file);
    const key = `local-${randomUUID()}.pdf`;
    const uploadDirectory = localUploadDirectory();

    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(localUploadPath(key), buffer);

    return {
      provider: "local",
      key,
      url: new URL(`/api/local-upload/${key}`, origin).toString(),
      name: file.name,
      contentType: "application/pdf",
      size: file.size
    };
  },

  async getPdfBuffer(key: string) {
    const buffer = await readFile(localUploadPath(key));

    if (buffer.subarray(0, 5).toString("utf8") !== "%PDF-") {
      throw new AppError("The uploaded file must be a valid PDF.", 400);
    }

    return buffer;
  }
};
