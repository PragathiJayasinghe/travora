import { Directory, File, Paths } from 'expo-file-system';
import { JournalEntriesByCountry } from '@/storage/journalStorage';

const JOURNAL_DIR_NAME = 'travora-journal';

function getJournalDirectory(): Directory {
  return new Directory(Paths.document, JOURNAL_DIR_NAME);
}

function getFileExtension(uri: string): string {
  const cleanUri = uri.split('?')[0];
  const lastDot = cleanUri.lastIndexOf('.');
  if (lastDot < 0) {
    return 'jpg';
  }
  const ext = cleanUri.slice(lastDot + 1).toLowerCase();
  if (/^[a-z0-9]{2,5}$/.test(ext)) {
    return ext;
  }
  return 'jpg';
}

export function isManagedJournalPhoto(uri: string): boolean {
  return uri.includes(`/${JOURNAL_DIR_NAME}/`);
}

/**
 * Copies a temporary image-picker or camera URI into Travora's persistent
 * document directory so the photograph remains accessible after app restarts.
 */
export async function persistJournalPhoto(sourceUri: string): Promise<string> {
  if (!sourceUri || isManagedJournalPhoto(sourceUri)) {
    return sourceUri;
  }

  const journalDir = getJournalDirectory();
  if (!journalDir.exists) {
    journalDir.create({ intermediates: true, idempotent: true });
  }

  const extension = getFileExtension(sourceUri);
  const fileName = `memory_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const destination = new File(journalDir, fileName);
  const sourceFile = new File(sourceUri);

  sourceFile.copy(destination);
  return destination.uri;
}

/**
 * Deletes a managed journal photo file only when no remaining journal entry
 * across any country still references that URI.
 */
export async function deletePhotoIfUnreferenced(
  photoUri: string | null | undefined,
  entriesByCountry: JournalEntriesByCountry,
): Promise<void> {
  if (!photoUri || !isManagedJournalPhoto(photoUri)) {
    return;
  }

  const stillReferenced = Object.values(entriesByCountry).some((entries) =>
    entries.some((entry) => entry.photoUri === photoUri),
  );

  if (stillReferenced) {
    return;
  }

  try {
    const file = new File(photoUri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore file-cleanup errors so UI state stays consistent.
  }
}
