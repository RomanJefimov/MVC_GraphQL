// Ожидаем, пока вся HTML- страница будет загружена
document.addEventListener('DOMContentLoaded', () => {

    // Находим ключевые элементы на странице
    const guitarList = document.getElementById('guitar-list');
    const addGuitarForm = document.getElementById('add-guitar-form');
    const editModal = document.getElementById('edit-modal');
    const editGuitarForm = document.getElementById('edit-guitar-form');
    const closeModalButton = document.querySelector('.close-button');

    // --- Функция для выполнение GrpahQL запросов --- //
    const graphqlQuery = async (query, variables = {}) => {
        const response = await fetch('/graphql', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query, variables }),
        });
        return await response.json();
    };

    // --- Функция для отображения гитар --- //
    const displayGuitars = (guitars) => {
        guitarList.innerHTML = ''; // Очищаем текущий список
        guitars.forEach(guitar => {
            const guitarCard = `
            <div class="guitar-card" data-id="${guitar.id}">
                <img src ="${guitar.image}" alt="${guitar.name}">
                <div class="guitar-card-content">
                    <h3>${guitar.name}</h3>
                    <h3>${guitar.category}</h3>
                    <p>${guitar.description}</p>
                    <div class="price">€${guitar.price.toFixed(2)}</div>
                </div>
                <div class="guitar-card-actions">
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </div>
            </div>
            `;
            guitarList.innerHTML += guitarCard;
        });
    };

    // --- Функция для загрузки гитар с сервера --- //
    const fetchGuitars = async () => {
        const query = `
        query {
            guitars {
            id
            name
            category
            description
            price
            image
            }
        }
        `;
        const data = await graphqlQuery(query);
        if (data.data && data.data.guitars) {
            displayGuitars(data.data.guitars);
        }
    };

    // --- Обработчик отправки формы добавления гитары --- //
    addGuitarForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Предотвращаем стандартное поведение формы

        // Собираем данные из формы 
        const name = document.getElementById('name').value;
        const category = document.getElementById('category').value;
        const description = document.getElementById('description').value;
        const price = parseFloat(document.getElementById('price').value);
        const image = document.getElementById('image').value; 

        // Формируем GraphQL мутацию для добавления гитары
        const mutation = `
        mutation AddGuitar($name: String!, $category: String!, $description: String!, $price: Float!, $image: String!) {
            addGuitar(name: $name, category: $category, description: $description, price: $price, image: $image){
                id
                name
            }
        }
        `;

        const variables = { name, category, description, price, image };

        // Отправляем мутацию на сервер 
        const data = await graphqlQuery(mutation, variables);

        if (data.data && data.data.addGuitar) {
            console.log('Гитара успешно добавлена:', data.data.addGuitar);
            fetchGuitars(); // Обновляем список гитар на странице
            addGuitarForm.reset(); // Оцищаем форму
        } else {
            console.error('Ошибка добавления гитары:', data.errors);
        }
    });

    // --- Обработчики кнопок редактирования и удаления --- //
    guitarList.addEventListener('click', (e) => {
        const target = e.target;
        const guitarCard = target.closest('.guitar-card');
        const guitarId = guitarCard.dataset.id;

        if (target.classList.contains('edit-btn')) {
            openEditModal(guitarId);
        } else if (target.classList.contains('delete-btn')) {
            deleteGuitar(guitarId);
        }
    });

    // --- Функции модального окна редактирования --- //
    const openEditModal = async (guitarId) => {
        const query = `
            query GetGuitar($id: ID!) {
                guitar(id: $id) {
                    name
                    category
                    description
                    price
                    image
                }
            }
        `;
        const variables = { id: guitarId };
        const data = await graphqlQuery(query, variables);

        if (data.data && data.data.guitar) {
            const guitar = data.data.guitar;
            document.getElementById('edit-guitar-id').value = guitarId;
            document.getElementById('edit-name').value = guitar.name;
            document.getElementById('edit-category').value = guitar.category;
            document.getElementById('edit-description').value = guitar.description;
            document.getElementById('edit-price').value = guitar.price;
            document.getElementById('edit-image').value = guitar.image;
            editModal.style.display = 'block';
        }
    };

    const closeEditModal = () => {
        editModal.style.display = 'none';
    };

    closeModalButton.addEventListener('click', closeEditModal);
    window.addEventListener('click', (e) => {
        if (e.target == editModal) {
            closeEditModal();
        }
    });

    // --- Обработчик отправки формы редактирования --- //
    editGuitarForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = document.getElementById('edit-guitar-id').value;
        const name = document.getElementById('edit-name').value;
        const category = document.getElementById('edit-category').value;
        const description = document.getElementById('edit-description').value;
        const price = parseFloat(document.getElementById('edit-price').value);
        const image = document.getElementById('edit-image').value;

        const mutation = `
            mutation UpdateGuitar($id: ID!, $name: String, $category: String, $description: String, $price: Float, $image: String) {
                updateGuitar(id: $id, name: $name, category: $category, description: $description, price: $price, image: $image) {
                    id
                }
            }
        `;

        const variables = { id, name, category, description, price, image };

        const data = await graphqlQuery(mutation, variables);

        if (data.data && data.data.updateGuitar) {
            console.log('Гитара успешно обновлена');
            closeEditModal();
            fetchGuitars();
        } else {
            console.error('Ошибка обновления гитары:', data.errors);
        }
    });

    // --- Функция удаления гитары --- //
    const deleteGuitar = async (guitarId) => {
        if (!confirm('Вы уверены, что хотите удалить эту гитару?')) {
            return;
        }

        const mutation = `
            mutation DeleteGuitar($id: ID!) {
                deleteGuitar(id: $id) {
                    id
                }    
            }
        `;

        const variables = { id: guitarId };

        const data = await graphqlQuery(mutation, variables);

        if (data.data && data.data.deleteGuitar) {
            console.log('Гитара успешно удалена');
            fetchGuitars();
        } else {
            console.error('Ошибка удаления гитары:', data.errors);
        }
    };

    // --- Изначальная загрузка данных --- //
    // Загружаем гитары при первом открытии страницы
    fetchGuitars();
});