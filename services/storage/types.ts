export const MAX_PDF_BYTES = 16 * 1024 * 1024;

export type StorageProviderId = "local" | "supabase";

export type StoredPdf = {
  provider: StorageProviderId;
  key: string;
  url: string;
  name: string;
  contentType: string;
  size: number;
};

export type UploadPdfParams = {
  file: File;
  userId: string;
  origin: string;
};

export type FileStorageProvider = {
  id: StorageProviderId;
  uploadPdf(params: UploadPdfParams): Promise<StoredPdf>;
  getPdfBuffer(key: string): Promise<Buffer>;
};
