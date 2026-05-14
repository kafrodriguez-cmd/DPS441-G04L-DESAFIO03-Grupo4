import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import ProductsListScreen from './screens/ProductsListScreen';
import ScannerScreen from './screens/ScannerScreen';
import CartScreen from './screens/CartScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ title: 'Iniciar Sesión', headerShown: false }}
        />
        
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ 
            title: 'Sistema de Inventario',
            headerShown: true 
          }}
        />
        
        <Stack.Screen 
          name="ProductsList" 
          component={ProductsListScreen} 
          options={{ 
            title: 'Gestión de Productos'
          }}
        />

        <Stack.Screen 
          name="Scanner" 
          component={ScannerScreen} 
          options={{ 
            title: 'Escanear Código QR'
          }}
        />

        <Stack.Screen 
          name="Cart" 
          component={CartScreen} 
          options={{ 
            title: 'Carrito de Compras'
          }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}