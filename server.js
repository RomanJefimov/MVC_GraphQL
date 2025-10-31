// --- Импорты --- //
// Импортируем express - фреймворк для созхдания веб-сервера
const express = require('express');
// Импортируем middleware для обработки GraphQl запросов
const { graphqlHTTP } = require('express-graphql');
// Импортируем нашу GraphQl схему
const schema = require('./graphql/schema');
// Импортируем экземпляр Sequelize для работы с БД
const sequelize = require('./config/database');
// Импортируем модуль path для работы с путями у файлам
const path = require('path');

// --- Настройка приложения --- //
// Создаем экземпляр приложения express
const app = express();

// --- Middleware (Промежуточное ПО) --- //
// Middleware для обработки JSON тел запросов
app.use(express.json());
// Middleware для обработки URL-encodede тел запросов
app.use(express.urlencoded({ extended: true }));
// Middleware для раздачи статических файлов из папки 'public'
app.use(express.static(path.join(__dirname, 'public')));

// --- GraphQL Endpoint --- //
// Настраиваем конечную точку /graphql
app.use('/graphql', graphqlHTTP({
    schema: schema, // Передаем нашу схему
    graphiql: true, // Включаем GraphQL - кдобный инструмент для тестирования GraphQL запросов в браузере
}));

// --- Муршруты --- //
// Основной маршрут, который отдает главную HTML страницу
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// --- Запуск сервера --- //
// Определяем порт, на котором будет работать сервер
const PORT = process.env.PORT || 3000;

// Синхронизируем модели с базой данных и запускаем сервер
sequelize.sync()
    .then(() => {
        console.log('База данных подключена и синхронизированна.');
        app.listen(PORT, () => {
            console.log(`Сервер запущен на порту ${PORT}. Откройте http://localhost:${PORT}`);
            console.log(`GraphQL доступен по адресу http://localhost:${PORT}/graphql`);
        });
    })
    .catch(err => {
        console.error('Ошибка подключения к базе данных:', err);
    });