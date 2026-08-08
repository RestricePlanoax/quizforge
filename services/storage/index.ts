import { localStorageProvider } from "@/services/storage/local";
import { supabaseStorageProvider } from "@/services/storage/supabase";
import type { FileStorageProvider, StorageProviderId } from "@/services/storage/types";

export type { StorageProviderId } from "@/services/storage/types";

export function getStorageProviderId(): StorageProviderId {
  const provider = process.env.FILE_STORAGE_PROVIDER;

  if (provider === "supabase" || provider === "local") {
    return provider;
  }

  if (process.env.NEXT_PUBLIC_ENABLE_LOCAL_UPLOADS === "true") {
    return "local";
  }

  return "supabase";
}

export function getStorageProvider(
  provider: StorageProviderId = getStorageProviderId()
): FileStorageProvider {
  if (provider === "local") return localStorageProvider;
  return supabaseStorageProvider;
}
