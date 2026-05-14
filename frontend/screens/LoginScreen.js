import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.0.6:3000';   

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Usuario y contraseña son obligatorios');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/login`, {
        username,
        password
      });

      await AsyncStorage.setItem('token', response.data.token);
      
      Alert.alert('¡Éxito!', `Bienvenido, ${response.data.user.nombre}`);
      
      // Pasamos el nombre del usuario al Home
      navigation.replace('Home', { 
        userName: response.data.user.nombre 
      });
      
    } catch (error) {
      console.error("Error completo:", error);
      
      if (error.response?.status === 401) {
        Alert.alert('Credenciales Incorrectas', 'Usuario o contraseña inválidos');
      } 
      else if (error.code === 'ERR_NETWORK' || error.message.includes('Network')) {
        Alert.alert('Error de Conexión', 'No se puede conectar al servidor.\n¿Está el backend corriendo?');
      } 
      else {
        Alert.alert('Error', error.response?.data?.message || 'Ocurrió un error inesperado');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inventario Inteligente</Text>
      <Text style={styles.subtitle}>Iniciar Sesión</Text>

      <TextInput
        style={styles.input}
        placeholder="Usuario (admin)"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña (123456)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        )}
      </TouchableOpacity>

      <Text style={{ textAlign: 'center', marginTop: 20, color: '#666' }}>
        API: {API_URL}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f8fafc' },
  title: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 8, color: '#1e40af' },
  subtitle: { fontSize: 18, textAlign: 'center', marginBottom: 40, color: '#64748b' },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#1e40af',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});