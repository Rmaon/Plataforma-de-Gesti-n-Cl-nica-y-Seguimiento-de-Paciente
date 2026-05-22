const mongoose = require('mongoose');

const entradaSchema = new mongoose.Schema({
  fecha: {
    type: Date,
    default: Date.now
  },
  medicoId: {
    type: Number,
    required: true
  },
  observaciones: {
    type: String,
    default: ''
  },
  diagnostico: {
    type: String,
    default: ''
  },
  tratamiento: {
    type: String,
    default: ''
  }
});

const historialSchema = new mongoose.Schema({
  pacienteId: {
    type: Number,
    required: true,
    unique: true
  },
  entradas: [entradaSchema]
}, {
  collection: 'historiales'
});

const HistorialClinico = mongoose.model('HistorialClinico', historialSchema);

module.exports = HistorialClinico;
