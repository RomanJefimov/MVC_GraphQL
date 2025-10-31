// Этот скрипт предназначен для первоначального заполнения базы данных тестовыми данными.

// Импортируемаем модель guitar и экземпляр sequelize
const Guitar = require('./models/guitar');
const sequelize = require('./config/database');

// Определяем массив с данными для гитар
const sampleGuitars = [
    {
        name:'SQUIER',
        category: 'Telecaster',
        description: 'Budget-friendly version of the classic Telecaster; bright, clean tone, good for rock, country, and blues.',
        price: 399.00,
        image: 'https://www.muzpro.eu/35472-large_default/fender-squier-contemporary-telecaster-rh-in-shoreline-gold.jpg'
    },
    {
        name:'FENDER',
        category: 'Telecaster',
        description: 'Iconic American guitar with legendary twang; versatile for rock, blues, country, and pop.',
        price: 990.00,
        image: 'https://www.muzpro.eu/42229-large_default/fender-vintera-ii-60s-telecaster-thinline-maple-fingerboard-black.jpg'
    },
    {
        name:'EPIPHONE',
        category: 'Double Cut',
        description: 'Affordable double-cut guitar; comfortable on upper frets, suited for soft rock and blues.',
        price: 599.00,
        image: 'https://www.muzpro.eu/52915-large_default/epiphone-sg-standard-cherry.jpg'
    },
    {
        name:'JACKSON',
        category: 'Single Cut',
        description: 'Aggressive guitar for metal and hard rock; usually with powerful humbuckers and fast neck.',
        price: 219.00,
        image: 'https://www.muzpro.eu/44014-large_default/jackson-js22-sc-ah-fb-satin-black.jpg'
    }
];

// Фнкция для синхронизации базы данных и заполнения дынными
const setupDatabase = async () => {
    try {
        // Синхронизируем все модели с базой данных.
        // { force: true } удалит существующие таблицы и создаст их заново.
        // Это полезно для сброса данных во время разработки.
        await sequelize.sync({ force: true });
        console.log('База данных и таблицы успешно созданы!');

        // Масово добавляем все гитары из нашего массива в таблицу guitar
        await Guitar.bulkCreate(sampleGuitars);
        console.log('Тестовые данные успешно загружены!');

    } catch (error) {
        console.error('Ошибка при настройке базы данных:', error);
    } finally {
        // Закрываем соединение с базой данных после завершения работы
        await sequelize.close();
        console.log('Соединение сбазой данных закрыто.');
    }
};

// Вызываем функцию для выполнения настройки
setupDatabase();