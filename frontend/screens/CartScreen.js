import React, { useState } from 'react';
import { 
  View, Text, FlatList, StyleSheet, TouchableOpacity, Alert 
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.0.6:3000';

export default function CartScreen({ route, navigation }) {
  const { cart, setCart } = route.params;
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((sum, item) => sum + (item.precio * item.cantidadEnCarrito), 0);

  const cambiarCantidad = (id, nuevaCantidad) => {
    if (nuevaCantidad < 1) return;
    
    setCart(cart.map(item => 
      item.id === id ? { ...item, cantidadEnCarrito: nuevaCantidad } : item
    ));
  };

  const eliminarDelCarrito = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const confirmarVenta = async () => {
    if (cart.length === 0) return;

    Alert.alert("Confirmar Venta", `Total: $${total.toFixed(2)}\n¿Procesar venta?`, [
      { text: "Cancelar", style: "cancel" },
      { 
        text: "Confirmar", 
        onPress: async () => {
          setLoading(true);
          try {
            const token = await AsyncStorage.getItem('token');

            for (const item of cart) {
              await axios.put(`${API_URL}/productos/${item.id}`, {
                cantidad: item.cantidadEnCarrito
              }, {
                headers: { Authorization: `Bearer ${token}` }
              });
            }

            Alert.alert('🎉 Venta Exitosa', `Se vendieron ${cart.length} productos`);
            setCart([]); 
            navigation.goBack();
          } catch (error) {
            Alert.alert('Error', 'No se pudo procesar la venta');
          } finally {
            setLoading(false);
          }
        }
      }
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.cartItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.nombre}</Text>
        <Text style={styles.price}>${item.precio} c/u</Text>
      </View>

      <View style={styles.quantityControl}>
        <TouchableOpacity onPress={() => cambiarCantidad(item.id, item.cantidadEnCarrito - 1)}>
          <Text style={styles.qtyButton}>-</Text>
        </TouchableOpacity>
        <Text style={styles.quantity}>{item.cantidadEnCarrito}</Text>
        <TouchableOpacity onPress={() => cambiarCantidad(item.id, item.cantidadEnCarrito + 1)}>
          <Text style={styles.qtyButton}>+</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => eliminarDelCarrito(item.id)} style={styles.removeBtn}>
        <Text style={styles.removeText}>Eliminar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Carrito de Compras ({cart.length})</Text>

      {cart.length === 0 ? (
        <Text style={styles.empty}>El carrito está vacío</Text>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
          />

          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total a pagar</Text>
            <Text style={styles.totalAmount}>${total.toFixed(2)}</Text>
          </View>

          <TouchableOpacity 
            style={styles.confirmButton} 
            onPress={confirmarVenta}
            disabled={loading}
          >
            <Text style={styles.confirmButtonText}>
              {loading ? "Procesando venta..." : "✅ Confirmar Venta"}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 15 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#1e40af' },
  empty: { textAlign: 'center', marginTop: 100, fontSize: 18, color: '#94a3b8' },
  cartItem: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 17, fontWeight: 'bold' },
  price: { fontSize: 15, color: '#64748b' },
  quantityControl: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 10 },
  qtyButton: { fontSize: 20, fontWeight: 'bold', paddingHorizontal: 12, color: '#1e40af' },
  quantity: { fontSize: 18, fontWeight: 'bold', marginHorizontal: 8 },
  removeBtn: { padding: 8 },
  removeText: { color: '#ef4444', fontWeight: 'bold' },
  totalContainer: { 
    backgroundColor: 'white', 
    padding: 20, 
    borderRadius: 12, 
    alignItems: 'center',
    marginTop: 15,
    borderWidth: 2,
    borderColor: '#1e40af'
  },
  totalLabel: { fontSize: 18, color: '#64748b' },
  totalAmount: { fontSize: 32, fontWeight: 'bold', color: '#1e40af' },
  confirmButton: {
    backgroundColor: '#10b981',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20
  },
  confirmButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' }
});