import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';

/**
 * Kaamera ekraan - võimaldab kasutajal teha pilte
 * Pildid salvestatakse seadme failisüsteemi ja on nähtavad Pildid sakis
 */
export default function CameraScreen() {
  // Kaamera suund: 'back' (tagakaamera) või 'front' (eeskaamera)
  const [facing, setFacing] = useState<CameraType>('back');

  // Kaamera loa haldamine
  const [permission, requestPermission] = useCameraPermissions();

  // Viide kaamera komponendile - vajalik piltide tegemiseks
  const cameraRef = useRef(null);

  // Loo piltide kaust rakenduse käivitamisel, kui seda pole
  useEffect(() => {
    const createDirectory = async () => {
      const dir = FileSystem.documentDirectory + 'photos/';
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        // Loo kaust koos vajalike vanemkaustadega
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }
    };
    createDirectory();
  }, []);

  // Näita laadimise teksti, kui load pole veel laaditud
  if (!permission) {
    return <View style={styles.container}><Text>Laen...</Text></View>;
  }

  // Kui kaamera luba pole antud, näita loa küsimise ekraani
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Vajame kaamera kasutamise luba</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Anna luba</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /**
   * Vaheta kaamera suunda ees- ja tagakaamera vahel
   */
  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back') as CameraType);
  };

  /**
   * Tee pilt ja salvesta see failisüsteemi
   * Kasutab ajatempli põhjal unikaalset failinime
   */
  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        // Tee pilt kõrgeima kvaliteediga (quality: 1)
        const photo = await cameraRef.current.takePictureAsync({
          quality: 1,
        });

        // Loo unikaalne failinimi kasutades ajatemplit
        const fileName = `photo_${Date.now()}.jpg`;
        const newPath = FileSystem.documentDirectory + 'photos/' + fileName;

        // Liiguta ajutisest asukohast püsivasse kausta
        await FileSystem.moveAsync({
          from: photo.uri,
          to: newPath,
        });

        // Näita kasutajale eduteadet
        Alert.alert('Õnnestus!', 'Pilt on salvestatud!');
      } catch (error) {
        console.error('Viga pildi tegemisel:', error);
        Alert.alert('Viga', 'Pildi salvestamine ebaõnnestus');
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Kaamera vaade - näitab reaalajas kaamera vaadet */}
      <CameraView style={styles.camera} facing={facing} ref={cameraRef} />

      {/* Nuppude konteiner - asub ekraani alaosas */}
      <View style={styles.buttonContainer}>
        {/* Kaamera vahetamise nupp */}
        <TouchableOpacity style={styles.flipButton} onPress={toggleCameraFacing}>
          <Text style={styles.buttonText}>Vaheta kaamerat</Text>
        </TouchableOpacity>

        {/* Pildi tegemise nupp - suur ümmargune nupp */}
        <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
          <View style={styles.captureButtonInner} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    color: '#fff',
    fontSize: 16,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'column',
    alignItems: 'center',
    paddingBottom: 40,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    margin: 20,
  },
  flipButton: {
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  captureButton: {
    alignSelf: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2196F3',
  },
});