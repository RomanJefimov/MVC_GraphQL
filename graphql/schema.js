// Импортируем необходимые компоненты из библеотеки graphql
const { GraphQLObjectType, GraphQLSchema, GraphQLID, GraphQLString, GraphQLList, GraphQLFloat, GraphQLNonNull } = require('graphql');

// Импортируем нашу модель guitar
const Guitar = require('../models/guitar');

// Определяем GraphQL тип для нашей модели guitar
// Это как бы "шаблон" для GraphQl, описывающий поля модели
const GuitarType = new GraphQLObjectType({
    name: 'Guitar',
    fields: () => ({
        id: { type: GraphQLID },
        name: { type: GraphQLString },
        category: { type: GraphQLString },
        description: { type: GraphQLString },
        price: { type: GraphQLFloat },
        image: { type: GraphQLString }
    })
});

// Определяем корневые запросы (Queries)
// это точки входа для получения данных
const RootQuery = new GraphQLObjectType({
    name: 'RootQueryType',
    fields: {
        // Запрос для получения одной гитары по ID
        guitar: {
            type: GuitarType,
            args: { id: { type: new GraphQLNonNull(GraphQLID) } }, // Аргумент id обязателен
            resolve(parent, args) {
                // Логика получения данных из БД
                return Guitar.findByPk(args.id);
            }
        },
        // Запрос для получения списка всех гитар
        guitars: {
            type: new GraphQLList(GuitarType),
            resolve(parent, args) {
                // Логика получения всех гитар
                return Guitar.findAll();
            }
        }
    }
});

// Определяем мутации (Mutations)
// Это точки входа для изменения данных (создание, обновление, удаление)
const Mutation = new GraphQLObjectType({
    name: 'Mutation',
    fields: {
        // Мутация для добавления новой гитары
        addGuitar: {
            type: GuitarType,
            args: {
                name: { type: new GraphQLNonNull(GraphQLString) },
                category: { type: new GraphQLNonNull(GraphQLString) },
                description: { type: new GraphQLNonNull(GraphQLString) },
                price: { type: new GraphQLNonNull(GraphQLFloat) },
                image: { type: new GraphQLNonNull(GraphQLString) }
            },
            resolve(parent, args) {
                // Создаем новую гитару в базе данных
                const guitar = new Guitar({
                    name: args.name,
                    category: args.category,
                    description: args.description,
                    price: args.price,
                    image: args.image
                });
                return guitar.save();
            }
        },
        // Мутация для обновления гитары
        updateGuitar: {
            type: GuitarType,
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) },
                name: { type: GraphQLString },
                category: { type: GraphQLString },
                description: { type: GraphQLString },
                price: { type: GraphQLFloat },
                image: { type: GraphQLString }
            },
            async resolve(parent, args) {
                const guitar = await Guitar.findByPk(args.id);
                if (!guitar) {
                    throw new Error('Гитара не найдена');
                }
                // Обновляем поля, если они были переданы в аргументах
                guitar.name = args.name || guitar.name;
                guitar.category = args.category || guitar.category
                guitar.description = args.description || guitar.description;
                guitar.price = args.price || guitar.price;
                guitar.image = args.image || guitar.image;
                return guitar.save();
            }
        },
        // Мутации для удаления гитары
        deleteGuitar: {
            type: GuitarType,
            args: {
                id: { type: new GraphQLNonNull(GraphQLID) }
            },
            async resolve(parent, args) {
                const guitar = await Guitar.findByPk(args.id);
                if (!guitar) {
                    throw new Error('Гитара не найдена');
                }
                await guitar.destroy();
                return guitar;
            }
        }
    }
});

// Создаем и экспортируем схему GraphQl
module.exports = new GraphQLSchema({
    query: RootQuery,
    mutation: Mutation
});