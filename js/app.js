
let currentFilter = 'all'; // текущий активный фильтр



const addForm = document.getElementById('add-progress-form');
const bookInput = document.getElementById('book-input');
const booksDatalist = document.getElementById('books-list');
const pagesInput = document.getElementById('pages-input');

const finishForm = document.getElementById('finish-book-form');
const finishBookInput = document.getElementById('finish-book-input');
const finishBooksDatalist = document.getElementById('finish-books-list');



// переключение вкладок SPA
const tab_btn = document.querySelectorAll(".tab-btn")
const views = document.querySelectorAll(".view")

tab_btn.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
        tab_btn.forEach(function (b) {
            b.classList.remove('active');
        });
        views.forEach(function (v) {
            v.classList.remove('active')
        });
        this.classList.add('active');
        let targetID = this.getAttribute('data-target')

        let targetView = document.getElementById(targetID);
        if (targetView) {
            targetView.classList.add('active');
        }

        if (targetID === 'view-collection') {
            renderCollection();
            if (currentFilter === 'read') {
                applyReadFilter();
            } else {
                applyFilter(currentFilter);
            }
        }

        if (targetID === 'view-progress' && window.innerWidth <= 768) {
            const grid = document.getElementById('heatmap-grid');
            if (grid) {
                const now = new Date();
                const startOfYear = new Date(now.getFullYear(), 0, 1);
                const dayOfYear = Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24));
                grid.scrollTop = (grid.scrollHeight * (dayOfYear / 365)) - (grid.clientHeight / 2);
            }
        }
    });
});


// генерация календаря (Heatmap)
function generateHeatmap() {
    const grid = document.getElementById('heatmap-grid')
    grid.innerHTML = '';

    const dailyPages = JSON.parse(localStorage.getItem('dailyPages')) || {};
    const dailyBooks = JSON.parse(localStorage.getItem('dailyBooks')) || {};
    const finishedBooks = JSON.parse(localStorage.getItem('finishedBooks')) || {};
    const droppedCardsByDate = JSON.parse(localStorage.getItem('droppedCardsByDate')) || {};
    const allCards = [...characterCards, ...bookCompletionCards, ...achievementCards];


    for (let i = 0; i < 365; i++) {
        const currentYear = new Date().getFullYear();
        const startDate = new Date(currentYear, 0, 1);
        const date = new Date(startDate)
        date.setDate(startDate.getDate() + i)

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const dayOfMonth = String(date.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${dayOfMonth}`;

        const pages = dailyPages[dateString] || 0;
        const booksForDay = dailyBooks[dateString] || [];
        const finishedForDay = finishedBooks[dateString] || [];

        const day = document.createElement('div')
        day.classList.add('heatmap-day')

        if (pages > 0 && pages <= 10) {
            day.classList.add('level-1');
        } else if (pages > 10 && pages <= 30) {
            day.classList.add('level-2');
        } else if (pages > 30 && pages <= 60) {
            day.classList.add('level-3');
        } else if (pages > 60) {
            day.classList.add('level-4');
        } else {
            day.classList.add('level-0')
        }

        let tooltipText = `${dateString}: ${pages} стр.`;

        //инфо-окно
        day.addEventListener('click', function () {
            const dayInfoPanel = document.getElementById("day-info-panel");
            const cardsForDay = droppedCardsByDate[dateString] || [];
            // Превращаем ID в названия
            const cardNames = cardsForDay.map(function (cardId) {
                const foundCard = allCards.find(c => c.id === cardId);
                return foundCard ? (foundCard.name || foundCard.title) : 'Неизвестная карточка';
            });

            // есть ли хоть какая-то информация за этот день
            if (pages > 0 || booksForDay.length > 0 || finishedForDay.length > 0) {
                // Если информация есть - выводим 
                dayInfoPanel.innerHTML = `
            <h3>${dateString}</h3>
            <p>Прочитано страниц: <strong>${pages}</strong></p>
            <p>Книги: <strong>${booksForDay.length > 0 ? booksForDay.join(', ') : 'нет'}</strong></p>
            <p>Дочитано: <strong>${finishedForDay.length > 0 ? finishedForDay.join(', ') : 'нет'}</strong></p>
            <p>Выпавшие карточки: <strong>${cardNames.length > 0 ? cardNames.join(', ') : 'нет'}</strong></p>
        `;
                dayInfoPanel.classList.add('active');
            } else {
                // Если ничего нет 
                dayInfoPanel.innerHTML = `<h3>${dateString}</h3><p class="no-info">В этот день ничего не читалось.</p>`;
                dayInfoPanel.classList.add('active');
            }
        });

        if (booksForDay.length > 0) {
            tooltipText += ` (${booksForDay.join(', ')})`;
        }
        if (finishedForDay.length > 0) {
            tooltipText += ` | Дочитано: ${finishedForDay.join(', ')}`;
        }

        day.title = tooltipText;
        grid.appendChild(day);
    }

    // === Вертикальный автоскролл к текущей дате на мобильных ===
    if (window.innerWidth <= 768) {
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const dayOfYear = Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24));
        const scrollRatio = dayOfYear / 365;

        grid.scrollTop = (grid.scrollHeight * scrollRatio) - (grid.clientHeight / 2);
    }


}




// обработчик формы добавления прогресса

if (addForm) {
    addForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const enteredTitle = bookInput.value.trim();
        const selectedBook = booksData.find(b => b.title.toLowerCase() === enteredTitle.toLowerCase());
        const pages = parseInt(pagesInput.value);
        const finishForm = document.getElementById('finish-book-form');

        if (!selectedBook || isNaN(pages) || pages <= 0) {
            alert('Выберите книгу из списка и введите корректное количество страниц!');
            return;
        }

        const bookId = selectedBook.id;
        const bookTitle = selectedBook.title;

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const todayStr = `${year}-${month}-${day}`;

        let dailyPages = JSON.parse(localStorage.getItem('dailyPages')) || {};
        dailyPages[todayStr] = (dailyPages[todayStr] || 0) + pages;
        localStorage.setItem('dailyPages', JSON.stringify(dailyPages));

        let dailyBooks = JSON.parse(localStorage.getItem('dailyBooks')) || {};
        if (!dailyBooks[todayStr]) {
            dailyBooks[todayStr] = [];
        }
        if (!dailyBooks[todayStr].includes(bookTitle)) {
            dailyBooks[todayStr].push(bookTitle);
        }
        localStorage.setItem('dailyBooks', JSON.stringify(dailyBooks));

        let totalPages = parseInt(localStorage.getItem('totalPagesRead')) || 0;
        totalPages += pages;
        localStorage.setItem('totalPagesRead', totalPages);

        pagesInput.value = '';
        bookInput.value = ''; // Очищаем поле книги после записи
        generateHeatmap();
        updateStats();

        // логика выдачи карточек персонажей, Gacha (шанс 40% при вводе страниц)
        const gachaChance = Math.floor(Math.random() * 100);

        let userCollectionLocal = JSON.parse(localStorage.getItem('userCollection')) || [];
        const droppedCardsByDate = JSON.parse(localStorage.getItem('droppedCardsByDate')) || {};

        //выдача карточек общих достижений
        achievementCards.forEach(function (achievement) {

            if (totalPages >= achievement.pagesRequired && !userCollectionLocal.includes(achievement.id)) {
                userCollectionLocal.push(achievement.id);
                localStorage.setItem('userCollection', JSON.stringify(userCollectionLocal));

                showGachaModal(achievement);
            }
        });

        if (gachaChance <= 40) {
            const characterMatch = characterCards.filter(function (char) {
                return char.bookId == bookId;
            });


            const randomNumber = Math.floor(Math.random() * 100) + 1;

            let filteredCards = [];

            if (randomNumber <= 60) {
                filteredCards = characterMatch.filter(function (char) { return char.rarity === "common"; });
            } else if (randomNumber > 60 && randomNumber <= 90) {
                filteredCards = characterMatch.filter(function (char) { return char.rarity === "epic"; });
            } else if (randomNumber > 90) {
                filteredCards = characterMatch.filter(function (char) { return char.rarity === "legendary"; });
            }

            if (filteredCards.length === 0) {
                filteredCards = characterMatch;
            }



            if (filteredCards.length > 0) {
                const randomCard = filteredCards[Math.floor(Math.random() * filteredCards.length)];


                if (!userCollectionLocal.includes(randomCard.id)) {
                    userCollectionLocal.push(randomCard.id);
                    localStorage.setItem('userCollection', JSON.stringify(userCollectionLocal));

                    // Записываем в историю дня карточку если карточка новая
                    if (!droppedCardsByDate[todayStr]) {
                        droppedCardsByDate[todayStr] = [];
                    }
                    if (!droppedCardsByDate[todayStr].includes(randomCard.id)) {
                        droppedCardsByDate[todayStr].push(randomCard.id);
                    }
                    localStorage.setItem('droppedCardsByDate', JSON.stringify(droppedCardsByDate));
                    showGachaModal(randomCard);
                } else {

                    showGachaModal(randomCard);
                }
            }
        }

        alert(`Записано ${pages} страниц!`);
    });
}


//теперь не только выпадщий список, но и поиск по названию

function populateBookSelects() {
    if (!booksDatalist) return;
    booksDatalist.innerHTML = '';
    const sortedBooks = [...booksData].sort((a, b) => a.title.localeCompare(b.title, 'ru'));

    sortedBooks.forEach(function (book) {
        const option = document.createElement('option');
        option.value = book.title;
        booksDatalist.appendChild(option);
    });
}

function populateFinishSelect() {
    if (!finishBooksDatalist) return;
    finishBooksDatalist.innerHTML = '';
    const sortedBooks = [...booksData].sort((a, b) => a.title.localeCompare(b.title, 'ru'));

    sortedBooks.forEach(function (book) {
        const option = document.createElement('option');
        option.value = book.title;
        finishBooksDatalist.appendChild(option);
    });
}



// функция для вывода статистики
function updateStats() {
    const pagesDisplay = document.getElementById('total-pages-display');
    const countDisplay = document.getElementById('collection-count');
    const totalPages = parseInt(localStorage.getItem('totalPagesRead')) || 0;
    const userCollection = JSON.parse(localStorage.getItem('userCollection')) || [];
    if (pagesDisplay) pagesDisplay.textContent = totalPages;
    if (countDisplay) countDisplay.textContent = userCollection.length;

}

// TODO: сортировать карточки в фильтре «Прочитанные» — прочитанные сверху, непрочитанные снизу
// TODO: добавить вкладку «Персонажи / Книги» в Коллекции (фильтрация по персонажам и книгам — прочитал/не прочитал)
// TODO: добавить секретную пасхалку с Гастером:
// - При вводе кода "fun-66" в любое поле input (книга, страницы, дочитал) и нажатии Enter —
//   перенаправлять на отдельную страницу с карточкой Гастера.
// - Карточка закрыта (силуэт), при клике — меняется на «страшно-улыбающегося» Гастера (как в Undertale),
//   звук как в Undertale при приближении к Гастеру, карточка выпадает.
// - После этого разблокируется новая чёрно-тёмно-серая тема.
// - Карточка появляется в коллекции с белой обводкой, имя «Гастер»,
//   вместо редкости — фраза «Темно, темней, ещё темнее».

// рендерим карточки
function renderCollection() {
    const collectionGrid = document.getElementById('collection-grid');
    if (!collectionGrid) return;

    collectionGrid.innerHTML = '';
    const allCards = [...characterCards, ...bookCompletionCards, ...achievementCards];
    const userCollection = JSON.parse(localStorage.getItem('userCollection')) || [];

    allCards.forEach(function (card) {
        const isUnlocked = userCollection.includes(card.id);
        const cardRarity = card.rarity || 'achievement';

        const cardDiv = document.createElement('div');
        if (card.bookId) {
            cardDiv.setAttribute('data-book-id', card.bookId);
        }

        if (card.bookId && card.title && card.title.startsWith('Прочитал:')) {
    cardDiv.setAttribute('data-name', card.title);
}

        cardDiv.setAttribute('data-rarity', cardRarity);
        cardDiv.className = `card-item ${cardRarity} ${isUnlocked ? '' : 'locked'}`;




        const showDetails = isUnlocked || currentFilter === 'read';

        let imgContent;
        if (showDetails && card.image && card.image.startsWith('images/')) {
            imgContent = `<img src="${card.image}" alt="${card.name || card.title}">`;
        } else if (showDetails) {
            imgContent = '📖';
        } else {
            imgContent = '❓';
        }

        cardDiv.innerHTML = `
            <div class="card-img">${imgContent}</div>
            <h4>${showDetails ? (card.name || card.title) : '???'}</h4>
            <p class="rarity-label">${cardRarity}</p>
            <p class="secret-label">${showDetails ? '' : 'Секрет'}</p>
        `;

        collectionGrid.appendChild(cardDiv);
    });
}

// функция фильтрация редкости карточек(перелючение по редкости в Коллекции)
function applyFilter(rarity) {

    const allCards = document.querySelectorAll('.card-item');
    allCards.forEach(function (card) {
        if (rarity === 'all' || card.getAttribute('data-rarity') === rarity) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

const filterBtns = document.querySelectorAll('.filter-btn');
filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        //теперь еще есть фильтр по прочитанным книгам
        currentFilter = this.getAttribute('data-rarity');
        if (currentFilter === 'read') {
            applyReadFilter();
        } else {
            applyFilter(currentFilter);
        }
    });
});



// Фильтр "Прочитанные" — показывает прочитаннеы яркими а не прочитаннеы тусклыми
function applyReadFilter() {
    const finishedBooks = JSON.parse(localStorage.getItem('finishedBooks')) || {};
    const finishedTitles = new Set();
    for (const date in finishedBooks) {
        finishedBooks[date].forEach(title => finishedTitles.add(title));
    }

    const allCards = document.querySelectorAll('.card-item');
    allCards.forEach(function (card) {
        const bookId = card.getAttribute('data-book-id');
        const book = booksData.find(b => b.id == bookId);
        const cardName = card.getAttribute('data-name') || '';
        const isBookCompletion = cardName.startsWith('Прочитал:');
        
        if (book && isBookCompletion) {
            card.style.display = 'block';
            const titleEl = card.querySelector('h4');
            const rarityEl = card.querySelector('.rarity-label');
            const bookCard = bookCompletionCards.find(c => c.bookId == bookId);
            if (titleEl) titleEl.textContent = cardName;
            if (rarityEl) rarityEl.textContent = bookCard ? bookCard.rarity : 'common';
            
            if (finishedTitles.has(book.title)) {
                card.classList.remove('dimmed');
            } else {
                card.classList.add('dimmed');
            }
        } else {
            card.style.display = 'none';
        }
    });
}


// обработчик формы дочитывания книги с посиком по названию и затем выпадающим списком
if (finishForm) {
    finishForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const enteredTitle = finishBookInput.value.trim();
        const selectedBook = booksData.find(b => b.title.toLowerCase() === enteredTitle.toLowerCase());

        if (!selectedBook) {
            alert('Выберите существующую книгу из списка!');
            return;
        }

        const bookId = selectedBook.id;
        const bookTitle = selectedBook.title;

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const todayStr = `${year}-${month}-${day}`;

        let finishedBooks = JSON.parse(localStorage.getItem('finishedBooks')) || {};
        if (!finishedBooks[todayStr]) {
            finishedBooks[todayStr] = [];
        }
        if (!finishedBooks[todayStr].includes(bookTitle)) {
            finishedBooks[todayStr].push(bookTitle);
        }
        localStorage.setItem('finishedBooks', JSON.stringify(finishedBooks));

        const completionCard = bookCompletionCards.find(card => card.bookId == bookId);
        let userCollectionLocal = JSON.parse(localStorage.getItem('userCollection')) || [];

        if (completionCard && !userCollectionLocal.includes(completionCard.id)) {
            userCollectionLocal.push(completionCard.id);
            localStorage.setItem('userCollection', JSON.stringify(userCollectionLocal));
            showGachaModal(completionCard);
        }

        finishBookInput.value = ''; // Очищаем поле
        generateHeatmap();
        alert(`Книга «${bookTitle}» отмечена как прочитанная!`);
    });
}


// смена темы
const themeToggleBtn = document.getElementById('theme-toggle');
const hellThemeBtn = document.getElementById('hell-theme-btn');

const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
} else if (savedTheme === 'hell') {
    document.body.classList.add('hell-theme');
    if (hellThemeBtn) hellThemeBtn.classList.add('active');
}

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
        document.body.classList.remove('hell-theme');
        if (hellThemeBtn) hellThemeBtn.classList.remove('active');
        const isLight = document.body.classList.toggle('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
}

if (hellThemeBtn) {
    hellThemeBtn.addEventListener('click', function () {
        document.body.classList.remove('light-theme');
        const isHell = document.body.classList.toggle('hell-theme');
        hellThemeBtn.classList.toggle('active', isHell);
        localStorage.setItem('theme', isHell ? 'hell' : 'dark');
    });
}

window.addEventListener('scroll', updateStickyFiltersOffset);

//прилипание
function updateStickyFiltersOffset() {
    const tabs = document.querySelector('.tabs');
    const filters = document.querySelector('.filters');
    if (tabs && filters) {
        filters.style.top = `${tabs.offsetHeight}px`;
    }
}

window.addEventListener('resize', updateStickyFiltersOffset);
updateStickyFiltersOffset();


//функция выпадения карточки (Анимация)
function showGachaModal(card) {
    const modal = document.getElementById('gacha-modal');
    const cardFlip = document.getElementById('card-flip');
    const cardBack = document.getElementById('gacha-card-back');
    const closeBtn = document.getElementById('close-modal-btn');

    if (!modal) return;

    // 1. Заполняем обратную сторону
    let imgTag = '';
    if (card.image && card.image.startsWith('images/')) {
        imgTag = `<img src="${card.image}" alt="${card.name || card.title}">`;
    }

    cardBack.innerHTML = `
        ${imgTag}
        <h3>${card.name || card.title}</h3>
        <p style="color: var(--gold); font-size: 1rem;">${(card.rarity || 'achievement').toUpperCase()}</p>
    `;



    // 2. Сбрасываем переворот (чтобы карта была закрыта)
    cardFlip.classList.remove('flipped');
    closeBtn.classList.add('hidden');

    // 3. Показываем модалку
    modal.classList.remove('hidden');

    // 4. Обработчик клика по карте (переворот)
    cardFlip.onclick = function () {
        cardFlip.classList.add('flipped');
        // Показываем кнопку "Забрать" после переворота
        setTimeout(() => {
            closeBtn.classList.remove('hidden');
        }, 800);
    };

    // 5. Обработчик закрытия модалки
    closeBtn.onclick = function () {
        modal.classList.add('hidden');
    };
}


// Запуск при загрузке
updateStats();
populateFinishSelect();
populateBookSelects();
generateHeatmap();
renderCollection();

