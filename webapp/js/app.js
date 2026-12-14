// ========================================
// 1. ПОДКЛЮЧЕНИЕ TELEGRAM
// ========================================

const telegramApp = window.Telegram?.WebApp;

if (telegramApp) {
    telegramApp.ready();
    telegramApp.expand();
}


// ========================================
// 2. ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ СТРАНИЦЫ
// ========================================

// Основные страницы
const homeView = document.getElementById("homeView");
const catalogView = document.getElementById("catalogView");
const mapView = document.getElementById("mapView");
const favoritesView = document.getElementById("favoritesView");
const profileView = document.getElementById("profileView");


// Главная страница
const heroImage = document.getElementById("heroImage");
const locationBadge = document.getElementById("locationBadge");

const searchInput = document.getElementById("searchInput");
const clearSearchButton = document.getElementById("clearSearchButton");

const popularPlaces = document.getElementById("popularPlaces");
const placesHeading = document.getElementById("placesHeading");
const placesEmpty = document.getElementById("placesEmpty");

const categoryGrid = document.getElementById("categoryGrid");

const popularAllButton = document.getElementById("popularAllButton");
const allCategoriesButton = document.getElementById("allCategoriesButton");

// Кнопки прокрутки популярных мест
const popularPrevButton = document.getElementById("popularPrevButton");
const popularNextButton = document.getElementById("popularNextButton");


// Каталог
const catalogBackButton = document.getElementById("catalogBackButton");

const catalogGrid = document.getElementById("catalogGrid");
const catalogEmpty = document.getElementById("catalogEmpty");
const catalogResultsCount = document.getElementById("catalogResultsCount");

const catalogSearchInput = document.getElementById("catalogSearchInput");

const catalogFilters = document.getElementById("catalogFilters");
const filtersToggleButton = document.getElementById("filtersToggleButton");

const catalogCategoryFilter = document.getElementById("catalogCategoryFilter");
const catalogSort = document.getElementById("catalogSort");

const resetCatalogFilters = document.getElementById("resetCatalogFilters");
const locationFilterHint = document.getElementById("locationFilterHint");


// Избранное
const favoritesGrid = document.getElementById("favoritesGrid");
const favoritesEmpty = document.getElementById("favoritesEmpty");


// Подробная карточка
const placeDialog = document.getElementById("placeDialog");
const closeDialogButton = document.getElementById("closeDialogButton");

const dialogImage = document.getElementById("dialogImage");
const dialogCategory = document.getElementById("dialogCategory");
const dialogTitle = document.getElementById("dialogTitle");
const dialogDescription = document.getElementById("dialogDescription");
const dialogDistance = document.getElementById("dialogDistance");
const dialogPhotoCredit = document.getElementById("dialogPhotoCredit");


// Карта и построение маршрута
const routePermissionPanel = document.getElementById("routePermissionPanel");
const requestLocationButton = document.getElementById("requestLocationButton");
const locationPermissionMessage = document.getElementById("locationPermissionMessage");
const routePlanner = document.getElementById("routePlanner");
const routeLocationText = document.getElementById("routeLocationText");
const routeDestinationSelect = document.getElementById("routeDestinationSelect");
const routeStatus = document.getElementById("routeStatus");
const routeProviders = document.getElementById("routeProviders");
const routePrevButton = document.getElementById("routePrevButton");
const routeNextButton = document.getElementById("routeNextButton");


// ========================================
// 3. СТРЕЛКИ И ПРОКРУТКА КОЛЁСИКОМ МЫШИ
// ========================================

// Обновляем активность стрелок в зависимости от позиции списка.
function updatePopularCarouselButtons() {

    if (!popularPlaces || !popularPrevButton || !popularNextButton) {
        return;
    }

    const maxScrollLeft = Math.max(
        0,
        popularPlaces.scrollWidth - popularPlaces.clientWidth
    );

    popularPrevButton.disabled = popularPlaces.scrollLeft <= 2;

    popularNextButton.disabled =
        maxScrollLeft <= 2 ||
        popularPlaces.scrollLeft >= maxScrollLeft - 2;
}


// Прокручиваем популярные места на ширину одной карточки.
function scrollPopularCarousel(direction) {

    const firstCard = popularPlaces.querySelector(".place-card");

    if (!firstCard) {
        updatePopularCarouselButtons();
        return;
    }

    const cardWidth = firstCard.getBoundingClientRect().width;
    const styles = window.getComputedStyle(popularPlaces);

    const gap =
        Number.parseFloat(styles.columnGap) ||
        Number.parseFloat(styles.gap) ||
        0;

    popularPlaces.scrollBy({
        left: direction * (cardWidth + gap),
        behavior: "smooth"
    });
}


if (popularPrevButton && popularNextButton && popularPlaces) {

    popularPrevButton.addEventListener("click", () => {
        scrollPopularCarousel(-1);
    });

    popularNextButton.addEventListener("click", () => {
        scrollPopularCarousel(1);
    });

    popularPlaces.addEventListener(
        "scroll",
        updatePopularCarouselButtons,
        { passive: true }
    );

    // Следим за карточками, которые добавляются после загрузки JSON.
    const popularPlacesObserver = new MutationObserver(() => {
        updatePopularCarouselButtons();
    });

    popularPlacesObserver.observe(popularPlaces, {
        childList: true
    });

    window.addEventListener("resize", updatePopularCarouselButtons);

    updatePopularCarouselButtons();
}


// Колёсико мыши прокручивает карточки по горизонтали.
// Вниз — вправо, вверх — влево.
// На краях списка обычная прокрутка страницы не блокируется.
popularPlaces.addEventListener("wheel", (event) => {

    if (event.ctrlKey) {
        return;
    }

    // Перехватываем колесо только при наведении на саму карточку.
    if (
        !(event.target instanceof Element) ||
        !event.target.closest(".place-card")
    ) {
        return;
    }

    // Для обычной мыши берём deltaY, для горизонтального тачпада — deltaX.
    let delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : -event.deltaY;

    // Переводим значения прокрутки в пиксели, если нужно.
    if (event.deltaMode === 1) {
        delta *= 16;
    } else if (event.deltaMode === 2) {
        delta *= popularPlaces.clientWidth;
    }

    if (delta === 0) {
        return;
    }

    const maxScrollLeft = Math.max(
        0,
        popularPlaces.scrollWidth - popularPlaces.clientWidth
    );

    const currentScroll = popularPlaces.scrollLeft;

    const nextScroll = Math.max(
        0,
        Math.min(maxScrollLeft, currentScroll + delta)
    );

    // Если карусель уже на краю, даём странице прокручиваться обычно.
    if (nextScroll === currentScroll) {
        return;
    }

    event.preventDefault();
    popularPlaces.scrollLeft = nextScroll;

}, { passive: false });


// ========================================
// 4. ПОЛУЧЕНИЕ ГЕОПОЗИЦИИ
// ========================================

const urlParams = new URLSearchParams(window.location.search);

// Если бот уже передал координаты после того, как пользователь
// поделился геопозицией в Telegram, используем их.
let userLat = urlParams.has("lat") ? Number(urlParams.get("lat")) : null;
let userLon = urlParams.has("lon") ? Number(urlParams.get("lon")) : null;

let hasUserLocation =
    Number.isFinite(userLat) &&
    Number.isFinite(userLon) &&
    userLat >= -90 &&
    userLat <= 90 &&
    userLon >= -180 &&
    userLon <= 180;

if (!hasUserLocation) {
    userLat = null;
    userLon = null;
}


// Если геопозиции нет, отключаем сортировку по расстоянию.
const nearestOption = catalogSort.querySelector(
    'option[value="nearest"]'
);

function updateLocationDependentInterface() {

    locationBadge.hidden = !hasUserLocation;

    nearestOption.disabled = !hasUserLocation;

    locationFilterHint.hidden = hasUserLocation;

    routePermissionPanel.hidden = hasUserLocation;
    routePlanner.hidden = !hasUserLocation;

    if (hasUserLocation) {
        routeLocationText.textContent = "Геопозиция получена";
    }

    updateRouteProviderAvailability();
    updateRouteCarouselButtons();
}


// Получаем геопозицию только после нажатия пользователем кнопки.
function requestUserLocation() {

    if (!navigator.geolocation) {
        locationPermissionMessage.textContent =
            "Этот браузер не поддерживает определение геопозиции.";
        return;
    }

    requestLocationButton.disabled = true;
    requestLocationButton.textContent = "Определяем местоположение…";
    locationPermissionMessage.textContent = "Разрешите доступ к геопозиции в появившемся окне.";

    navigator.geolocation.getCurrentPosition(

        position => {

            userLat = position.coords.latitude;
            userLon = position.coords.longitude;
            hasUserLocation = true;

            updateLocationDependentInterface();

            // Обновляем расстояния и сортировку в остальных разделах.
            if (allPlaces.length > 0) {
                renderPlaces();
                renderCatalog();
                renderFavorites();
            }

            locationPermissionMessage.textContent = "";

        },

        error => {

            requestLocationButton.disabled = false;
            requestLocationButton.textContent = "Попробовать ещё раз";

            if (error.code === error.PERMISSION_DENIED) {
                locationPermissionMessage.textContent =
                    "Доступ к геопозиции не разрешён. Разрешите его в настройках сайта или приложения и повторите попытку.";
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                locationPermissionMessage.textContent =
                    "Устройство пока не может определить местоположение. Проверьте настройки геолокации и попробуйте ещё раз.";
            } else if (error.code === error.TIMEOUT) {
                locationPermissionMessage.textContent =
                    "Не удалось получить геопозицию вовремя. Попробуйте ещё раз.";
            } else {
                locationPermissionMessage.textContent =
                    "Не удалось определить геопозицию. Попробуйте ещё раз.";
            }

        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 60000
        }

    );
}


requestLocationButton.addEventListener("click", requestUserLocation);

updateLocationDependentInterface();


// ========================================
// 5. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
// ========================================

let allPlaces = [];

let currentPage = "home";


// Список категорий
const categories = [
    {
        id: "places",
        title: "Достопримечательности",
        icon: `
            <svg viewBox="0 0 48 48" aria-hidden="true">
                <path d="M4 39 19 13l9 15 6-9 10 20H4Z"/>
                <path d="m14 22 5 5 5-5"/>
                <circle cx="37" cy="10" r="4"/>
                <path d="M19 13l-3 8"/>
            </svg>
        `
    },

    {
        id: "monuments",
        title: "Памятники",
        icon: `
            <svg viewBox="0 0 48 48" aria-hidden="true">
                <path d="M12 41h24"/>
                <path d="M16 35h16"/>
                <path d="M19 35V19h10v16"/>
                <path d="M17 19h14"/>
                <path d="m18 19 6-7 6 7"/>
                <path d="M24 12V6"/>
                <path d="M21 7h6"/>
            </svg>
        `
    },

    {
        id: "museums",
        title: "Музеи",
        icon: `
            <svg viewBox="0 0 48 48" aria-hidden="true">
                <path d="M5 17 24 7l19 10H5Z"/>
                <path d="M9 40h30"/>
                <path d="M12 20v17M20 20v17M28 20v17M36 20v17"/>
                <path d="M7 40v-3h34v3"/>
            </svg>
        `
    },

    {
        id: "restaurants",
        title: "Рестораны и кафе",
        icon: `
            <svg viewBox="0 0 48 48" aria-hidden="true">
                <path d="M13 7v12M8 7v7c0 5 10 5 10 0V7"/>
                <path d="M13 19v22"/>
                <path d="M31 7c-5 4-6 12-4 17h9V7"/>
                <path d="M33 24v17"/>
            </svg>
        `
    }
];


// ========================================
// 6. ИЗБРАННОЕ
// ========================================

function loadFavorites() {

    try {

        const saved = JSON.parse(
            localStorage.getItem("bashkortostanFavorites") || "[]"
        );

        return new Set(
            Array.isArray(saved) ? saved : []
        );

    } catch (error) {

        console.error("Ошибка загрузки избранного:", error);

        return new Set();

    }

}


let favoriteIds = loadFavorites();


function saveFavorites() {

    try {

        localStorage.setItem(
            "bashkortostanFavorites",
            JSON.stringify([...favoriteIds])
        );

    } catch (error) {

        console.error("Ошибка сохранения избранного:", error);

    }

}


function toggleFavorite(placeId) {

    if (favoriteIds.has(placeId)) {

        favoriteIds.delete(placeId);

    } else {

        favoriteIds.add(placeId);

    }

    saveFavorites();

    renderPlaces();
    renderFavorites();

    if (currentPage === "catalog") {
        renderCatalog();
    }

}


// ========================================
// 7. РАССТОЯНИЕ МЕЖДУ МЕСТАМИ
// ========================================

function getDistance(lat1, lon1, lat2, lon2) {

    const earthRadius = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );

    return earthRadius * c;

}


// ========================================
// 8. ОТОБРАЖЕНИЕ КАТЕГОРИЙ
// ========================================

function renderCategories() {

    categoryGrid.replaceChildren();

    categories.forEach(category => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "category-card";

        const art = document.createElement("div");

        art.className = "category-art";
        art.innerHTML = category.icon;

        const title = document.createElement("span");

        title.textContent = category.title;

        button.append(art, title);

        // При выборе категории открываем каталог.
        button.addEventListener("click", () => {

            openCatalog(category.id, true);

        });

        categoryGrid.appendChild(button);

    });

}


// ========================================
// 9. СОЗДАНИЕ КАРТОЧКИ МЕСТА
// ========================================

function createPlaceCard(place) {

    const card = document.createElement("article");

    card.className = "place-card";


    // Кнопка открытия карточки
    const openButton = document.createElement("button");

    openButton.type = "button";
    openButton.className = "place-card-main";

    openButton.setAttribute(
        "aria-label",
        `Открыть карточку: ${place.name}`
    );


    // Фотография
    const photoBox = document.createElement("div");

    photoBox.className = "place-photo";

    const image = document.createElement("img");

    image.src = place.photo;
    image.alt = place.name;
    image.loading = "lazy";

    image.addEventListener("error", () => {

        image.remove();

        photoBox.classList.add("photo-fallback");

    });

    photoBox.appendChild(image);


    // Информация о достопримечательности
    const content = document.createElement("div");

    content.className = "place-card-content";


    const category = document.createElement("span");

    category.className = "place-category";
    category.textContent = place.categoryLabel;


    const title = document.createElement("h3");

    title.textContent = place.name;


    const description = document.createElement("p");

    description.className = "place-card-description";
    description.textContent = place.description;


    const distance = document.createElement("div");

    distance.className = "place-card-distance";


    if (hasUserLocation) {

        const km = getDistance(
            userLat,
            userLon,
            place.latitude,
            place.longitude
        );

        distance.textContent = `${km.toFixed(1)} км от вас`;

    } else {

        distance.textContent = "Башкортостан";

    }


    content.append(
        category,
        title,
        description,
        distance
    );


    openButton.append(
        photoBox,
        content
    );


    // Открываем подробности
    openButton.addEventListener("click", () => {

        openPlaceDetails(place);

    });


    // Кнопка добавления в избранное
    const favoriteButton = document.createElement("button");

    favoriteButton.type = "button";
    favoriteButton.className = "favorite-button";

    favoriteButton.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>
        </svg>
    `;


    const isFavorite = favoriteIds.has(place.id);

    favoriteButton.classList.toggle(
        "active",
        isFavorite
    );

    favoriteButton.setAttribute(
        "aria-pressed",
        String(isFavorite)
    );


    favoriteButton.addEventListener("click", () => {

        toggleFavorite(place.id);

    });


    card.append(
        openButton,
        favoriteButton
    );

    return card;

}


// ========================================
// 10. ГЛАВНАЯ: ПОПУЛЯРНЫЕ МЕСТА
// ========================================

function renderPlaces() {

    const query = searchInput.value
        .trim()
        .toLowerCase();


    // Если есть поиск, ищем по всему каталогу.
    // Если поиска нет, показываем популярные места.
    const sourcePlaces = query
        ? allPlaces
        : allPlaces.filter(place => place.isPopular);


    const filteredPlaces = sourcePlaces.filter(place => {

        const searchText = [
            place.name,
            place.description,
            place.categoryLabel
        ].join(" ").toLowerCase();

        return searchText.includes(query);

    });


    // Сортируем популярные места по заданному порядку.
    filteredPlaces.sort((a, b) => {

        return (a.popularRank ?? 999) -
               (b.popularRank ?? 999);

    });


    popularPlaces.replaceChildren();


    placesHeading.textContent = query
        ? "Результаты поиска"
        : "Популярные места";


    // На главной показываем максимум шесть карточек.
    const displayedPlaces = filteredPlaces.slice(0, 6);


    if (displayedPlaces.length === 0) {

        placesEmpty.hidden = false;
        updatePopularCarouselButtons();
        return;

    }


    placesEmpty.hidden = true;


    displayedPlaces.forEach(place => {

        const card = createPlaceCard(place);

        popularPlaces.appendChild(card);

    });

    updatePopularCarouselButtons();

}


// ========================================
// 11. ОТКРЫТИЕ ПОДРОБНОЙ КАРТОЧКИ
// ========================================

function openPlaceDetails(place) {

    dialogImage.src = place.photo;
    dialogImage.alt = place.name;

    dialogCategory.textContent = place.categoryLabel;

    dialogTitle.textContent = place.name;

    dialogDescription.textContent = place.description;


    if (hasUserLocation) {

        const distance = getDistance(
            userLat,
            userLon,
            place.latitude,
            place.longitude
        );

        dialogDistance.textContent =
            `Расстояние по прямой: ${distance.toFixed(1)} км`;

    } else {

        dialogDistance.textContent =
            "Геопозиция не указана.";

    }


    // Информация об авторе фотографии
    const sourceLink = document.createElement("a");

    sourceLink.href = place.photoPage;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";

    sourceLink.textContent = place.photoCredit;


    const licenseLink = document.createElement("a");

    licenseLink.href = place.licenseUrl;
    licenseLink.target = "_blank";
    licenseLink.rel = "noopener noreferrer";

    licenseLink.textContent = place.photoLicense;


    dialogPhotoCredit.replaceChildren(

        document.createTextNode("Фото: "),
        sourceLink,
        document.createTextNode(" · "),

        licenseLink

    );


    placeDialog.showModal();

}


// Закрытие карточки
closeDialogButton.addEventListener("click", () => {

    placeDialog.close();

});


placeDialog.addEventListener("click", event => {

    if (event.target === placeDialog) {

        placeDialog.close();

    }

});


// ========================================
// 12. КАТАЛОГ ВСЕХ МЕСТ
// ========================================

function renderCatalog() {

    const query = catalogSearchInput.value
        .trim()
        .toLowerCase();

    const selectedCategory = catalogCategoryFilter.value;


    // Фильтрация по категории и поисковому запросу
    let filteredPlaces = allPlaces.filter(place => {

        const matchesCategory =
            selectedCategory === "all" ||
            place.category === selectedCategory;


        const searchText = [
            place.name,
            place.description,
            place.categoryLabel
        ].join(" ").toLowerCase();


        const matchesSearch = searchText.includes(query);


        return matchesCategory && matchesSearch;

    });


    // Сортировка
    const sortMode = catalogSort.value;


    if (sortMode === "name") {

        filteredPlaces.sort((a, b) => {

            return a.name.localeCompare(b.name, "ru");

        });

    } else if (sortMode === "nearest" && hasUserLocation) {

        filteredPlaces.sort((a, b) => {

            const distanceA = getDistance(
                userLat,
                userLon,
                a.latitude,
                a.longitude
            );

            const distanceB = getDistance(
                userLat,
                userLon,
                b.latitude,
                b.longitude
            );

            return distanceA - distanceB;

        });

    } else {

        filteredPlaces.sort((a, b) => {

            return (a.popularRank ?? 999) -
                   (b.popularRank ?? 999);

        });

    }


    // Очищаем старые результаты
    catalogGrid.replaceChildren();


    catalogResultsCount.textContent =
        `Найдено мест: ${filteredPlaces.length}`;


    // Если ничего не найдено
    catalogEmpty.hidden = filteredPlaces.length !== 0;

    catalogGrid.hidden = filteredPlaces.length === 0;


    // Создаём карточки
    filteredPlaces.forEach(place => {

        const card = createPlaceCard(place);

        catalogGrid.appendChild(card);

    });

}


// ========================================
// 13. ОТКРЫТИЕ КАТАЛОГА
// ========================================

function openCatalog(category = "all", showFilters = false) {

    catalogCategoryFilter.value = category;

    catalogSearchInput.value = searchInput.value.trim();

    catalogSort.value = "popular";

    catalogFilters.hidden = !showFilters;

    filtersToggleButton.setAttribute(
        "aria-expanded",
        String(showFilters)
    );

    switchPage("catalog");

}


// ========================================
// 14. ИЗБРАННОЕ
// ========================================

function renderFavorites() {

    favoritesGrid.replaceChildren();


    const favoritePlaces = allPlaces.filter(place => {

        return favoriteIds.has(place.id);

    });


    favoritesEmpty.hidden = favoritePlaces.length > 0;

    favoritesGrid.hidden = favoritePlaces.length === 0;


    favoritePlaces.forEach(place => {

        const card = createPlaceCard(place);

        favoritesGrid.appendChild(card);

    });

}


// ========================================
// 15. ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ
// ========================================

function switchPage(pageName) {

    currentPage = pageName;


    const pages = {

        home: homeView,

        catalog: catalogView,

        map: mapView,

        favorites: favoritesView,

        profile: profileView

    };


    Object.entries(pages).forEach(([name, element]) => {

        const isActive = name === pageName;

        element.hidden = !isActive;

        element.classList.toggle(
            "active",
            isActive
        );

    });


    // Каталог относится к главному разделу.
    const activeTab = pageName === "catalog"
        ? "home"
        : pageName;


    document.querySelectorAll(".nav-item").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.tab === activeTab
        );

    });


    if (pageName === "favorites") {

        renderFavorites();

    }


    if (pageName === "catalog") {

        renderCatalog();

    }


    if (pageName === "map") {

        updateRouteCarouselButtons();

    }


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


// Обработчики нижней навигации
document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", () => {

        switchPage(button.dataset.tab);

    });

});


// ========================================
// 16. ПОИСК НА ГЛАВНОЙ
// ========================================

searchInput.addEventListener("input", () => {

    renderPlaces();

    document.querySelector(".hero-search").classList.toggle(

        "has-value",

        searchInput.value.length > 0

    );

});


// Очистка поиска
clearSearchButton.addEventListener("click", () => {

    searchInput.value = "";

    renderPlaces();

    document.querySelector(".hero-search").classList.remove(
        "has-value"
    );

});


// ========================================
// 17. КНОПКИ "ВСЕ"
// ========================================

// Все популярные места
popularAllButton.addEventListener("click", () => {

    openCatalog("all", false);

});


// Все категории
allCategoriesButton.addEventListener("click", () => {

    openCatalog("all", true);

});


// Возврат на главную
catalogBackButton.addEventListener("click", () => {

    switchPage("home");

});


// ========================================
// 18. ФИЛЬТРЫ КАТАЛОГА
// ========================================

// Открываем и закрываем панель фильтров
filtersToggleButton.addEventListener("click", () => {

    catalogFilters.hidden = !catalogFilters.hidden;

    filtersToggleButton.setAttribute(
        "aria-expanded",
        String(!catalogFilters.hidden)
    );

});


// Фильтрация по категории
catalogCategoryFilter.addEventListener("change", () => {

    renderCatalog();

});


// Сортировка
catalogSort.addEventListener("change", () => {

    renderCatalog();

});


// Поиск внутри каталога
catalogSearchInput.addEventListener("input", () => {

    renderCatalog();

});


// Сброс всех фильтров
resetCatalogFilters.addEventListener("click", () => {

    catalogCategoryFilter.value = "all";

    catalogSort.value = "popular";

    catalogSearchInput.value = "";

    renderCatalog();

});


// ========================================
// 19. ПОСТРОЕНИЕ МАРШРУТОВ ЧЕРЕЗ КАРТЫ
// ========================================

// Заполняем список мест, у которых есть координаты.
function populateRouteDestinations() {

    if (!routeDestinationSelect) {
        return;
    }

    routeDestinationSelect.replaceChildren(
        new Option("Выберите место назначения", "")
    );

    const destinations = allPlaces
        .filter(place =>
            Number.isFinite(Number(place.latitude)) &&
            Number.isFinite(Number(place.longitude)) &&
            Number(place.latitude) >= -90 &&
            Number(place.latitude) <= 90 &&
            Number(place.longitude) >= -180 &&
            Number(place.longitude) <= 180
        )
        .sort((a, b) => a.name.localeCompare(b.name, "ru"));

    destinations.forEach(place => {

        const option = new Option(
            `${place.name} · ${place.categoryLabel || "Место"}`,
            String(place.id)
        );

        routeDestinationSelect.add(option);

    });

    updateRouteProviderAvailability();

}


// Кнопки карт недоступны, пока не выбрано место назначения.
function updateRouteProviderAvailability() {

    if (!routeProviders || !routeDestinationSelect) {
        return;
    }

    const canBuildRoute =
        hasUserLocation &&
        routeDestinationSelect.value !== "";

    routeProviders.querySelectorAll(".route-provider-card").forEach(button => {
        button.disabled = !canBuildRoute;
    });

    if (!hasUserLocation) {
        routeStatus.textContent = "Сначала разрешите доступ к геопозиции.";
    } else if (!routeDestinationSelect.value) {
        routeStatus.textContent = "Сначала выберите место назначения.";
    } else {
        routeStatus.textContent = "Маршрут готов к открытию.";
    }

}


// Формируем ссылку для выбранного картографического сервиса.
function buildRouteUrl(provider, destination) {

    const origin = `${userLat},${userLon}`;
    const target = `${destination.latitude},${destination.longitude}`;

    if (provider === "2gis") {
        // В URL 2ГИС координаты передаются в порядке долгота, широта.
        return `https://2gis.ru/directions/tab/car/points/${userLon},${userLat}|${destination.longitude},${destination.latitude}`;
    }

    if (provider === "yandex") {
        const params = new URLSearchParams({
            rtext: `${origin}~${target}`,
            rtt: "auto"
        });

        return `https://yandex.ru/maps/?${params.toString()}`;
    }

    if (provider === "google") {
        const params = new URLSearchParams({
            api: "1",
            origin,
            destination: target,
            travelmode: "driving"
        });

        return `https://www.google.com/maps/dir/?${params.toString()}`;
    }

    return null;

}


function openRouteInProvider(provider) {

    if (!hasUserLocation) {
        routeStatus.textContent = "Для построения маршрута сначала разрешите геолокацию.";
        return;
    }

    const destination = allPlaces.find(
        place => String(place.id) === routeDestinationSelect.value
    );

    if (!destination) {
        routeStatus.textContent = "Сначала выберите место назначения.";
        return;
    }

    const routeUrl = buildRouteUrl(provider, destination);

    if (!routeUrl) {
        routeStatus.textContent = "Не удалось подготовить ссылку на маршрут.";
        return;
    }

    // Telegram открывает внешнюю ссылку; в обычном браузере — новая вкладка.
    if (telegramApp && typeof telegramApp.openLink === "function") {
        telegramApp.openLink(routeUrl);
    } else {
        window.open(routeUrl, "_blank", "noopener,noreferrer");
    }

}


routeDestinationSelect.addEventListener("change", () => {
    updateRouteProviderAvailability();
});

document.querySelectorAll(".route-provider-card").forEach(button => {

    button.addEventListener("click", () => {
        openRouteInProvider(button.dataset.provider);
    });

});


// Стрелки карусели сервисов карт.
function updateRouteCarouselButtons() {

    if (!routeProviders || !routePrevButton || !routeNextButton) {
        return;
    }

    const maxScrollLeft = Math.max(
        0,
        routeProviders.scrollWidth - routeProviders.clientWidth
    );

    routePrevButton.disabled = routeProviders.scrollLeft <= 2;

    routeNextButton.disabled =
        maxScrollLeft <= 2 ||
        routeProviders.scrollLeft >= maxScrollLeft - 2;

}


function scrollRouteCarousel(direction) {

    const firstCard = routeProviders.querySelector(".route-provider-card");

    if (!firstCard) {
        updateRouteCarouselButtons();
        return;
    }

    const cardWidth = firstCard.getBoundingClientRect().width;
    const styles = window.getComputedStyle(routeProviders);
    const gap =
        Number.parseFloat(styles.columnGap) ||
        Number.parseFloat(styles.gap) ||
        0;

    routeProviders.scrollBy({
        left: direction * (cardWidth + gap),
        behavior: "smooth"
    });

}


routePrevButton.addEventListener("click", () => scrollRouteCarousel(-1));
routeNextButton.addEventListener("click", () => scrollRouteCarousel(1));
routeProviders.addEventListener("scroll", updateRouteCarouselButtons, { passive: true });
window.addEventListener("resize", updateRouteCarouselButtons);


// Колёсико мыши и горизонтальный тачпад прокручивают карусель сервисов.
routeProviders.addEventListener("wheel", event => {

    if (event.ctrlKey) {
        return;
    }

    if (
        !(event.target instanceof Element) ||
        !event.target.closest(".route-provider-card")
    ) {
        return;
    }

    let delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : -event.deltaY;

    if (event.deltaMode === 1) {
        delta *= 16;
    } else if (event.deltaMode === 2) {
        delta *= routeProviders.clientWidth;
    }

    // Небольшое ускорение для обычного колёсика мыши.
    delta *= 4;

    if (delta === 0) {
        return;
    }

    const maxScrollLeft = Math.max(
        0,
        routeProviders.scrollWidth - routeProviders.clientWidth
    );

    const currentScroll = routeProviders.scrollLeft;
    const nextScroll = Math.max(
        0,
        Math.min(maxScrollLeft, currentScroll + delta)
    );

    if (nextScroll === currentScroll) {
        return;
    }

    event.preventDefault();
    routeProviders.scrollLeft = nextScroll;

}, { passive: false });


updateRouteCarouselButtons();


// ========================================
// 20. ЗАГРУЗКА МЕСТ ИЗ JSON
// ========================================

async function loadPlaces() {

    try {

        const response = await fetch("./data/places.json");


        if (!response.ok) {

            throw new Error(
                "Не удалось загрузить список достопримечательностей."
            );

        }


        allPlaces = await response.json();


        if (!Array.isArray(allPlaces)) {

            throw new Error(
                "Неверный формат файла places.json."
            );

        }


        // Заполняем список мест для построения маршрута.
        populateRouteDestinations();


        // Выбираем главное изображение
        const heroPlace = allPlaces.find(place => place.isHero)
            || allPlaces[0];


        if (heroPlace && heroPlace.photo) {

            heroImage.src = heroPlace.photo;

        }


        // Если главное изображение не загрузилось
        heroImage.addEventListener("error", () => {

            heroImage.removeAttribute("src");

        });


        // Первоначальное отображение
        renderCategories();

        renderPlaces();

        renderCatalog();

        renderFavorites();

        updatePopularCarouselButtons();


    } catch (error) {

        console.error(
            "Ошибка загрузки приложения:",
            error
        );


        popularPlaces.textContent =
            "Не удалось загрузить список достопримечательностей.";

    }

}


// ========================================
// 20. ЗАПУСК ПРИЛОЖЕНИЯ
// ========================================

loadPlaces();


// =====================================================================
// ВОССТАНОВЛЕННЫЕ ФУНКЦИИ: ОТДЕЛЬНАЯ СТРАНИЦА МЕСТА, ОТЗЫВЫ И ПРОФИЛЬ
// Профиль и отзывы намеренно остаются локальными (localStorage).
// =====================================================================

let restoreDetailReturnPage = "home";
let restoreCurrentDetailPlaceId = null;
let restoreProfileSettings = {};
let restoreRouteFavoritesOnly = false;

const restoreTelegramUser = telegramApp?.initDataUnsafe?.user || null;
const restoreProfileOwnerKey = restoreTelegramUser?.id
    ? String(restoreTelegramUser.id)
    : "guest";
const restoreProfileStorageKey = `bashkortostanProfile_${restoreProfileOwnerKey}`;

function restoreReadProfileSettings() {
    try {
        const value = JSON.parse(localStorage.getItem(restoreProfileStorageKey) || "{}");
        return value && typeof value === "object" ? value : {};
    } catch (error) {
        console.warn("Не удалось прочитать профиль:", error);
        return {};
    }
}
restoreProfileSettings = restoreReadProfileSettings();

function restoreProfileName() {
    const custom = String(restoreProfileSettings.displayName || "").trim();
    if (custom) return custom;
    if (!restoreTelegramUser) return "Гость";
    return [restoreTelegramUser.first_name, restoreTelegramUser.last_name].filter(Boolean).join(" ") || "Пользователь Telegram";
}

function restoreInitials(value) {
    return String(value || "Гость").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toLocaleUpperCase("ru") || "Г";
}

function restoreReadReviewStore() {
    try {
        const value = JSON.parse(localStorage.getItem("bashkortostanReviews") || "{}");
        return value && typeof value === "object" ? value : {};
    } catch (error) {
        console.warn("Не удалось прочитать отзывы:", error);
        return {};
    }
}

function restoreMyReviewCount() {
    const store = restoreReadReviewStore();
    return Object.values(store).reduce((total, list) => {
        if (!Array.isArray(list)) return total;
        return total + list.filter(review => review && review.authorKey === restoreProfileOwnerKey).length;
    }, 0);
}

function renderProfile() {
    const name = restoreProfileName();
    const nameNode = document.getElementById("profileName");
    const usernameNode = document.getElementById("profileUsername");
    const statusNode = document.getElementById("profileConnectionStatus");
    const avatar = document.getElementById("profileAvatar");
    const fallback = document.getElementById("profileAvatarFallback");
    const favoritesCount = document.getElementById("profileFavoritesCount");
    const reviewsCountNode = document.getElementById("profileReviewsCount");
    const placesCount = document.getElementById("profilePlacesCount");
    const nameInput = document.getElementById("profileDisplayNameInput");
    if (!nameNode) return;

    nameNode.textContent = name;
    usernameNode.textContent = restoreTelegramUser?.username
        ? `@${restoreTelegramUser.username}`
        : restoreTelegramUser ? "Аккаунт Telegram" : "Гостевой просмотр — открой Mini App через Telegram";
    statusNode.textContent = restoreTelegramUser ? "Данные Telegram получены" : "Гостевой режим";
    statusNode.classList.toggle("is-connected", Boolean(restoreTelegramUser));
    favoritesCount.textContent = String(favoriteIds.size);
    reviewsCountNode.textContent = String(restoreMyReviewCount());
    placesCount.textContent = String(allPlaces.length);
    nameInput.value = String(restoreProfileSettings.displayName || "");

    const photo = typeof restoreTelegramUser?.photo_url === "string" ? restoreTelegramUser.photo_url : "";
    if (photo) {
        avatar.src = photo;
        avatar.hidden = false;
        fallback.hidden = true;
    } else {
        avatar.removeAttribute("src");
        avatar.hidden = true;
        fallback.hidden = false;
    }
    fallback.textContent = restoreInitials(name);
}

function restoreRenderReviews(placeId) {
    const store = restoreReadReviewStore();
    const reviews = Array.isArray(store[placeId]) ? store[placeId] : [];
    const count = document.getElementById("reviewsCount");
    const empty = document.getElementById("reviewsEmpty");
    const list = document.getElementById("reviewsList");
    count.textContent = String(reviews.length);
    empty.hidden = reviews.length > 0;
    list.replaceChildren();

    reviews.forEach((review, index) => {
        const card = document.createElement("article");
        card.className = "review-card";
        const header = document.createElement("div");
        header.className = "review-card-header";
        const author = document.createElement("strong");
        author.textContent = review.author || "Гость";
        const date = document.createElement("span");
        date.textContent = review.date || "";
        header.append(author, date);

        if (review.authorKey === restoreProfileOwnerKey) {
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "review-delete-button";
            remove.textContent = "Удалить";
            remove.addEventListener("click", () => {
                if (!window.confirm("Удалить свой отзыв?")) return;
                const fresh = restoreReadReviewStore();
                if (!Array.isArray(fresh[placeId])) return;
                const target = fresh[placeId][index];
                if (!target || target.authorKey !== restoreProfileOwnerKey) return;
                fresh[placeId].splice(index, 1);
                try {
                    localStorage.setItem("bashkortostanReviews", JSON.stringify(fresh));
                    restoreRenderReviews(placeId);
                    renderProfile();
                } catch (error) {
                    window.alert("Не удалось удалить отзыв из локального хранилища.");
                }
            });
            header.appendChild(remove);
        }

        const body = document.createElement("p");
        body.textContent = review.text || "";
        card.append(header, body);
        list.appendChild(card);
    });
}

function restoreAddReview(event) {
    event.preventDefault();
    if (!restoreCurrentDetailPlaceId) return;
    const input = document.getElementById("reviewTextInput");
    const value = input.value.trim();
    if (value.length < 5 || value.length > 500) {
        input.setCustomValidity("Отзыв должен содержать от 5 до 500 символов.");
        input.reportValidity();
        input.setCustomValidity("");
        return;
    }
    const store = restoreReadReviewStore();
    if (!Array.isArray(store[restoreCurrentDetailPlaceId])) store[restoreCurrentDetailPlaceId] = [];
    store[restoreCurrentDetailPlaceId].unshift({
        author: restoreProfileName(),
        authorKey: restoreProfileOwnerKey,
        text: value,
        date: new Date().toLocaleDateString("ru-RU")
    });
    try {
        localStorage.setItem("bashkortostanReviews", JSON.stringify(store));
        input.value = "";
        restoreRenderReviews(restoreCurrentDetailPlaceId);
        renderProfile();
    } catch (error) {
        window.alert("Не удалось сохранить отзыв на этом устройстве. Возможно, хранилище переполнено.");
    }
}

function restoreAppendTag(parent, value) {
    if (!value) return;
    const tag = document.createElement("span");
    tag.className = "detail-tag";
    tag.textContent = String(value);
    parent.appendChild(tag);
}

function openPlaceDetails(place) {
    if (!place) return;
    restoreDetailReturnPage = currentPage === "details" ? restoreDetailReturnPage : currentPage;
    restoreCurrentDetailPlaceId = String(place.id);

    const image = document.getElementById("detailImage");
    const placeholder = document.getElementById("detailPhotoPlaceholder");
    image.hidden = false;
    placeholder.hidden = true;
    image.src = place.photo || "";
    image.alt = place.name || "Фотография места";
    document.getElementById("detailCategory").textContent = place.categoryLabel || "Место";
    document.getElementById("detailTitle").textContent = place.name || "Без названия";
    document.getElementById("detailDescription").textContent = place.description || "Описание пока не добавлено.";

    const distanceNode = document.getElementById("detailDistanceInfo");
    if (hasUserLocation && Number.isFinite(Number(place.latitude)) && Number.isFinite(Number(place.longitude))) {
        const distance = getDistance(userLat, userLon, Number(place.latitude), Number(place.longitude));
        distanceNode.textContent = `≈ ${distance.toFixed(1)} км по прямой`;
    } else {
        distanceNode.textContent = "";
    }
    document.getElementById("detailRatingInfo").textContent = "Средний рейтинг пока не рассчитывается: общей базы оценок нет.";
    document.getElementById("detailDistrict").textContent = place.district || "Не указано";
    document.getElementById("detailCost").textContent = place.priceLevel || "Уточняется";
    document.getElementById("detailAddress").textContent = place.address || "Адрес не указан";
    const website = document.getElementById("detailWebsite");
    website.replaceChildren();
    if (place.website) {
        const link = document.createElement("a");
        link.href = place.website;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Открыть сайт";
        website.appendChild(link);
    } else {
        website.textContent = "Не указан";
    }
    document.getElementById("detailVisitNote").textContent = place.visitNote || "Перед поездкой проверь актуальные условия посещения.";

    const tags = document.getElementById("detailSummaryTags");
    tags.replaceChildren();
    restoreAppendTag(tags, place.categoryLabel);
    (Array.isArray(place.tags) ? place.tags : []).forEach(tag => restoreAppendTag(tags, tag));

    const credit = document.getElementById("detailPhotoCredit");
    credit.replaceChildren();
    if (place.photoCredit) {
        credit.appendChild(document.createTextNode("Фото: "));
        if (place.photoPage) {
            const source = document.createElement("a");
            source.href = place.photoPage;
            source.target = "_blank";
            source.rel = "noopener noreferrer";
            source.textContent = place.photoCredit;
            credit.appendChild(source);
        } else {
            credit.appendChild(document.createTextNode(place.photoCredit));
        }
        if (place.photoLicense) {
            credit.appendChild(document.createTextNode(` · ${place.photoLicense}`));
            if (place.licenseUrl) {
                const license = document.createElement("a");
                license.href = place.licenseUrl;
                license.target = "_blank";
                license.rel = "noopener noreferrer";
                license.textContent = "Условия лицензии";
                credit.appendChild(document.createTextNode(" ("));
                credit.appendChild(license);
                credit.appendChild(document.createTextNode(")"));
            }
        }
    } else {
        credit.textContent = "Источник фотографии не указан.";
    }

    document.getElementById("reviewTextInput").value = "";
    restoreRenderReviews(restoreCurrentDetailPlaceId);
    switchPage("details");
}

// Расширяем стандартное переключение страниц отдельной страницей подробностей.
function switchPage(pageName) {
    const pages = { home: homeView, catalog: catalogView, details: document.getElementById("placeDetailsView"), map: mapView, favorites: favoritesView, profile: profileView };
    if (!pages[pageName]) pageName = "home";
    currentPage = pageName;
    Object.entries(pages).forEach(([name, element]) => {
        const active = name === pageName;
        element.hidden = !active;
        element.classList.toggle("active", active);
    });
    const activeTab = pageName === "catalog" || pageName === "details"
        ? (pageName === "details" && restoreDetailReturnPage === "favorites" ? "favorites" : "home")
        : pageName;
    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle("active", button.dataset.tab === activeTab);
    });
    if (pageName === "favorites") renderFavorites();
    if (pageName === "catalog") renderCatalog();
    if (pageName === "profile") renderProfile();
    if (pageName === "map") { updateRouteCarouselButtons(); restoreRenderRouteDestinationCards(); }
    window.scrollTo({ top: 0, behavior: "smooth" });
}


// ========================================
// УМНЫЕ ФИЛЬТРЫ КАТАЛОГА
// ========================================

const restoreCatalogDistrict = document.createElement("select");
restoreCatalogDistrict.id = "restoreCatalogDistrict";
restoreCatalogDistrict.innerHTML = '<option value="all">Все районы</option>';

const restoreCatalogTag = document.createElement("select");
restoreCatalogTag.id = "restoreCatalogTag";

const restoreCatalogPopularity = document.createElement("select");
restoreCatalogPopularity.id = "restoreCatalogPopularity";
restoreCatalogPopularity.innerHTML =
    '<option value="all">Все места</option><option value="popular">Популярные</option><option value="other">Остальные места</option>';

const restoreCatalogDistance = document.createElement("select");
restoreCatalogDistance.id = "restoreCatalogDistance";
restoreCatalogDistance.innerHTML =
    '<option value="all">Любое расстояние</option><option value="under30">До 30 км</option><option value="30to100">30–100 км</option><option value="over100">Более 100 км</option>';

const restoreFilterFields = document.querySelector("#catalogFilters");

let restoreDistrictWrapper = null;
let restorePopularityWrapper = null;

if (restoreFilterFields && !document.getElementById(restoreCatalogDistrict.id)) {

    const makeField = (label, select) => {
        const wrapper = document.createElement("div");
        wrapper.className = "filter-field";

        const title = document.createElement("label");
        title.textContent = label;
        title.htmlFor = select.id;

        wrapper.append(title, select);
        restoreFilterFields.appendChild(wrapper);

        return wrapper;
    };

    restoreDistrictWrapper = makeField("Район", restoreCatalogDistrict);
    makeField("Интерес", restoreCatalogTag);
    restorePopularityWrapper = makeField("Популярность", restoreCatalogPopularity);
    makeField("Расстояние", restoreCatalogDistance);
}

// Районы пока заполнены не у всех мест.
// Популярность оставляем в сортировке, без отдельного фильтра.
if (restoreDistrictWrapper) restoreDistrictWrapper.hidden = true;
if (restorePopularityWrapper) restorePopularityWrapper.hidden = true;

restoreCatalogDistrict.value = "all";
restoreCatalogPopularity.value = "all";

// Семь объединённых направлений вместо 48 отдельных тегов.
const restoreInterestGroups = [
    {
        value: "nature",
        label: "Природа и горы",
        tags: [
            "природа", "горы", "скалы", "лес", "поход",
            "панорама", "виды", "экотуризм", "экотропа",
            "экология", "памятник природы", "заповедник",
            "природный парк"
        ],
        categories: ["reserves"]
    },
    {
        value: "water",
        label: "Озёра и водопады",
        tags: [
            "озеро", "вода", "водопад", "водохранилище",
            "источник", "река", "пляж"
        ],
        categories: ["lakes", "waterfalls"]
    },
    {
        value: "history",
        label: "История и архитектура",
        tags: [
            "история", "архитектура", "наследие",
            "памятник", "монумент", "мемориал",
            "военная история"
        ],
        categories: ["monuments"]
    },
    {
        value: "culture",
        label: "Культура и музеи",
        tags: [
            "культура", "музей", "литература",
            "музыка", "наскальная живопись"
        ],
        categories: ["museums"]
    },
    {
        value: "walks",
        label: "Парки и прогулки",
        tags: ["парк", "прогулка", "фонтан", "символ Уфы"],
        categories: ["parks"]
    },
    {
        value: "food",
        label: "Еда и кафе",
        tags: ["еда", "кафе"],
        categories: ["restaurants"]
    },
    {
        value: "geology",
        label: "Пещеры и геология",
        tags: [
            "пещера", "спелеология", "геология",
            "карст", "гипс", "лёд", "шихан"
        ],
        categories: ["caves"]
    }
];

const restoreInterestMap = new Map(
    restoreInterestGroups.map(group => [group.value, group])
);

// Подсказка пользователю.
const restoreSmartFilterMessage = document.createElement("p");
restoreSmartFilterMessage.className = "filter-hint";
restoreSmartFilterMessage.setAttribute("role", "status");
restoreSmartFilterMessage.hidden = true;

if (restoreFilterFields && resetCatalogFilters) {
    restoreFilterFields.insertBefore(
        restoreSmartFilterMessage,
        resetCatalogFilters
    );
}

// Проверяем, относится ли место к выбранному интересу.
function restoreMatchesInterest(place, interest) {

    if (interest === "all") return true;

    const group = restoreInterestMap.get(interest);

    if (!group) return true;

    const tags = Array.isArray(place.tags) ? place.tags : [];

    return group.tags.some(tag => tags.includes(tag))
        || group.categories.includes(place.category);
}

// Получаем места с учётом всех активных фильтров.
// excludedFacet позволяет проверить варианты одного фильтра,
// не учитывая его текущее значение.
function restoreGetCatalogMatches(excludedFacet = "") {

    const category = catalogCategoryFilter.value;
    const interest = restoreCatalogTag.value;
    const distanceMode = restoreCatalogDistance.value;

    const query = catalogSearchInput.value
        .trim()
        .toLocaleLowerCase("ru");

    return allPlaces.filter(place => {

        if (
            excludedFacet !== "category" &&
            category !== "all" &&
            place.category !== category
        ) {
            return false;
        }

        if (
            excludedFacet !== "interest" &&
            interest !== "all" &&
            !restoreMatchesInterest(place, interest)
        ) {
            return false;
        }

        if (excludedFacet !== "distance" && distanceMode !== "all") {

            if (!hasUserLocation) return false;

            const distance = getDistance(
                userLat,
                userLon,
                Number(place.latitude),
                Number(place.longitude)
            );

            if (!Number.isFinite(distance)) return false;

            if (distanceMode === "under30" && distance > 30) return false;

            if (
                distanceMode === "30to100" &&
                (distance <= 30 || distance > 100)
            ) {
                return false;
            }

            if (distanceMode === "over100" && distance <= 100) {
                return false;
            }
        }

        if (query) {

            const searchable = [
                place.name,
                place.description,
                place.categoryLabel,
                place.district,
                ...(place.tags || [])
            ].join(" ").toLocaleLowerCase("ru");

            if (!searchable.includes(query)) return false;
        }

        return true;
    });
}

// Считаем количество мест для отдельного варианта фильтра.
function restoreGetCatalogFacetCount(facet, value) {

    const candidates = restoreGetCatalogMatches(facet);

    if (value === "all") return candidates.length;

    if (facet === "category") {
        return candidates.filter(place => place.category === value).length;
    }

    if (facet === "interest") {
        return candidates.filter(
            place => restoreMatchesInterest(place, value)
        ).length;
    }

    if (facet === "distance") {

        if (!hasUserLocation) return 0;

        return candidates.filter(place => {

            const distance = getDistance(
                userLat,
                userLon,
                Number(place.latitude),
                Number(place.longitude)
            );

            if (!Number.isFinite(distance)) return false;

            if (value === "under30") return distance <= 30;

            if (value === "30to100") {
                return distance > 30 && distance <= 100;
            }

            if (value === "over100") return distance > 100;

            return true;
        }).length;
    }

    return candidates.length;
}

// Показываем количество мест и отключаем пустые варианты.
function restoreUpdateCatalogFilterCounts() {

    const fields = [
        { select: catalogCategoryFilter, facet: "category" },
        { select: restoreCatalogTag, facet: "interest" },
        { select: restoreCatalogDistance, facet: "distance" }
    ];

    fields.forEach(({ select, facet }) => {

        Array.from(select.options).forEach(option => {

            if (!option.dataset.baseLabel) {
                option.dataset.baseLabel =
                    option.textContent.replace(/\s+\(\d+\)$/, "");
            }

            const count = restoreGetCatalogFacetCount(
                facet,
                option.value
            );

            option.textContent =
                `${option.dataset.baseLabel} (${count})`;

            option.disabled =
                option.value !== "all" &&
                count === 0 &&
                option.value !== select.value;
        });
    });
}

// Заполняем список интересов.
function restoreFillCatalogFilters() {

    if (!allPlaces.length) return;

    const previousInterest = restoreCatalogTag.value;

    restoreCatalogTag.replaceChildren(
        new Option("Все направления", "all")
    );

    restoreInterestGroups.forEach(group => {

        restoreCatalogTag.add(
            new Option(group.label, group.value)
        );

    });

    restoreCatalogTag.value =
        restoreInterestMap.has(previousInterest)
            ? previousInterest
            : "all";

    restoreUpdateCatalogFilterCounts();
}

// Обновлённое отображение каталога.
function renderCatalog() {

    if (!allPlaces.length) return;

    restoreUpdateCatalogFilterCounts();

    let results = restoreGetCatalogMatches();

    // Сортировка не исключает места, а только меняет их порядок.
    if (catalogSort.value === "name") {

        results.sort((a, b) =>
            a.name.localeCompare(b.name, "ru")
        );

    } else if (catalogSort.value === "nearest" && hasUserLocation) {

        results.sort((a, b) =>
            getDistance(
                userLat, userLon,
                Number(a.latitude), Number(a.longitude)
            ) -
            getDistance(
                userLat, userLon,
                Number(b.latitude), Number(b.longitude)
            )
        );

    } else {

        results.sort((a, b) =>
            (a.popularRank ?? 999) -
            (b.popularRank ?? 999)
        );
    }

    catalogGrid.replaceChildren();

    catalogResultsCount.textContent =
        `Найдено мест: ${results.length} из ${allPlaces.length}`;

    catalogEmpty.hidden = results.length !== 0;
    catalogGrid.hidden = results.length === 0;

    results.forEach(place => {
        catalogGrid.appendChild(createPlaceCard(place));
    });
}


// Фильтры и действия профиля.
document.getElementById("detailBackButton").addEventListener("click", () => switchPage(restoreDetailReturnPage || "home"));
document.getElementById("detailImage").addEventListener("error", () => {
    document.getElementById("detailImage").hidden = true;
    document.getElementById("detailPhotoPlaceholder").hidden = false;
});
document.getElementById("routeFromDetailButton").addEventListener("click", () => {
    const id = String(restoreCurrentDetailPlaceId || "");
    const select = document.getElementById("routeDestinationSelect");
    if (select && id) {
        select.value = id;
        select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    switchPage("map");
    restoreRenderRouteDestinationCards();
});
document.getElementById("reviewForm").addEventListener("submit", restoreAddReview);
document.getElementById("profileAvatar").addEventListener("error", () => {
    document.getElementById("profileAvatar").hidden = true;
    document.getElementById("profileAvatarFallback").hidden = false;
});
document.getElementById("profileForm").addEventListener("submit", event => {
    event.preventDefault();
    const value = document.getElementById("profileDisplayNameInput").value.trim();
    if (value.length > 32) return;
    restoreProfileSettings.displayName = value;
    try {
        localStorage.setItem(restoreProfileStorageKey, JSON.stringify(restoreProfileSettings));
        document.getElementById("profileSaveStatus").textContent = value ? "Имя сохранено на этом устройстве." : "Будет использоваться имя из Telegram.";
        renderProfile();
    } catch (error) {
        document.getElementById("profileSaveStatus").textContent = "Не удалось сохранить имя локально.";
    }
});
document.getElementById("profileResetButton").addEventListener("click", () => {
    restoreProfileSettings.displayName = "";
    try {
        localStorage.setItem(restoreProfileStorageKey, JSON.stringify(restoreProfileSettings));
        document.getElementById("profileSaveStatus").textContent = "Имя из Telegram восстановлено.";
        renderProfile();
    } catch (error) {
        document.getElementById("profileSaveStatus").textContent = "Не удалось сбросить имя.";
    }
});

// Поиск и выбор пункта назначения в горизонтальной карусели.
const restoreRouteSearch = document.getElementById("routeDestinationSearch");
const restoreRouteCards = document.getElementById("routeDestinationCards");
const restoreRouteEmpty = document.getElementById("routeDestinationEmpty");
const restoreRouteFavButton = document.getElementById("routeDestinationFavButton");
const restoreRoutePrev = document.getElementById("routeDestinationPrevButton");
const restoreRouteNext = document.getElementById("routeDestinationNextButton");

function restoreRenderRouteDestinationCards() {
    if (!restoreRouteCards || !routeDestinationSelect) return;
    const query = restoreRouteSearch.value.trim().toLocaleLowerCase("ru");
    const options = allPlaces.filter(place => {
        if (restoreRouteFavoritesOnly && !favoriteIds.has(place.id)) return false;
        if (!Number.isFinite(Number(place.latitude)) || !Number.isFinite(Number(place.longitude))) return false;
        const text = [place.name, place.categoryLabel, ...(place.tags || [])].join(" ").toLocaleLowerCase("ru");
        return !query || text.includes(query);
    });
    restoreRouteCards.replaceChildren();
    options.forEach(place => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "route-destination-card";
        button.classList.toggle("active", String(routeDestinationSelect.value) === String(place.id));
        button.setAttribute("aria-pressed", String(String(routeDestinationSelect.value) === String(place.id)));
        const image = document.createElement("img");
        image.src = place.photo || "";
        image.alt = "";
        image.loading = "lazy";
        image.addEventListener("error", () => image.classList.add("image-missing"));
        const title = document.createElement("strong");
        title.textContent = place.name;
        const category = document.createElement("span");
        category.textContent = place.categoryLabel || "Место";
        button.append(image, title, category);
        button.addEventListener("click", () => {
            routeDestinationSelect.value = String(place.id);
            routeDestinationSelect.dispatchEvent(new Event("change", { bubbles: true }));
            restoreRenderRouteDestinationCards();
        });
        restoreRouteCards.appendChild(button);
    });
    restoreRouteEmpty.hidden = options.length > 0;
    restoreUpdateDestinationArrows();
}

function restoreUpdateDestinationArrows() {
    const max = Math.max(0, restoreRouteCards.scrollWidth - restoreRouteCards.clientWidth);
    restoreRoutePrev.disabled = restoreRouteCards.scrollLeft <= 2;
    restoreRouteNext.disabled = max <= 2 || restoreRouteCards.scrollLeft >= max - 2;
}
function restoreScrollDestinations(direction) {
    const card = restoreRouteCards.querySelector(".route-destination-card");
    if (!card) return;
    const gap = Number.parseFloat(getComputedStyle(restoreRouteCards).gap) || 0;
    restoreRouteCards.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
}
restoreRouteSearch.addEventListener("input", restoreRenderRouteDestinationCards);
restoreRouteFavButton.addEventListener("click", () => {
    restoreRouteFavoritesOnly = !restoreRouteFavoritesOnly;
    restoreRouteFavButton.setAttribute("aria-pressed", String(restoreRouteFavoritesOnly));
    restoreRouteFavButton.textContent = restoreRouteFavoritesOnly ? "♥ Только избранное" : "♡ Избранное";
    restoreRenderRouteDestinationCards();
});
restoreRoutePrev.addEventListener("click", () => restoreScrollDestinations(-1));
restoreRouteNext.addEventListener("click", () => restoreScrollDestinations(1));
restoreRouteCards.addEventListener("scroll", restoreUpdateDestinationArrows, { passive: true });
restoreRouteCards.addEventListener("wheel", event => {
    if (event.ctrlKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : -event.deltaY;
    const max = Math.max(0, restoreRouteCards.scrollWidth - restoreRouteCards.clientWidth);
    const next = Math.max(0, Math.min(max, restoreRouteCards.scrollLeft + delta));
    if (next === restoreRouteCards.scrollLeft) return;
    event.preventDefault();
    restoreRouteCards.scrollLeft = next;
}, { passive: false });
routeDestinationSelect.addEventListener("change", restoreRenderRouteDestinationCards);
window.addEventListener("resize", restoreUpdateDestinationArrows);

// После загрузки данных обновляем локальные фильтры и карусель назначения.
const restorePlacesObserver = new MutationObserver(() => {
    if (allPlaces.length) {
        restoreFillCatalogFilters();
        restoreRenderRouteDestinationCards();
        renderProfile();
    }
});
restorePlacesObserver.observe(catalogGrid, { childList: true });
if (allPlaces.length) {
    restoreFillCatalogFilters();
    restoreRenderRouteDestinationCards();
    renderProfile();
}


// Реакция дополнительных фильтров каталога.
// Реакция умных фильтров.
[
    { select: catalogCategoryFilter, facet: "category" },
    { select: restoreCatalogTag, facet: "interest" },
    { select: restoreCatalogDistance, facet: "distance" }
].forEach(({ select, facet }) => {

    select.addEventListener("change", () => {

        const value = select.value;

        // Не позволяем выбрать сочетание без результатов.
        if (
            value !== "all" &&
            restoreGetCatalogFacetCount(facet, value) === 0
        ) {
            select.value = "all";

            restoreSmartFilterMessage.textContent =
                "Этот вариант несовместим с выбранными фильтрами. Выбор не применён.";

            restoreSmartFilterMessage.hidden = false;

        } else {

            restoreSmartFilterMessage.hidden = true;
        }

        renderCatalog();
    });
});

// Обновляем маршрутный список сразу после изменения избранного.
function toggleFavorite(placeId) {
    if (favoriteIds.has(placeId)) favoriteIds.delete(placeId);
    else favoriteIds.add(placeId);
    saveFavorites();
    renderPlaces();
    renderFavorites();
    renderProfile();
    if (currentPage === "catalog") renderCatalog();
    restoreRenderRouteDestinationCards();
}


document.getElementById("resetCatalogFilters").addEventListener("click", () => {
    restoreCatalogDistrict.value = "all";
    restoreCatalogTag.value = "all";
    restoreCatalogPopularity.value = "all";
    restoreCatalogDistance.value = "all";
    renderCatalog();
});
