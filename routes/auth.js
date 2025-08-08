const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Middleware de validación para registro
const validateRegister = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('El usuario debe tener entre 3 y 30 caracteres')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('El usuario solo puede contener letras, números y guiones bajos'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  
  body('nombre')
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
  
  body('apellido')
    .isLength({ min: 2, max: 50 })
    .withMessage('El apellido debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El apellido solo puede contener letras y espacios'),
  
  body('cedula')
    .matches(/^\d{8,10}$/)
    .withMessage('La cédula debe tener entre 8 y 10 dígitos'),
  
  body('fechaNacimiento')
    .isISO8601()
    .withMessage('Fecha de nacimiento inválida')
    .custom((value) => {
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 18 || age > 120) {
        throw new Error('Debe ser mayor de 18 años');
      }
      return true;
    })
];

// Middleware de validación para login
const validateLogin = [
  body('username')
    .notEmpty()
    .withMessage('El usuario es requerido'),
  
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida')
];

// Función para generar JWT
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Ruta de registro
router.post('/register', validateRegister, async (req, res) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Datos de registro inválidos',
        errors: errors.array()
      });
    }

    const { username, password, nombre, apellido, cedula, fechaNacimiento } = req.body;

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({
      $or: [
        { username: username },
        { cedula: cedula }
      ]
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(400).json({
          message: 'El nombre de usuario ya existe'
        });
      }
      if (existingUser.cedula === cedula) {
        return res.status(400).json({
          message: 'La cédula ya está registrada'
        });
      }
    }

    // Crear nuevo usuario
    const newUser = new User({
      username,
      password,
      nombre,
      apellido,
      cedula,
      fechaNacimiento: new Date(fechaNacimiento)
    });

    await newUser.save();

    // Generar token
    const token = generateToken(newUser._id);

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: newUser.toJSON()
    });

  } catch (error) {
    console.error('Error en registro:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({
        message: 'Error de validación',
        errors
      });
    }

    res.status(500).json({
      message: 'Error interno del servidor durante el registro'
    });
  }
});

// Ruta de login
router.post('/login', validateLogin, async (req, res) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Datos de login inválidos',
        errors: errors.array()
      });
    }

    const { username, password } = req.body;

    // Buscar usuario
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos'
      });
    }

    // Generar token
    const token = generateToken(user._id);

    res.json({
      message: 'Login exitoso',
      token,
      user: user.toJSON()
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      message: 'Error interno del servidor durante el login'
    });
  }
});

// Ruta para verificar token
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        message: 'Token no proporcionado'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      message: 'Token válido',
      user: user.toJSON()
    });

  } catch (error) {
    console.error('Error verificando token:', error);
    res.status(401).json({
      message: 'Token inválido'
    });
  }
});

module.exports = router;