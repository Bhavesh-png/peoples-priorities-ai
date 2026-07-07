import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './index';

/**
 * Upload a file to Firebase Storage and return the public download URL.
 */
export async function uploadFile(
  file: File,
  path: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

/**
 * Upload a suggestion image and return download URL.
 */
export async function uploadSuggestionImage(
  file: File,
  suggestionId: string,
  index: number
): Promise<string> {
  const ext = file.name.split('.').pop();
  const path = `suggestions/${suggestionId}/image_${index}.${ext}`;
  return uploadFile(file, path);
}

/**
 * Upload a voice recording blob.
 */
export async function uploadVoiceRecording(
  blob: Blob,
  suggestionId: string
): Promise<string> {
  const path = `suggestions/${suggestionId}/voice.webm`;
  const file = new File([blob], 'voice.webm', { type: 'audio/webm' });
  return uploadFile(file, path);
}

/**
 * Delete a file from Storage.
 */
export async function deleteFile(url: string): Promise<void> {
  const storageRef = ref(storage, url);
  await deleteObject(storageRef);
}
