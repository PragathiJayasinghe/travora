import { Directory, File, Paths } from 'expo-file-system';

const PROFILE_DIR_NAME = 'travora-profile';

function getProfileDirectory(): Directory {
  return new Directory(Paths.document, PROFILE_DIR_NAME);
}

function getFileExtension(uri: string): string {
  const cleanUri = uri.split('?')[0];
  const lastDot = cleanUri.lastIndexOf('.');
  if (lastDot < 0) {
    return 'jpg';
  }
  const ext = cleanUri.slice(lastDot + 1).toLowerCase();
  return /^[a-z0-9]{2,5}$/.test(ext) ? ext : 'jpg';
}

export function isManagedProfileAvatar(uri: string): boolean {
  return uri.includes(`/${PROFILE_DIR_NAME}/`);
}

/**
 * Copies a picked or captured profile photo into a persistent document
 * directory so it survives app restarts.
 */
export async function persistProfileAvatar(sourceUri: string): Promise<string> {
  if (!sourceUri || isManagedProfileAvatar(sourceUri)) {
    return sourceUri;
  }

  const profileDir = getProfileDirectory();
  if (!profileDir.exists) {
    profileDir.create({ intermediates: true, idempotent: true });
  }

  const extension = getFileExtension(sourceUri);
  const fileName = `avatar_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const destination = new File(profileDir, fileName);
  const sourceFile = new File(sourceUri);

  sourceFile.copy(destination);
  return destination.uri;
}

export async function deleteManagedProfileAvatar(
  uri: string | null | undefined,
): Promise<void> {
  if (!uri || !isManagedProfileAvatar(uri)) {
    return;
  }
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore cleanup errors.
  }
}
