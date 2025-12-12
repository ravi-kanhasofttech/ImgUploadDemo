import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Compresses an image to reduce file size
 * @param uri - The URI of the image to compress
 * @param quality - Compression quality (0-1, default: 0.8)
 * @returns The compressed image URI
 */
export async function compressImage(
  uri: string,
  quality: number = 0.8
): Promise<string> {
  try {
    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1200 } }], // Resize to max width of 1200px
      { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
    );

    return manipResult.uri;
  } catch (error) {
    console.error('Error compressing image:', error);
    // Return original URI if compression fails
    return uri;
  }
}

/**
 * Converts a local file URI to a Blob for upload
 * This function properly reads the file content in React Native
 * @param uri - The local file URI (file:// or content://)
 * @returns A Blob object with the actual file content
 */
export async function uriToBlob(uri: string): Promise<Blob> {
  try {
    // Check if it's a local file URI
    if (uri.startsWith('file://') || uri.startsWith('content://')) {
      // Read the file as base64 using expo-file-system legacy API
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Determine MIME type from URI
      const mimeType = uri.toLowerCase().endsWith('.png') 
        ? 'image/png' 
        : uri.toLowerCase().endsWith('.jpg') || uri.toLowerCase().endsWith('.jpeg')
        ? 'image/jpeg'
        : 'image/jpeg'; // default

      // Convert base64 to data URI and then to blob using fetch
      // This works in React Native because fetch can handle data URIs
      const dataUri = `data:${mimeType};base64,${base64}`;
      const response = await fetch(dataUri);
      const blob = await response.blob();
      
      return blob;
    } else {
      // For remote URIs, use fetch
      const response = await fetch(uri);
      const blob = await response.blob();
      return blob;
    }
  } catch (error) {
    console.error('Error converting URI to blob:', error);
    throw new Error(`Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

