import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { CameraView } from 'expo-camera';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.0.6:3000';  

export default function ScannerScreen() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [producto, setProducto] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await CameraView.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = async ({ data }) => {
    if (scanned) return;
    setScanned(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`${API_URL}/productos/${data}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setProducto(response.data);
      Alert.alert('✅ Producto Encontrado', 
        `${response.data.nombre}\nStock: ${response.data.cantidad}`);
    } catch (error) {
      Alert.alert('No encontrado', 'Este código QR no está registrado');
      setTimeout(() => setScanned(false), 2000);
    }
  };

  const resetScanner = () => {
    setProducto(null);
    setScanned(false);
  };

  if (hasPermission === null) {
    return <Text style={styles.center}>Solicitando permiso de cámara...</Text>;
  }
  if (hasPermission === false) {
    return <Text style={styles.center}>Sin acceso a la cámara</Text>;
  }

  return (
    <View style={styles.container}>
      {!producto ? (
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        >
          <View style={styles.overlay}>
            <Text style={styles.title}>Escanear Código QR</Text>
            <View style={styles.scanFrame} />
            <Text style={styles.instruction}>Coloca el código QR dentro del recuadro</Text>
          </View>
        </CameraView>
      ) : (
        <View style={styles.resultContainer}>
          <Text style={styles.productName}>{producto.nombre}</Text>
          <Text style={styles.detail}>Stock actual: {producto.cantidad} unidades</Text>
          <Text style={styles.detail}>Precio: ${producto.precio}</Text>

          <TouchableOpacity style={styles.btn} onPress={resetScanner}>
            <Text style={styles.btnText}>Escanear Otro Código</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)' 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: 'white', 
    marginBottom: 30 
  },
  scanFrame: {
    width: 260,
    height: 260,
    borderWidth: 5,
    borderColor: '#00ff00',
    borderRadius: 15,
  },
  instruction: { 
    color: 'white', 
    fontSize: 16, 
    marginTop: 30,
    textAlign: 'center' 
  },
  resultContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productName: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    textAlign: 'center', 
    marginBottom: 20 
  },
  detail: { 
    fontSize: 18, 
    marginVertical: 8, 
    textAlign: 'center' 
  },
  btn: {
    backgroundColor: '#1e40af',
    padding: 16,
    borderRadius: 12,
    marginTop: 30,
    width: '80%',
    alignItems: 'center',
  },
  btnText: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    fontSize: 18 
  },
});