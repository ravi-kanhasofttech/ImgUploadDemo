import { Text } from '@/components/Themed';
import { getMemoryById } from '@/lib/database';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

export default function ConfirmationScreen() {
  const router = useRouter();
  const { imageUrl, memoryId, title, description } = useLocalSearchParams<{
    imageUrl?: string;
    memoryId?: string;
    title?: string;
    description?: string;
  }>();

  const [displayImageUrl, setDisplayImageUrl] = useState<string | null>(imageUrl || null);
  const [memoryTitle, setMemoryTitle] = useState<string | null>(title || null);
  const [memoryDescription, setMemoryDescription] = useState<string | null>(description || null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fetch memory from database if memoryId is provided but imageUrl is not
  useEffect(() => {
    const fetchMemory = async () => {
      if (memoryId && !displayImageUrl) {
        setIsLoading(true);
        try {
          const memory = await getMemoryById(memoryId);
          if (memory) {
            setDisplayImageUrl(memory.image_url);
            setMemoryTitle(memory.title);
            setMemoryDescription(memory.description);
          }
        } catch (error) {
          console.error('Error fetching memory:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchMemory();
  }, [memoryId, displayImageUrl]);

  const handleGoBack = () => {
    router.replace('/');
  };

  const handleCopyUrl = async () => {
    if (displayImageUrl) {
      try {
        await Clipboard.setStringAsync(displayImageUrl);
        setCopied(true);
        Alert.alert('Copied!', 'Image URL has been copied to clipboard');
        // Reset copied state after 2 seconds
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error('Error copying to clipboard:', error);
        Alert.alert('Error', 'Failed to copy URL to clipboard');
      }
    }
  };

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <Text style={styles.successIcon}>✓</Text>
        <Text style={styles.title}>Memory Created Successfully!</Text>
        <Text style={styles.message}>
          Your memory has been saved and uploaded to the cloud.
        </Text>

        {/* Display memory details if available */}
        {memoryTitle && (
          <View style={styles.memoryDetails}>
            <Text style={styles.memoryTitle}>{memoryTitle}</Text>
            {memoryDescription && (
              <Text style={styles.memoryDescription}>{memoryDescription}</Text>
            )}
          </View>
        )}

        {/* Display uploaded image */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Loading image...</Text>
          </View>
        ) : displayImageUrl ? (
          <View style={styles.imageSection}>
            <View style={styles.imageContainer}>
              <Image source={{ uri: displayImageUrl }} style={styles.image} />
            </View>
            
            {/* Image URL Display Section */}
            <View style={styles.urlSection}>
              <Text style={styles.urlLabel}>Image URL:</Text>
              <View style={styles.urlContainer}>
                <Text style={styles.imageUrlText} numberOfLines={2} ellipsizeMode="middle">
                  {displayImageUrl}
                </Text>
                <TouchableOpacity 
                  style={[styles.copyButton, copied && styles.copyButtonCopied]} 
                  onPress={handleCopyUrl}
                >
                  <Text style={styles.copyButtonText}>
                    {copied ? '✓ Copied' : 'Copy URL'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : null}

        <TouchableOpacity style={styles.button} onPress={handleGoBack}>
          <Text style={styles.buttonText}>Create Another Memory</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  successIcon: {
    fontSize: 80,
    color: '#4CAF50',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  imageSection: {
    width: '100%',
    marginBottom: 30,
  },
  imageContainer: {
    width: '100%',
    marginBottom: 15,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 250,
    backgroundColor: '#f0f0f0',
    resizeMode: 'cover',
  },
  urlSection: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  urlLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  urlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  imageUrlText: {
    flex: 1,
    fontSize: 12,
    color: '#007AFF',
    fontFamily: 'monospace',
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  copyButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 90,
    alignItems: 'center',
  },
  copyButtonCopied: {
    backgroundColor: '#4CAF50',
  },
  copyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  memoryDetails: {
    width: '100%',
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  memoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  memoryDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  loadingContainer: {
    width: '100%',
    padding: 40,
    alignItems: 'center',
    marginBottom: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

