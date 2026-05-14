import React, { useState, useEffect } from 'react';
import { 
  View, Text, FlatList, StyleSheet, ActivityIndicator, 
  RefreshControl, Alert, TouchableOpacity, Modal, TextInput 
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.0.6:3000';

export default function ProductsListScreen() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    cantidad: '',
    precio: '',
    codigo_qr: ''
  });

  const cargarProductos = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`${API_URL}/productos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProductos(response.data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los productos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        nombre: product.nombre,
        descripcion: product.descripcion || '',
        cantidad: product.cantidad.toString(),
        precio: product.precio.toString(),
        codigo_qr: product.codigo_qr || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({ nombre: '', descripcion: '', cantidad: '', precio: '', codigo_qr: '' });
    }
    setModalVisible(true);
  };

  const guardarProducto = async () => {
    if (!formData.nombre || !formData.cantidad || !formData.precio) {
      Alert.alert('Error', 'Nombre, cantidad y precio son obligatorios');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const data = {
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        cantidad: parseInt(formData.cantidad),
        precio: parseFloat(formData.precio),
        codigo_qr: formData.codigo_qr
      };

      if (editingProduct) {
        await axios.put(`${API_URL}/productos/${editingProduct.id}`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
        Alert.alert('✅ Actualizado', 'Producto modificado correctamente');
      } else {
        await axios.post(`${API_URL}/productos`, data, {
          headers: { Authorization: `Bearer ${token}` }
        });
        Alert.alert('✅ Agregado', 'Nuevo producto creado');
      }

      setModalVisible(false);
      cargarProductos();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el producto');
    }
  };

  const eliminarProducto = (id, nombre) => {
    Alert.alert('Eliminar', `¿Eliminar "${nombre}" permanentemente?`, [
      { text: 'Cancelar', style: 'cancel' },
      { 
        text: 'Eliminar', 
        style: 'destructive', 
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('token');
            await axios.delete(`${API_URL}/productos/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            Alert.alert('Eliminado', 'Producto eliminado');
            cargarProductos();
          } catch (error) {
            Alert.alert('Error', 'No se pudo eliminar');
          }
        }
      }
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.nombre}>{item.nombre}</Text>
      <Text style={styles.descripcion}>{item.descripcion}</Text>
      
      <View style={styles.infoContainer}>
        <Text style={styles.stock}>Stock: <Text style={{fontWeight: 'bold'}}>{item.cantidad}</Text></Text>
        <Text style={styles.precio}>${item.precio}</Text>
      </View>
      <Text style={styles.qr}>QR: {item.codigo_qr}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.btnEdit} onPress={() => openModal(item)}>
          <Text style={styles.btnText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnDelete} onPress={() => eliminarProducto(item.id, item.nombre)}>
          <Text style={styles.btnText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gestión de Productos</Text>

      <TouchableOpacity style={styles.addButton} onPress={() => openModal()}>
        <Text style={styles.addButtonText}>+ Agregar Nuevo Producto</Text>
      </TouchableOpacity>

      <FlatList
        data={productos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={cargarProductos} />}
      />

      {/* Modal Agregar / Editar */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
            </Text>

            <TextInput style={styles.input} placeholder="Nombre del producto" value={formData.nombre} onChangeText={(t) => setFormData({...formData, nombre: t})} />
            <TextInput style={styles.input} placeholder="Descripción" value={formData.descripcion} onChangeText={(t) => setFormData({...formData, descripcion: t})} />
            <TextInput style={styles.input} placeholder="Cantidad en stock" keyboardType="numeric" value={formData.cantidad} onChangeText={(t) => setFormData({...formData, cantidad: t})} />
            <TextInput style={styles.input} placeholder="Precio" keyboardType="numeric" value={formData.precio} onChangeText={(t) => setFormData({...formData, precio: t})} />
            <TextInput style={styles.input} placeholder="Código QR" value={formData.codigo_qr} onChangeText={(t) => setFormData({...formData, codigo_qr: t})} />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={guardarProducto}>
                <Text style={styles.btnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 15 },
  title: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 15, color: '#1e40af' },
  addButton: { backgroundColor: '#10b981', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 15 },
  addButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  card: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  nombre: { fontSize: 18, fontWeight: 'bold' },
  descripcion: { fontSize: 14, color: '#64748b', marginVertical: 5 },
  infoContainer: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8 },
  stock: { fontSize: 16, fontWeight: 'bold', color: '#10b981' },
  precio: { fontSize: 16, fontWeight: 'bold', color: '#1e40af' },
  qr: { fontSize: 13, color: '#64748b', fontStyle: 'italic', marginTop: 5 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  btnEdit: { backgroundColor: '#3b82f6', padding: 10, borderRadius: 8, flex: 1, marginRight: 6, alignItems: 'center' },
  btnDelete: { backgroundColor: '#ef4444', padding: 10, borderRadius: 8, flex: 1, marginLeft: 6, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold' },

  modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalContent: { backgroundColor: 'white', margin: 20, padding: 20, borderRadius: 15 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 16 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  cancelBtn: { backgroundColor: '#6b7280', padding: 12, borderRadius: 8, flex: 1, marginRight: 8, alignItems: 'center' },
  saveBtn: { backgroundColor: '#10b981', padding: 12, borderRadius: 8, flex: 1, marginLeft: 8, alignItems: 'center' },
});