import { supabase } from './supabase';

/**
 * Converts a Blob to ArrayBuffer in React Native compatible way
 * Uses FileReader which should be available in React Native
 * @param blob - The blob to convert
 * @returns ArrayBuffer
 */
async function blobToArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    // FileReader should be available in React Native
    const reader = new FileReader();
    
    reader.onloadend = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert blob to ArrayBuffer'));
      }
    };
    
    reader.onerror = (error) => {
      reject(new Error(`Error reading blob: ${error}`));
    };
    
    // Read blob as ArrayBuffer
    reader.readAsArrayBuffer(blob);
  });
}

/**
 * Uploads an image file to Supabase Storage
 * @param file - The file to upload (as a File or Blob)
 * @param fileName - The name to use for the file in storage
 * @param bucketName - The storage bucket name (default: 'memories')
 * @returns The public URL of the uploaded file
 */
export async function uploadImageToStorage(
  file: File | Blob,
  fileName: string,
  bucketName: string = 'memories'
): Promise<string> {
  try {
    // Convert blob to ArrayBuffer for React Native compatibility
    // Supabase Storage works better with ArrayBuffer in React Native
    const arrayBuffer = await blobToArrayBuffer(file);
    
    console.log(`Uploading file: ${fileName}, size: ${arrayBuffer.byteLength} bytes`);

    // Upload the file to Supabase Storage using ArrayBuffer
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, arrayBuffer, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/jpeg',
      });

    if (error) {
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    console.log(`Upload successful: ${data.path}`);

    // Get the public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(data.path);

    if (!urlData?.publicUrl) {
      throw new Error('Failed to get public URL for uploaded image');
    }

    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}

