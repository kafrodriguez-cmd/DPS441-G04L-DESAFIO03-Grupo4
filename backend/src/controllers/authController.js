import { pool } from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const login = async (req, res) => {

  const { username, password } = req.body;

  try {

    const [users] = await pool.query(
      'SELECT * FROM usuarios WHERE nombre = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos'
      });
    }

const user = users[0];

console.log("USER DB:", user);

const validPassword = await bcrypt.compare(
  password,
  user.clave
);

console.log("PASSWORD:", password);
console.log("HASH:", user.clave);
console.log("VALID:", validPassword);

    if (!validPassword) {
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos'
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        nombre: user.nombre
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '8h'
      }
    );

    res.json({
      token,
      user: {
        id: user.id,
        nombre: user.nombre
      }
    });

  } catch (error) {

    console.error('ERROR LOGIN:', error);

    res.status(500).json({
      message: 'Error en el servidor',
      error: error.message
    });

  }
};