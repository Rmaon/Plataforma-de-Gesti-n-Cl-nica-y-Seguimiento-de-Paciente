const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/baseDatos');

const Cita = sequelize.define('Cita', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  pacienteId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'paciente_id'
  },
  medicoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'medico_id'
  },
  fecha: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  horaInicio: {
    type: DataTypes.TIME,
    allowNull: false,
    field: 'hora_inicio'
  },
  horaFin: {
    type: DataTypes.TIME,
    allowNull: true,
    field: 'hora_fin'
  },
  estado: {
    type: DataTypes.ENUM('pendiente', 'en_curso', 'finalizada', 'cancelada'),
    defaultValue: 'pendiente'
  },
  motivo: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'citas',
  underscored: true
});

module.exports = Cita;
