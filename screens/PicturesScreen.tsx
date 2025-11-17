import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  Alert,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system/legacy';

// Arvuta pildi suurus ekraani laiuse põhjal (3 pilti reas)
const { width } = Dimensions.get('window');
const imageSize = (width - 40) / 3; // 40 = padding + margin

/**
 * Piltide galerii ekraan
 * Näitab kõiki kaameraga tehtud pilte ja võimaldab neid suurendada
 */
export default function PicturesScreen() {
  // Piltide nimekiri
  const [photos, setPhotos] = useState([]);

  // Praegu valitud pilt (suurendatud vaates)
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Modaali nähtavus (täisekraani pildi vaade)
  const [modalVisible, setModalVisible] = useState(false);

  // Automaatne piltide värskendamine, kui ekraan tuleb fookusesse
  // See tagab, et uued pildid ilmuvad kohe peale nende tegemist
  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [])
  );

  /**
   * Laadi pildid failisüsteemist
   * Loeb kõik .jpg ja .png failid photos kaustast
   */
  const loadPhotos = async () => {
    try {
      const dir = FileSystem.documentDirectory + 'photos/';

      // Kontrolli, kas kaust eksisteerib
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        // Loo kaust, kui seda pole (tavaliselt loodud juba CameraScreen-is)
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
        setPhotos([]);
        return;
      }

      // Loe kõik failid kaustast
      const files = await FileSystem.readDirectoryAsync(dir);

      // Filtreeri ainult pildifailid ja loo objektid
      const photoFiles = files
        .filter(file => file.endsWith('.jpg') || file.endsWith('.png'))
        .map(file => ({
          uri: dir + file, // Täielik tee pildile
          id: file, // Failinimi kasutatakse unikaalse ID-na
        }))
        .reverse(); // Uusimad pildid enne

      setPhotos(photoFiles);
    } catch (error) {
      console.error('Viga piltide laadimisel:', error);
      Alert.alert('Viga', 'Piltide laadimine ebaõnnestus');
    }
  };

  /**
   * Ava pilt täisekraani vaates
   */
  const openPhoto = (photo) => {
    setSelectedPhoto(photo);
    setModalVisible(true);
  };

  /**
   * Sulge täisekraani pildi vaade
   */
  const closeModal = () => {
    setModalVisible(false);
    setSelectedPhoto(null);
  };

  /**
   * FlatList-i jaoks pildi renderdamise funktsioon
   * Näitab väikest eelvaadet, mille peale vajutades avaneb suurem vaade
   */
  const renderPhoto = ({ item }) => (
    <TouchableOpacity onPress={() => openPhoto(item)}>
      <Image source={{ uri: item.uri }} style={styles.photo} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Näita tühja oleku ekraani, kui pilte pole */}
      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Pilte ei leitud</Text>
          <Text style={styles.emptySubText}>Tee kaamera abil uusi pilte!</Text>
        </View>
      ) : (
        /* Näita piltide galeriid 3 tulbas */
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={(item) => item.id}
          numColumns={3} // 3 pilti reas
          contentContainerStyle={styles.photoList}
        />
      )}

      {/* Täisekraani pildi vaate modaal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        {/* Klõps modaali taustal sulgeb selle */}
        <TouchableOpacity
          style={styles.modalContainer}
          activeOpacity={1}
          onPress={closeModal}
        >
          <View style={styles.modalContent}>
            {selectedPhoto && (
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.fullImage}
                resizeMode="contain" // Säilita pildi proportsioonid
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    margin: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  photoList: {
    padding: 10,
  },
  photo: {
    width: imageSize,
    height: imageSize,
    margin: 5,
    borderRadius: 5,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#999',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
});