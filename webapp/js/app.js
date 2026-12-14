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
        : event.deltaY;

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
        : event.deltaY;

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
