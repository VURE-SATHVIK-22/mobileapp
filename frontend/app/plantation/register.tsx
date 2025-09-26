import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { addPlantation } from '../store/slices/plantationSlice';
import { addToQueue } from '../store/slices/syncSlice';
import { RootState } from '../store/store';
import uuid from 'react-native-uuid';

const SPECIES_OPTIONS = [
  'Mangrove',
  'Seagrass',
  'Salt Marsh',
  'Kelp Forest',
  'Coral Restoration',
  'Other',
];

export default function RegisterPlantationScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    species: '',
    count: '',
    area: '',
    owner: user?.name || '',
    community: '',
    plantingDate: new Date().toISOString().split('T')[0],
  });
  
  // Location state
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  
  // Photos state
  const [photos, setPhotos] = useState<Array<{
    uri: string;
    base64: string;
    timestamp: string;
  }>>([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      setLoadingLocation(true);
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'We need location access to register plantation sites accurately.',
          [{ text: 'OK' }]
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      setLocation(currentLocation);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Location Error', 'Failed to get current location. Please try again.');
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const selectSpecies = (species: string) => {
    setFormData(prev => ({ ...prev, species }));
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const newPhoto = {
          uri: asset.uri,
          base64: asset.base64 || '',
          timestamp: new Date().toISOString(),
        };
        
        setPhotos(prev => [...prev, newPhoto]);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const selectFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Gallery permission is required to select photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled) {
        const newPhotos = result.assets.map(asset => ({
          uri: asset.uri,
          base64: asset.base64 || '',
          timestamp: new Date().toISOString(),
        }));
        
        setPhotos(prev => [...prev, ...newPhotos]);
      }
    } catch (error) {
      console.error('Error selecting photos:', error);
      Alert.alert('Error', 'Failed to select photos. Please try again.');
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const calculateCarbonEstimate = () => {
    const area = parseFloat(formData.area) || 0;
    const count = parseInt(formData.count) || 0;
    
    // Simple carbon estimation based on species and area
    const carbonPerHectare = {
      'Mangrove': 25.5,
      'Seagrass': 18.2,
      'Salt Marsh': 15.8,
      'Kelp Forest': 12.3,
      'Coral Restoration': 8.7,
      'Other': 10.0,
    };
    
    const factor = carbonPerHectare[formData.species as keyof typeof carbonPerHectare] || 10.0;
    return (area / 10000) * factor; // Convert m² to hectares
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a plantation name');
      return false;
    }
    
    if (!formData.species) {
      Alert.alert('Error', 'Please select a species');
      return false;
    }
    
    if (!formData.count || parseInt(formData.count) <= 0) {
      Alert.alert('Error', 'Please enter a valid plant count');
      return false;
    }
    
    if (!formData.area || parseFloat(formData.area) <= 0) {
      Alert.alert('Error', 'Please enter a valid area in square meters');
      return false;
    }
    
    if (!location) {
      Alert.alert('Error', 'Location is required. Please ensure GPS is enabled.');
      return false;
    }
    
    if (photos.length === 0) {
      Alert.alert('Error', 'Please add at least one photo of the plantation');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const plantationId = uuid.v4() as string;
      
      const plantation = {
        id: plantationId,
        name: formData.name.trim(),
        species: formData.species,
        count: parseInt(formData.count),
        area: parseFloat(formData.area),
        latitude: location!.coords.latitude,
        longitude: location!.coords.longitude,
        accuracy: location!.coords.accuracy,
        photos: photos.map((photo, index) => ({
          id: `${plantationId}_photo_${index}`,
          uri: photo.uri,
          base64: photo.base64,
          latitude: location!.coords.latitude,
          longitude: location!.coords.longitude,
          timestamp: photo.timestamp,
        })),
        status: 'active' as const,
        owner: formData.owner.trim(),
        community: formData.community.trim() || undefined,
        plantingDate: formData.plantingDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        carbonEstimate: calculateCarbonEstimate(),
        syncStatus: 'pending' as const,
      };
      
      // Add to local store
      dispatch(addPlantation(plantation));
      
      // Add to sync queue
      dispatch(addToQueue({
        actionType: 'CREATE_PLANTATION',
        payload: plantation,
      }));
      
      Alert.alert(
        'Success',
        'Plantation registered successfully! It will sync when you\'re online.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
      
    } catch (error) {
      console.error('Error registering plantation:', error);
      Alert.alert('Error', 'Failed to register plantation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.locationCard}>
            <View style={styles.locationHeader}>
              <Ionicons name="location" size={24} color="#2AA87B" />
              <Text style={styles.locationTitle}>GPS Coordinates</Text>
              <TouchableOpacity onPress={getCurrentLocation} disabled={loadingLocation}>
                <Ionicons 
                  name="refresh" 
                  size={20} 
                  color={loadingLocation ? '#78909C' : '#2AA87B'} 
                />
              </TouchableOpacity>
            </View>
            
            {loadingLocation ? (
              <View style={styles.locationLoading}>
                <ActivityIndicator color="#2AA87B" />
                <Text style={styles.locationText}>Getting location...</Text>
              </View>
            ) : location ? (
              <View>
                <Text style={styles.locationText}>
                  Lat: {location.coords.latitude.toFixed(6)}
                </Text>
                <Text style={styles.locationText}>
                  Lng: {location.coords.longitude.toFixed(6)}
                </Text>
                <Text style={styles.locationAccuracy}>
                  Accuracy: ±{Math.round(location.coords.accuracy || 0)}m
                </Text>
              </View>
            ) : (
              <Text style={styles.locationError}>Location not available</Text>
            )}
          </View>
        </View>

        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plantation Details</Text>
          
          <Text style={styles.inputLabel}>Plantation Name *</Text>
          <TextInput
            style={styles.textInput}
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="e.g., Mangrove Site Alpha"
            placeholderTextColor="#78909C"
          />

          <Text style={styles.inputLabel}>Species *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.speciesContainer}>
            {SPECIES_OPTIONS.map((species) => (
              <TouchableOpacity
                key={species}
                style={[
                  styles.speciesChip,
                  formData.species === species && styles.speciesChipSelected,
                ]}
                onPress={() => selectSpecies(species)}
              >
                <Text
                  style={[
                    styles.speciesText,
                    formData.species === species && styles.speciesTextSelected,
                  ]}
                >
                  {species}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.inputLabel}>Plant Count *</Text>
          <TextInput
            style={styles.textInput}
            value={formData.count}
            onChangeText={(value) => handleInputChange('count', value)}
            placeholder="Number of plants/seedlings"
            placeholderTextColor="#78909C"
            keyboardType="numeric"
          />

          <Text style={styles.inputLabel}>Area (m²) *</Text>
          <TextInput
            style={styles.textInput}
            value={formData.area}
            onChangeText={(value) => handleInputChange('area', value)}
            placeholder="Plantation area in square meters"
            placeholderTextColor="#78909C"
            keyboardType="numeric"
          />

          <Text style={styles.inputLabel}>Owner/Organization</Text>
          <TextInput
            style={styles.textInput}
            value={formData.owner}
            onChangeText={(value) => handleInputChange('owner', value)}
            placeholder="Who owns or manages this site?"
            placeholderTextColor="#78909C"
          />

          <Text style={styles.inputLabel}>Community (Optional)</Text>
          <TextInput
            style={styles.textInput}
            value={formData.community}
            onChangeText={(value) => handleInputChange('community', value)}
            placeholder="Local community name"
            placeholderTextColor="#78909C"
          />

          <Text style={styles.inputLabel}>Planting Date</Text>
          <TextInput
            style={styles.textInput}
            value={formData.plantingDate}
            onChangeText={(value) => handleInputChange('plantingDate', value)}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#78909C"
          />
        </View>

        {/* Photos Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photos *</Text>
          <Text style={styles.sectionSubtitle}>
            Take clear photos from 1-3m distance for growth measurement
          </Text>
          
          <View style={styles.photoActions}>
            <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
              <Ionicons name="camera" size={20} color="#FFFFFF" />
              <Text style={styles.photoButtonText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.photoButton} onPress={selectFromGallery}>
              <Ionicons name="images" size={20} color="#FFFFFF" />
              <Text style={styles.photoButtonText}>From Gallery</Text>
            </TouchableOpacity>
          </View>

          {photos.length > 0 && (
            <View style={styles.photoGrid}>
              {photos.map((photo, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Image source={{ uri: photo.uri }} style={styles.photoPreview} />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(index)}
                  >
                    <Ionicons name="close" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Carbon Estimate */}
        {formData.species && formData.area && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Carbon Estimate</Text>
            <View style={styles.carbonCard}>
              <Text style={styles.carbonValue}>
                {calculateCarbonEstimate().toFixed(1)} tonnes CO₂
              </Text>
              <Text style={styles.carbonLabel}>
                Estimated annual sequestration for {formData.species.toLowerCase()}
              </Text>
            </View>
          </View>
        )}

        {/* Submit Button */}
        <View style={styles.submitSection}>
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Register Plantation</Text>
            )}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2F35',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#B0BEC5',
    marginBottom: 16,
  },
  locationCard: {
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
    flex: 1,
  },
  locationLoading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  locationAccuracy: {
    fontSize: 12,
    color: '#B0BEC5',
  },
  locationError: {
    fontSize: 14,
    color: '#FF6B35',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 8,
    marginTop: 16,
  },
  textInput: {
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  speciesContainer: {
    marginBottom: 16,
  },
  speciesChip: {
    backgroundColor: '#1B6B6B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  speciesChipSelected: {
    backgroundColor: '#2AA87B',
    borderColor: '#2AA87B',
  },
  speciesText: {
    fontSize: 14,
    color: '#B0BEC5',
    fontWeight: '500',
  },
  speciesTextSelected: {
    color: '#FFFFFF',
  },
  photoActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2AA87B',
    paddingVertical: 12,
    borderRadius: 12,
  },
  photoButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoContainer: {
    position: 'relative',
  },
  photoPreview: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#F44336',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carbonCard: {
    backgroundColor: '#1B6B6B',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  carbonValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2AA87B',
    marginBottom: 8,
  },
  carbonLabel: {
    fontSize: 14,
    color: '#B0BEC5',
    textAlign: 'center',
  },
  submitSection: {
    marginTop: 16,
  },
  submitButton: {
    backgroundColor: '#2AA87B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});