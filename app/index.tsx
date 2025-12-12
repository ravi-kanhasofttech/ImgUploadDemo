import { Text } from '@/components/Themed';
import { createMemory } from '@/lib/database';
import { compressImage, uriToBlob } from '@/lib/imageUtils';
import { uploadImageToStorage } from '@/lib/storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function CreateMemoryScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  /**
   * Requests permission and opens the image picker
   */
  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Sorry, we need camera roll permissions to select an image!'
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  /**
   * Handles the upload process:
   * 1. Compresses the image (optional)
   * 2. Uploads to Supabase Storage
   * 3. Inserts record into database
   * 4. Navigates to confirmation screen
   */
  const handleUpload = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a title');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Validation Error', 'Please enter a description');
      return;
    }

    if (!imageUri) {
      Alert.alert('Validation Error', 'Please select an image');
      return;
    }

    setIsUploading(true);

    try {
      // Step 1: Compress image (optional but recommended)
      const compressedUri = await compressImage(imageUri, 0.8);
      
      // Step 2: Convert URI to Blob
      const blob = await uriToBlob(compressedUri);

      // Validate blob has content
      if (!blob || blob.size === 0) {
        throw new Error('Failed to read image file. The file appears to be empty.');
      }

      console.log(`Image blob size: ${blob.size} bytes`);

      // Step 3: Generate unique filename
      const fileName = `memory_${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;

      // Step 4: Upload to Supabase Storage
      const imageUrl = await uploadImageToStorage(blob, fileName);

      // Step 5: Insert record into database
      const memory = await createMemory({
        title: title.trim(),
        description: description.trim(),
        image_url: imageUrl,
      });

      // Step 6: Navigate to confirmation screen with memory data
      // Use image_url from database response to ensure consistency
      router.push({
        pathname: '/confirmation',
        params: {
          memoryId: memory.id || '',
          imageUrl: memory.image_url || imageUrl, // Use DB value, fallback to uploaded URL
          title: memory.title || title.trim(),
          description: memory.description || description.trim(),
        },
      });
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert(
        'Upload Failed',
        error instanceof Error ? error.message : 'Failed to upload memory. Please try again.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
     
      {/* Image Picker Section */}
      <View style={styles.imageSection}>
        {imageUri ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.image} />
            <TouchableOpacity
              style={styles.changeImageButton}
              onPress={pickImage}
              disabled={isUploading}
            >
              <Text style={styles.changeImageText}>Change Image</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.selectImageButton}
            onPress={pickImage}
            disabled={isUploading}
          >
            <Text style={styles.selectImageText}>Select Image</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Form Section */}
      <View style={styles.formSection}>
        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter memory title"
          value={title}
          onChangeText={setTitle}
          editable={!isUploading}
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Description *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter memory description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          editable={!isUploading}
          placeholderTextColor="#999"
        />
      </View>

      {/* Upload Button */}
      <TouchableOpacity
        style={[
          styles.uploadButton, 
          (isUploading || !imageUri) && styles.uploadButtonDisabled
        ]}
        onPress={handleUpload}
        disabled={isUploading || !imageUri}
      >
        {isUploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.uploadButtonText}>Upload Memory</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  imageSection: {
    marginBottom: 30,
  },
  imageContainer: {
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    marginBottom: 15,
    backgroundColor: '#f0f0f0',
  },
  selectImageButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectImageText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  changeImageButton: {
    backgroundColor: '#666',
    padding: 10,
    borderRadius: 8,
    paddingHorizontal: 20,
  },
  changeImageText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  formSection: {
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#fff',
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  uploadButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    // marginTop: 10,
  },
  uploadButtonDisabled: {
    backgroundColor: '#999',
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
