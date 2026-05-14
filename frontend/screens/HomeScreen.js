import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function HomeScreen({ navigation, route }) {
  const userName = route.params?.userName || 'Usuario';

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>¡Bienvenido!</Text>
      <Text style={styles.userName}>{userName}</Text>
      <Text style={styles.title}>Sistema de Inventario</Text>
      <Text style={styles.subtitle}>Inteligente</Text>

      <TouchableOpacity 
        style={styles.button} 
        onPress={() => navigation.navigate('ProductsList')}
      >
        <Text style={styles.buttonText}>📋 Gestionar Productos</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.button} 
        onPress={() => navigation.navigate('Scanner')}
      >
        <Text style={styles.buttonText}>📷 Escanear Código QR</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, { backgroundColor: '#3b82f6' }]} 
        onPress={() => navigation.navigate('Cart')}
      >
        <Text style={styles.buttonText}>🛒 Ver Carrito</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, { backgroundColor: '#ef4444' }]} 
        onPress={() => 
          Alert.alert('Cerrar Sesión', '¿Estás seguro?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Salir', onPress: () => navigation.replace('Login') }
          ])
        }
      >
        <Text style={styles.buttonText}>🚪 Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  welcome: {
    fontSize: 20,
    color: '#64748b',
    marginBottom: 5,
  },
  userName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e40af',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 22,
    color: '#3b82f6',
    marginBottom: 60,
  },
  button: {
    backgroundColor: '#1e40af',
    width: '90%',
    padding: 18,
    borderRadius: 12,
    marginVertical: 12,
    alignItems: 'center',
    elevation: 3,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});