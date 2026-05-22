const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/baseDatos');

const Configuracion = sequelize.define('Configuracion', {
  clave: {
    type: DataTypes.STRING(100),
    primaryKey: true
  },
  valor: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: 'configuracion',
  timestamps: false
});

module.exports = Configuracion;
