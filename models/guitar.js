// Импортируем необходимые типы данных из Sequelize
const { DataTypes } = require('sequelize');
// Импортируем экземпляр Sequelize из файла конйигурации
const sequelize = require('../config/database');

// Определяем модель'Guitar'
const Guitar = sequelize.define('Guitar', {
    // Поле id будет создано автоматически как первичный ключ

    // Бренд гитары
    name: {
        type: DataTypes.STRING, // Тип данных - строка
        allowNull: false // Полене может быть пустым
    },
    category: {
        type: DataTypes.STRING, // Тип данных - строка
        allowNull: false // Поле не может быть пустым
    },
    // Описание гитары
    description: {
        type: DataTypes.TEXT, // Тип данных - текст (для длинных описаний)
        allowNull: false
    },
    // Цена гитары
    price: {
        type: DataTypes.FLOAT, // Тип данных - число с плавающей точкой
        allowNull: false
    },
    // Путь к изображению гитары
    image: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

// Экспортируем модель guitar
module.exports = Guitar;