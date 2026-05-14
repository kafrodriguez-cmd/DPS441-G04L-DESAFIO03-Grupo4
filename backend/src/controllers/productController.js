import { pool } from '../config/db.js';

export const getProductos = async (req, res) => {
  try {
    const [productos] = await pool.query('SELECT * FROM productos');
    res.json(productos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener productos' });
  }
};

export const getProductoById = async (req, res) => {
  try {
    const [producto] = await pool.query('SELECT * FROM productos WHERE id = ?', [req.params.id]);
    if (producto.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    res.json(producto[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener producto' });
  }
};

// Actualizar stock (usado desde carrito)
export const updateStock = async (req, res) => {
  const { cantidad } = req.body;
  const id = req.params.id;

  try {
    const [prod] = await pool.query('SELECT cantidad FROM productos WHERE id = ?', [id]);
    if (prod.length === 0) return res.status(404).json({ message: 'Producto no encontrado' });

    const nuevoStock = prod[0].cantidad - cantidad;
    if (nuevoStock < 0) return res.status(400).json({ message: 'Stock insuficiente' });

    await pool.query('UPDATE productos SET cantidad = ? WHERE id = ?', [nuevoStock, id]);
    res.json({ message: 'Stock actualizado', nuevoStock });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar stock' });
  }
};

// Actualizar producto completo (nombre, precio, QR, etc.)
export const updateProducto = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, cantidad, precio, codigo_qr } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE productos 
       SET nombre = ?, descripcion = ?, cantidad = ?, precio = ?, codigo_qr = ?
       WHERE id = ?`,
      [nombre, descripcion, cantidad, precio, codigo_qr, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json({ message: 'Producto actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar el producto' });
  }
};

// Crear nuevo producto
export const createProducto = async (req, res) => {
  const { nombre, descripcion, cantidad, precio, codigo_qr } = req.body;

  try {
    const [result] = await pool.query(
      `INSERT INTO productos (nombre, descripcion, cantidad, precio, codigo_qr) 
       VALUES (?, ?, ?, ?, ?)`,
      [nombre, descripcion, cantidad, precio, codigo_qr]
    );

    res.status(201).json({ 
      message: 'Producto creado correctamente',
      id: result.insertId 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al crear el producto' });
  }
};