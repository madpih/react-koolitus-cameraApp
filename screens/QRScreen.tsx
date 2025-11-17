import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { WebView } from 'react-native-webview';

/**
 * QR koodi skänneri ekraan
 * Võimaldab skännida QR koode ja avab URL-id automaatselt WebView-s
 */
export default function QRScreen() {
  // Kaamera loa haldamine
  const [permission, requestPermission] = useCameraPermissions();

  // Kas QR kood on juba skännitud (takistab korduvat skännimist)
  const [scanned, setScanned] = useState(false);

  // Skännitud QR koodi andmed (tüüp ja sisu)
  const [scannedData, setScannedData] = useState(null);

  // WebView modaali nähtavus
  const [webViewVisible, setWebViewVisible] = useState(false);

  // URL mida WebView-s kuvatakse
  const [webViewUrl, setWebViewUrl] = useState('');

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
   * Käsitle skännitud QR koodi
   * Kui QR kood sisaldab URL-i, ava see WebView-s
   * Muul juhul näita Alert dialoogis
   */
  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    setScannedData({ type, data });

    // Kontrolli kas skännitud sisu on URL (algab http:// või https://)
    const isURL = data.startsWith('http://') || data.startsWith('https://');

    if (isURL) {
      // URL-i korral ava WebView otse, ilma vahepealse hoiatuseta
      setWebViewUrl(data);
      setWebViewVisible(true);
    } else {
      // Muu sisu korral näita Alert dialoogis
      Alert.alert(
        'QR kood skännitud!',
        `Sisu: ${data}`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Lähtesta skänner, et lubada uusi skännimisi
              setScanned(false);
              setScannedData(null);
            },
          },
        ]
      );
    }
  };

  /**
   * Lähtesta skänner, et lubada uusi skännimisi
   */
  const resetScanner = () => {
    setScanned(false);
    setScannedData(null);
  };

  /**
   * Sulge WebView modaal ja lähtesta skänner
   */
  const closeWebView = () => {
    setWebViewVisible(false);
    setWebViewUrl('');
    setScanned(false);
    setScannedData(null);
  };

  return (
    <View style={styles.container}>
      {/* Kaamera vaade QR koodi skännimiseks */}
      <CameraView
        style={styles.camera}
        facing="back" // Kasuta tagakaamerat
        // Lülita skännimine välja, kui juba skännitud või WebView on avatud
        onBarcodeScanned={scanned || webViewVisible ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'], // Skänni ainult QR koode
        }}
      />

      {/* Overlay visuaalne kiht - loob skännimisala raami */}
      <View style={styles.overlay}>
        {/* Ülemine tumedam ala */}
        <View style={styles.topOverlay} />

        {/* Keskmine rida, kus on skännimisala */}
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          {/* Skännimisala - läbipaistev ruut nurga märkidega */}
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <View style={styles.sideOverlay} />
        </View>

        {/* Alumine tumedam ala koos juhiste ja infoga */}
        <View style={styles.bottomOverlay}>
          <Text style={styles.instructionText}>
            Suuna kaamera QR koodi peale
          </Text>
          {/* Näita skännitud andmeid, kui need on olemas */}
          {scannedData && (
            <View style={styles.scannedInfo}>
              <Text style={styles.scannedText}>
                Viimati skännitud: {scannedData.data.substring(0, 50)}
                {scannedData.data.length > 50 ? '...' : ''}
              </Text>
              <TouchableOpacity style={styles.resetButton} onPress={resetScanner}>
                <Text style={styles.resetButtonText}>Skänni uuesti</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* WebView Modal - näitab skännitud URL-i täisekraani režiimis */}
      <Modal
        visible={webViewVisible}
        animationType="slide"
        onRequestClose={closeWebView}
      >
        <View style={styles.webViewContainer}>
          {/* WebView päis sulgemise nupuga */}
          <View style={styles.webViewHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={closeWebView}
            >
              <Text style={styles.closeButtonText}>✕ Sulge</Text>
            </TouchableOpacity>
            {/* Näita avatud URL-i */}
            <Text style={styles.webViewTitle} numberOfLines={1}>
              {webViewUrl}
            </Text>
          </View>
          {/* WebView komponent URL-i kuvamiseks */}
          <WebView
            source={{ uri: webViewUrl }}
            style={styles.webView}
            startInLoadingState={true} // Näita laadimise indikaatorit
            onError={() => {
              Alert.alert('Viga', 'Lehte ei saanud laadida');
              closeWebView();
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    color: '#fff',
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
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  middleRow: {
    flexDirection: 'row',
    height: 250,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scanArea: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#2196F3',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    paddingTop: 20,
  },
  instructionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  scannedInfo: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    marginHorizontal: 20,
  },
  scannedText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 10,
  },
  resetButton: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 5,
  },
  resetButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  webViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingTop: 50,
    paddingBottom: 10,
    paddingHorizontal: 10,
  },
  closeButton: {
    padding: 10,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  webViewTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 12,
    marginLeft: 10,
  },
  webView: {
    flex: 1,
  },
});