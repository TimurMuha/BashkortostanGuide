
// ========================================
// ГИД ПО БАШКОРТОСТАНУ — ОСНОВНОЙ JS
// Все функции находятся в этом файле. Новые JS-файлы не нужны.
// ========================================

const telegramApp = window.Telegram?.WebApp;
if (telegramApp) {
    telegramApp.ready();
    telegramApp.expand();
}

const $ = (id) => document.getElementById(id);

// Страницы
const homeView = $("homeView");
const catalogView = $("catalogView");
const placeDetailsView = $("placeDetailsView");
const mapView = $("mapView");
const favoritesView = $("favoritesView");
const profileView = $("profileView");

// Главная
const heroImage = $("heroImage");
const locationBadge = $("locationBadge");
const searchInput = $("searchInput");
const clearSearchButton = $("clearSearchButton");
const popularPlaces = $("popularPlaces");
const placesHeading = $("placesHeading");
const placesEmpty = $("placesEmpty");
const categoryGrid = $("categoryGrid");
const popularAllButton = $("popularAllButton");
const allCategoriesButton = $("allCategoriesButton");
const popularPrevButton = $("popularPrevButton");
const popularNextButton = $("popularNextButton");

// Каталог и фильтры
const catalogBackButton = $("catalogBackButton");
const catalogGrid = $("catalogGrid");
const catalogEmpty = $("catalogEmpty");
const catalogResultsCount = $("catalogResultsCount");
const catalogSearchInput = $("catalogSearchInput");
const catalogFilters = $("catalogFilters");
const filtersToggleButton = $("filtersToggleButton");
const catalogCategoryFilter = $("catalogCategoryFilter");
const catalogDistrictFilter = $("catalogDistrictFilter");
const catalogCostFilter = $("catalogCostFilter");
const catalogLeisureFilter = $("catalogLeisureFilter");
const catalogAudienceFilter = $("catalogAudienceFilter");
const catalogSeasonFilter = $("catalogSeasonFilter");
const catalogPopularityFilter = $("catalogPopularityFilter");
const catalogDistanceFilter = $("catalogDistanceFilter");
const catalogSort = $("catalogSort");
const resetCatalogFilters = $("resetCatalogFilters");
const locationFilterHint = $("locationFilterHint");

// Подробная страница места
const detailBackButton = $("detailBackButton");
const detailImage = $("detailImage");
const detailPhotoPlaceholder = $("detailPhotoPlaceholder");
const detailCategory = $("detailCategory");
const detailTitle = $("detailTitle");
const detailRatingInfo = $("detailRatingInfo");
const detailDistanceInfo = $("detailDistanceInfo");
const detailDescription = $("detailDescription");
const detailSummaryTags = $("detailSummaryTags");
const detailDistrict = $("detailDistrict");
const detailCost = $("detailCost");
const detailLeisure = $("detailLeisure");
const detailAudience = $("detailAudience");
const detailSeasons = $("detailSeasons");
const detailAddress = $("detailAddress");
const detailVisitNote = $("detailVisitNote");
const detailPhotoCredit = $("detailPhotoCredit");
const reviewsCount = $("reviewsCount");
const reviewsEmpty = $("reviewsEmpty");
const reviewsList = $("reviewsList");
const reviewForm = $("reviewForm");
const reviewTextInput = $("reviewTextInput");

// Избранное
const favoritesGrid = $("favoritesGrid");
const favoritesEmpty = $("favoritesEmpty");

// Профиль
const profileAvatar = $("profileAvatar");
const profileAvatarFallback = $("profileAvatarFallback");
const profileName = $("profileName");
const profileUsername = $("profileUsername");
const profileConnectionStatus = $("profileConnectionStatus");
const profileFavoritesCount = $("profileFavoritesCount");
const profileReviewsCount = $("profileReviewsCount");
const profilePlacesCount = $("profilePlacesCount");
const profileForm = $("profileForm");
const profileDisplayNameInput = $("profileDisplayNameInput");
const profileSaveStatus = $("profileSaveStatus");
const profileResetButton = $("profileResetButton");

// Геопозиция приходит от Telegram-бота в параметрах ?lat=...&lon=...
const urlParams = new URLSearchParams(window.location.search);
const userLat = Number(urlParams.get("lat"));
const userLon = Number(urlParams.get("lon"));

const hasUserLocation =
    urlParams.has("lat") &&
    urlParams.has("lon") &&
    Number.isFinite(userLat) &&
    Number.isFinite(userLon) &&
    userLat >= -90 &&
    userLat <= 90 &&
    userLon >= -180 &&
    userLon <= 180;

locationBadge.hidden = !hasUserLocation;
locationFilterHint.hidden = hasUserLocation;

[
    catalogSort.querySelector('option[value="nearest"]'),
    catalogDistanceFilter.querySelector('option[value="under30"]'),
    catalogDistanceFilter.querySelector('option[value="30to100"]'),
    catalogDistanceFilter.querySelector('option[value="over100"]')
].forEach(option => {
    if (option) option.disabled = !hasUserLocation;
});


// ========================================
// КАТЕГОРИИ
// ========================================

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

    { id: "lakes", title: "Озёра", icon: "🌊" },
    { id: "waterfalls", title: "Водопады и источники", icon: "💧" },
    { id: "caves", title: "Пещеры", icon: "🪨" },
    { id: "reserves", title: "Заповедники и природные парки", icon: "🌲" },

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
    },

    { id: "parks", title: "Парки и места отдыха", icon: "🌳" }
];

// На главной показываем только четыре категории.
const featuredCategoryIds = [
    "places",
    "monuments",
    "museums",
    "restaurants"
];


const labels = {
    leisure: {
        nature: "На природе",
        active: "Активный",
        calm: "Спокойный",
        educational: "Познавательный",
        gastronomy: "Гастрономический"
    },
    audience: {
        family: "Для семьи",
        company: "Для компании",
        solo: "Можно одному"
    },
    season: {
        spring: "Весна",
        summer: "Лето",
        autumn: "Осень",
        winter: "Зима"
    },
    cost: {
        free: "Бесплатно",
        paid: "Платно",
        varies: "Стоимость зависит от услуг"
    },
    popularity: {
        popular: "Популярное",
        hidden: "Малоизвестное"
    }
};


// ========================================
// ПРОФИЛЬ TELEGRAM
// ========================================

const telegramUser = telegramApp?.initDataUnsafe?.user || null;

const profileOwnerKey = telegramUser?.id
    ? String(telegramUser.id)
    : "guest";

const profileStorageKey =
    `bashkortostanProfile_${profileOwnerKey}`;

function loadProfileSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(profileStorageKey) || "{}"
        );

        return saved && typeof saved === "object" ? saved : {};
    } catch (error) {
        console.warn("Не удалось загрузить настройки профиля:", error);
        return {};
    }
}

let profileSettings = loadProfileSettings();

function getTelegramDisplayName() {
    if (!telegramUser) return "Гость";

    return [
        telegramUser.first_name,
        telegramUser.last_name
    ]
        .filter(Boolean)
        .join(" ") || "Пользователь Telegram";
}

function getProfileDisplayName() {
    const customName = String(
        profileSettings.displayName || ""
    ).trim();

    return customName || getTelegramDisplayName();
}

function saveProfileSettings() {
    try {
        localStorage.setItem(
            profileStorageKey,
            JSON.stringify(profileSettings)
        );

        return true;
    } catch (error) {
        console.error("Не удалось сохранить профиль:", error);
        return false;
    }
}

let allPlaces = [];
let currentPage = "home";
let detailReturnPage = "home";
let currentDetailPlaceId = null;


// ========================================
// ИЗБРАННОЕ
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
        console.error("Не удалось загрузить избранное:", error);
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
        console.error("Не удалось сохранить избранное:", error);
    }
}


// ========================================
// РАССТОЯНИЕ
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

    return earthRadius * 2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );
}

function getPlaceDistance(place) {
    if (
        !hasUserLocation ||
        !Number.isFinite(place.latitude) ||
        !Number.isFinite(place.longitude)
    ) {
        return null;
    }

    return getDistance(
        userLat,
        userLon,
        place.latitude,
        place.longitude
    );
}


// ========================================
// СТРЕЛКИ И ПРОКРУТКА КАРУСЕЛИ
// ========================================

function updatePopularCarouselButtons() {
    if (!popularPlaces || !popularPrevButton || !popularNextButton) {
        return;
    }

    const max = Math.max(
        0,
        popularPlaces.scrollWidth - popularPlaces.clientWidth
    );

    popularPrevButton.disabled = popularPlaces.scrollLeft <= 2;

    popularNextButton.disabled =
        max <= 2 ||
        popularPlaces.scrollLeft >= max - 2;
}

function scrollPopularCarousel(direction) {
    const card = popularPlaces.querySelector(".place-card");

    if (!card) {
        return updatePopularCarouselButtons();
    }

    const gap = Number.parseFloat(
        getComputedStyle(popularPlaces).gap
    ) || 0;

    popularPlaces.scrollBy({
        left: direction * (
            card.getBoundingClientRect().width + gap
        ),
        behavior: "smooth"
    });
}

popularPrevButton.addEventListener(
    "click",
    () => scrollPopularCarousel(-1)
);

popularNextButton.addEventListener(
    "click",
    () => scrollPopularCarousel(1)
);

popularPlaces.addEventListener(
    "scroll",
    updatePopularCarouselButtons,
    { passive: true }
);

new MutationObserver(
    updatePopularCarouselButtons
).observe(popularPlaces, {
    childList: true
});

window.addEventListener(
    "resize",
    updatePopularCarouselButtons
);


// Колёсико мыши прокручивает популярные места по горизонтали.
popularPlaces.addEventListener("wheel", event => {
    // Не мешаем масштабированию страницы.
    if (event.ctrlKey) return;

    let delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;

    // Учитываем разные режимы прокрутки.
    if (event.deltaMode === 1) {
        delta *= 40;
    } else if (event.deltaMode === 2) {
        delta *= popularPlaces.clientWidth;
    }

    // Ускоряем прокрутку колёсиком.
    delta *= 4;

    if (delta === 0) return;

    const maxScroll = Math.max(
        0,
        popularPlaces.scrollWidth - popularPlaces.clientWidth
    );

    const nextScroll = Math.max(
        0,
        Math.min(maxScroll, popularPlaces.scrollLeft + delta)
    );

    if (nextScroll === popularPlaces.scrollLeft) return;

    event.preventDefault();
    popularPlaces.scrollLeft = nextScroll;

}, { passive: false });

// ========================================
// ОТОБРАЖЕНИЕ КАТЕГОРИЙ
// ========================================

function renderCategories() {
    categoryGrid.replaceChildren();

    const featuredCategories = categories
        .filter(category => featuredCategoryIds.includes(category.id))
        .sort((a, b) => {
            return featuredCategoryIds.indexOf(a.id) -
                featuredCategoryIds.indexOf(b.id);
        });

    featuredCategories.forEach(category => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "category-card";

        const art = document.createElement("div");
        art.className = "category-art";

        const icon = document.createElement("span");
        icon.innerHTML = category.icon;

        art.appendChild(icon);

        const title = document.createElement("span");
        title.textContent = category.title;

        button.append(art, title);

        button.addEventListener("click", () => {
            openCatalog(category.id, true);
        });

        categoryGrid.appendChild(button);
    });
}


// ========================================
// ИЗМЕНЕНИЕ ИЗБРАННОГО
// ========================================

function toggleFavorite(placeId) {
    if (favoriteIds.has(placeId)) {
        favoriteIds.delete(placeId);
    } else {
        favoriteIds.add(placeId);
    }

    saveFavorites();

    renderPlaces();
    renderFavorites();
    renderProfile();

    if (currentPage === "catalog") {
        renderCatalog();
    }
}


// ========================================
// СОЗДАНИЕ КАРТОЧКИ МЕСТА
// ========================================

function createPlaceCard(place) {
    const card = document.createElement("article");
    card.className = "place-card";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "place-card-main";

    openButton.setAttribute(
        "aria-label",
        `Открыть место: ${place.name}`
    );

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

    const km = getPlaceDistance(place);

    distance.textContent = km === null
        ? place.district
        : `≈ ${km.toFixed(1)} км от вас`;

    content.append(
        category,
        title,
        description,
        distance
    );

    openButton.append(photoBox, content);

    openButton.addEventListener("click", () => {
        openPlaceDetails(place);
    });

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = "favorite-button";

    favoriteButton.setAttribute(
        "aria-label",
        "Добавить в избранное"
    );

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

    favoriteButton.addEventListener("click", event => {
        event.stopPropagation();
        toggleFavorite(place.id);
    });

    card.append(openButton, favoriteButton);

    return card;
}


// ========================================
// ГЛАВНАЯ — ПОПУЛЯРНЫЕ МЕСТА
// ========================================

function renderPlaces() {
    const query = searchInput.value
        .trim()
        .toLocaleLowerCase("ru");

    let results = allPlaces.filter(place => {
        const searchable = [
            place.name,
            place.description,
            place.categoryLabel,
            place.district,
            ...(place.leisureTypes || []),
            ...(place.audience || [])
        ]
            .join(" ")
            .toLocaleLowerCase("ru");

        return query
            ? searchable.includes(query)
            : place.isPopular;
    });

    results.sort((a, b) => {
        return (a.popularRank ?? 999) -
            (b.popularRank ?? 999);
    });

    popularPlaces.replaceChildren();

    placesHeading.textContent = query
        ? "Результаты поиска"
        : "Популярные места";

    const shown = results.slice(0, 12);

    placesEmpty.hidden = shown.length > 0;

    shown.forEach(place => {
        popularPlaces.appendChild(createPlaceCard(place));
    });

    updatePopularCarouselButtons();
}


// ========================================
// ОТДЕЛЬНАЯ СТРАНИЦА МЕСТА
// ========================================

function appendTag(parent, text) {
    const tag = document.createElement("span");

    tag.className = "detail-tag";
    tag.textContent = text;

    parent.appendChild(tag);
}


// ========================================
// УДАЛЕНИЕ СОБСТВЕННЫХ ОТЗЫВОВ
// ========================================

function deleteReview(placeId, reviewIndex) {
    let store = {};

    try {
        store = JSON.parse(
            localStorage.getItem("bashkortostanReviews") || "{}"
        );
    } catch (error) {
        console.error("Ошибка чтения отзывов:", error);
        return;
    }

    if (!Array.isArray(store[placeId])) {
        return;
    }

    const review = store[placeId][reviewIndex];

    // Разрешаем удалять только собственные отзывы.
    if (!review || review.authorKey !== profileOwnerKey) {
        alert("Ты можешь удалять только свои отзывы.");
        return;
    }

    if (!confirm("Точно удалить этот отзыв?")) {
        return;
    }

    store[placeId].splice(reviewIndex, 1);

    try {
        localStorage.setItem(
            "bashkortostanReviews",
            JSON.stringify(store)
        );

        renderReviews(placeId);
        renderProfile();

    } catch (error) {
        console.error("Ошибка удаления отзыва:", error);
        alert("Не удалось удалить отзыв.");
    }
}


// ========================================
// ОТОБРАЖЕНИЕ ОТЗЫВОВ
// ========================================

function renderReviews(placeId) {
    let store = {};

    try {
        store = JSON.parse(
            localStorage.getItem("bashkortostanReviews") || "{}"
        );
    } catch (error) {
        console.warn("Не удалось прочитать отзывы:", error);
    }

    const reviews = Array.isArray(store[placeId])
        ? store[placeId]
        : [];

    reviewsCount.textContent = String(reviews.length);
    reviewsEmpty.hidden = reviews.length > 0;
    reviewsList.replaceChildren();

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

        // Кнопка удаления появляется только у автора отзыва.
        if (review.authorKey === profileOwnerKey) {
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "review-delete-button";
            deleteButton.textContent = "Удалить";

            deleteButton.addEventListener("click", () => {
                deleteReview(placeId, index);
            });

            header.appendChild(deleteButton);
        }

        const body = document.createElement("p");
        body.textContent = review.text;

        card.append(header, body);

        reviewsList.appendChild(card);
    });
}


function renderPhotoCredit(place) {
    detailPhotoCredit.replaceChildren();

    if (place.photoPlaceholder) {
        detailPhotoCredit.textContent =
            "Изображение временное и не изображает конкретно это место. Позже заменим на проверенную фотографию.";
        return;
    }

    if (!place.photoCredit || !place.photoPage) return;

    const photoLink = document.createElement("a");
    photoLink.href = place.photoPage;
    photoLink.target = "_blank";
    photoLink.rel = "noopener noreferrer";
    photoLink.textContent = place.photoCredit;

    detailPhotoCredit.append(
        document.createTextNode("Фото: "),
        photoLink
    );

    if (place.photoLicense && place.licenseUrl) {
        const licenseLink = document.createElement("a");
        licenseLink.href = place.licenseUrl;
        licenseLink.target = "_blank";
        licenseLink.rel = "noopener noreferrer";
        licenseLink.textContent = place.photoLicense;

        detailPhotoCredit.append(
            document.createTextNode(" · Лицензия: "),
            licenseLink
        );
    }
}


function openPlaceDetails(place) {
    detailReturnPage = currentPage;
    currentDetailPlaceId = place.id;

    detailImage.hidden = false;
    detailImage.src = place.photo;
    detailImage.alt = place.name;

    detailPhotoPlaceholder.hidden = !place.photoPlaceholder;

    detailCategory.textContent = place.categoryLabel;
    detailTitle.textContent = place.name;
    detailDescription.textContent = place.description;

    detailRatingInfo.textContent =
        "☆☆☆☆☆ Рейтинг появится после подключения общей базы оценок";

    const km = getPlaceDistance(place);

    detailDistanceInfo.textContent = km === null
        ? ""
        : `≈ ${km.toFixed(1)} км от вас по прямой`;

    detailDistrict.textContent = place.district || "Не указано";
    detailCost.textContent = labels.cost[place.cost] || "Уточняется";

    detailLeisure.textContent =
        (place.leisureTypes || [])
            .map(x => labels.leisure[x] || x)
            .join(", ") || "Не указано";

    detailAudience.textContent =
        (place.audience || [])
            .map(x => labels.audience[x] || x)
            .join(", ") || "Не указано";

    detailSeasons.textContent =
        (place.seasons || [])
            .map(x => labels.season[x] || x)
            .join(", ") || "Уточняется";

    detailAddress.textContent =
        place.address || "Смотри точку на карте после добавления карты";

    detailVisitNote.textContent =
        place.visitNote || "Перед поездкой проверь актуальные условия посещения.";

    renderPhotoCredit(place);

    detailSummaryTags.replaceChildren();

    appendTag(detailSummaryTags, place.categoryLabel);
    appendTag(detailSummaryTags, place.district);

    (place.leisureTypes || []).forEach(x => {
        appendTag(detailSummaryTags, labels.leisure[x] || x);
    });

    (place.audience || []).forEach(x => {
        appendTag(detailSummaryTags, labels.audience[x] || x);
    });

    (place.seasons || []).forEach(x => {
        appendTag(detailSummaryTags, labels.season[x] || x);
    });

    appendTag(
        detailSummaryTags,
        labels.cost[place.cost] || "Уточняется стоимость"
    );

    appendTag(
        detailSummaryTags,
        labels.popularity[place.popularity] || "Без отметки популярности"
    );

    reviewTextInput.value = "";

    renderReviews(place.id);
    switchPage("details");
}

detailImage.addEventListener("error", () => {
    detailImage.hidden = true;
    detailPhotoPlaceholder.hidden = false;
});

detailImage.addEventListener("load", () => {
    detailImage.hidden = false;
});

detailBackButton.addEventListener("click", () => {
    switchPage(detailReturnPage || "home");
});


// ========================================
// ДОБАВЛЕНИЕ ОТЗЫВА
// ========================================

reviewForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = reviewTextInput.value.trim();

    if (
        !currentDetailPlaceId ||
        text.length < 5 ||
        text.length > 500
    ) {
        return;
    }

    let store = {};

    try {
        store = JSON.parse(
            localStorage.getItem("bashkortostanReviews") || "{}"
        );
    } catch (error) {
        store = {};
    }

    if (!Array.isArray(store[currentDetailPlaceId])) {
        store[currentDetailPlaceId] = [];
    }

    store[currentDetailPlaceId].unshift({
        author: getProfileDisplayName(),
        authorKey: profileOwnerKey,
        text,
        date: new Date().toLocaleDateString("ru-RU")
    });

    try {
        localStorage.setItem(
            "bashkortostanReviews",
            JSON.stringify(store)
        );

        reviewTextInput.value = "";

        renderReviews(currentDetailPlaceId);
        renderProfile();

    } catch (error) {
        alert(
            "Не удалось сохранить отзыв на этом устройстве. Возможно, хранилище переполнено."
        );
    }
});


// ========================================
// ФИЛЬТРЫ КАТАЛОГА
// ========================================

function fillDistrictOptions() {
    const currentValue = catalogDistrictFilter.value || "all";

    const districts = [
        ...new Set(
            allPlaces
                .map(place => place.district)
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b, "ru"));

    catalogDistrictFilter.replaceChildren(
        new Option("Все районы", "all")
    );

    districts.forEach(district => {
        catalogDistrictFilter.add(
            new Option(district, district)
        );
    });

    catalogDistrictFilter.value = districts.includes(currentValue)
        ? currentValue
        : "all";
}


function renderCatalog() {
    const query = catalogSearchInput.value
        .trim()
        .toLocaleLowerCase("ru");

    const category = catalogCategoryFilter.value;
    const district = catalogDistrictFilter.value;
    const cost = catalogCostFilter.value;
    const leisure = catalogLeisureFilter.value;
    const audience = catalogAudienceFilter.value;
    const season = catalogSeasonFilter.value;
    const popularity = catalogPopularityFilter.value;
    const distanceMode = catalogDistanceFilter.value;

    let results = allPlaces.filter(place => {
        if (category !== "all" && place.category !== category) {
            return false;
        }

        if (district !== "all" && place.district !== district) {
            return false;
        }

        if (cost === "free" && place.cost !== "free") {
            return false;
        }

        if (
            cost === "paid" &&
            !["paid", "varies"].includes(place.cost)
        ) {
            return false;
        }

        if (
            leisure !== "all" &&
            !(place.leisureTypes || []).includes(leisure)
        ) {
            return false;
        }

        if (
            audience !== "all" &&
            !(place.audience || []).includes(audience)
        ) {
            return false;
        }

        if (
            season !== "all" &&
            !(place.seasons || []).includes(season)
        ) {
            return false;
        }

        if (
            popularity !== "all" &&
            place.popularity !== popularity
        ) {
            return false;
        }

        const searchable = [
            place.name,
            place.description,
            place.categoryLabel,
            place.district,
            ...(place.leisureTypes || []),
            ...(place.audience || [])
        ]
            .join(" ")
            .toLocaleLowerCase("ru");

        if (query && !searchable.includes(query)) {
            return false;
        }

        const km = getPlaceDistance(place);

        if (distanceMode !== "all" && hasUserLocation) {
            if (km === null) return false;

            if (distanceMode === "under30" && km > 30) {
                return false;
            }

            if (
                distanceMode === "30to100" &&
                (km < 30 || km > 100)
            ) {
                return false;
            }

            if (distanceMode === "over100" && km <= 100) {
                return false;
            }
        }

        return true;
    });

    if (catalogSort.value === "name") {
        results.sort((a, b) => {
            return a.name.localeCompare(b.name, "ru");
        });

    } else if (catalogSort.value === "nearest" && hasUserLocation) {
        results.sort((a, b) => {
            return (getPlaceDistance(a) ?? Infinity) -
                (getPlaceDistance(b) ?? Infinity);
        });

    } else {
        results.sort((a, b) => {
            return (a.popularRank ?? 999) -
                (b.popularRank ?? 999);
        });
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
// ИЗБРАННОЕ
// ========================================

function renderFavorites() {
    favoritesGrid.replaceChildren();

    const favoritePlaces = allPlaces.filter(place => {
        return favoriteIds.has(place.id);
    });

    favoritesEmpty.hidden = favoritePlaces.length > 0;
    favoritesGrid.hidden = favoritePlaces.length === 0;

    favoritePlaces.forEach(place => {
        favoritesGrid.appendChild(createPlaceCard(place));
    });
}


// ========================================
// ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ
// ========================================

function countMyReviews() {
    try {
        const store = JSON.parse(
            localStorage.getItem("bashkortostanReviews") || "{}"
        );

        return Object.values(store)
            .flat()
            .filter(review => {
                return review && review.authorKey === profileOwnerKey;
            })
            .length;

    } catch (error) {
        console.warn("Не удалось подсчитать отзывы профиля:", error);
        return 0;
    }
}


function getInitials(name) {
    return String(name || "Гость")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join("")
        .toLocaleUpperCase("ru") || "Г";
}


function renderProfile() {
    const displayName = getProfileDisplayName();

    profileName.textContent = displayName;

    profileUsername.textContent = telegramUser?.username
        ? `@${telegramUser.username}`
        : telegramUser
            ? "Аккаунт Telegram"
            : "Гостевой просмотр — открой Mini App через Telegram";

    profileConnectionStatus.textContent = telegramUser
        ? "Данные Telegram получены"
        : "Гостевой режим";

    profileConnectionStatus.classList.toggle(
        "is-connected",
        Boolean(telegramUser)
    );

    profileFavoritesCount.textContent = String(favoriteIds.size);
    profileReviewsCount.textContent = String(countMyReviews());
    profilePlacesCount.textContent = String(allPlaces.length);

    profileAvatarFallback.textContent = getInitials(displayName);

    const photoUrl = typeof telegramUser?.photo_url === "string"
        ? telegramUser.photo_url
        : "";

    if (photoUrl) {
        profileAvatar.src = photoUrl;
        profileAvatar.hidden = false;
        profileAvatarFallback.hidden = true;
    } else {
        profileAvatar.removeAttribute("src");
        profileAvatar.hidden = true;
        profileAvatarFallback.hidden = false;
    }

    profileDisplayNameInput.value = String(
        profileSettings.displayName || ""
    );
}


profileAvatar.addEventListener("error", () => {
    profileAvatar.hidden = true;
    profileAvatarFallback.hidden = false;
});


profileForm.addEventListener("submit", event => {
    event.preventDefault();

    const displayName = profileDisplayNameInput.value.trim();

    if (displayName.length > 32) {
        profileSaveStatus.textContent =
            "Имя должно быть не длиннее 32 символов.";
        return;
    }

    profileSettings.displayName = displayName;

    if (!saveProfileSettings()) {
        profileSaveStatus.textContent =
            "Не удалось сохранить имя на этом устройстве.";
        return;
    }

    profileSaveStatus.textContent = displayName
        ? "Имя сохранено на этом устройстве."
        : "Будет использоваться имя из Telegram.";

    renderProfile();
});


profileResetButton.addEventListener("click", () => {
    profileSettings.displayName = "";

    if (!saveProfileSettings()) {
        profileSaveStatus.textContent = "Не удалось сбросить имя.";
        return;
    }

    profileSaveStatus.textContent =
        "Имя из Telegram восстановлено.";

    renderProfile();
});


// ========================================
// ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ
// ========================================

function switchPage(pageName) {
    const pages = {
        home: homeView,
        catalog: catalogView,
        details: placeDetailsView,
        map: mapView,
        favorites: favoritesView,
        profile: profileView
    };

    if (!pages[pageName]) {
        pageName = "home";
    }

    currentPage = pageName;

    Object.entries(pages).forEach(([name, element]) => {
        const active = name === pageName;

        element.hidden = !active;
        element.classList.toggle("active", active);
    });

    const activeTab = pageName === "catalog"
        ? "home"
        : pageName === "details"
            ? (detailReturnPage === "favorites" ? "favorites" : "home")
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

    if (pageName === "profile") {
        renderProfile();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ========================================
// ОБРАБОТЧИКИ КНОПОК И ФИЛЬТРОВ
// ========================================

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        switchPage(button.dataset.tab);
    });
});


searchInput.addEventListener("input", () => {
    renderPlaces();

    document.querySelector(".hero-search").classList.toggle(
        "has-value",
        searchInput.value.length > 0
    );
});


clearSearchButton.addEventListener("click", () => {
    searchInput.value = "";
    renderPlaces();

    document.querySelector(".hero-search").classList.remove(
        "has-value"
    );
});


popularAllButton.addEventListener("click", () => {
    openCatalog("all", false);
});


allCategoriesButton.addEventListener("click", () => {
    openCatalog("all", true);
});


catalogBackButton.addEventListener("click", () => {
    switchPage("home");
});


filtersToggleButton.addEventListener("click", () => {
    catalogFilters.hidden = !catalogFilters.hidden;

    filtersToggleButton.setAttribute(
        "aria-expanded",
        String(!catalogFilters.hidden)
    );
});


[
    catalogCategoryFilter,
    catalogDistrictFilter,
    catalogCostFilter,
    catalogLeisureFilter,
    catalogAudienceFilter,
    catalogSeasonFilter,
    catalogPopularityFilter,
    catalogDistanceFilter,
    catalogSort
].forEach(element => {
    element.addEventListener("change", renderCatalog);
});


catalogSearchInput.addEventListener("input", renderCatalog);


resetCatalogFilters.addEventListener("click", () => {
    [
        catalogCategoryFilter,
        catalogDistrictFilter,
        catalogCostFilter,
        catalogLeisureFilter,
        catalogAudienceFilter,
        catalogSeasonFilter,
        catalogPopularityFilter,
        catalogDistanceFilter,
        catalogSort
    ].forEach(element => {
        element.value = "all";
    });

    catalogSort.value = "popular";
    catalogSearchInput.value = "";

    renderCatalog();
});


// ========================================
// ВОЗВРАТ ФОТОГРАФИИ ОЗЕРА БАННОЕ
// ========================================

function restoreBannoePhoto(places) {
    const bannoe = places.find(place =>
        place.id === "lakes-01" ||
        place.id === "lake-bannoye" ||
        /озеро банное/i.test(place.name || "")
    );

    if (!bannoe) return;

    // Возвращаем фотографию, которая использовалась в первоначальной версии каталога.
    bannoe.photo = "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%9E%D0%B7%D0%B5%D1%80%D0%BE_%D0%AF%D0%BA%D1%82%D1%8B-%D0%9A%D1%83%D0%BB%D1%8C_%28%D0%91%D0%B0%D0%BD%D0%BD%D0%BE%D0%B5%29.jpg?width=1280";
    bannoe.photoPlaceholder = false;
    bannoe.photoCredit = "Trip2sochi / Wikimedia Commons";
    bannoe.photoLicense = "CC BY-SA 4.0";
    bannoe.licenseUrl = "https://creativecommons.org/licenses/by-sa/4.0/";
    bannoe.photoPage = "https://commons.wikimedia.org/wiki/File:Озеро_Якты-Куль_(Банное).jpg";
    bannoe.isHero = true;
}


// ========================================
// ЗАГРУЗКА МЕСТ
// ========================================

async function loadPlaces() {
    try {
        const response = await fetch("./data/places.json");

        if (!response.ok) {
            throw new Error("Не удалось загрузить places.json");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error(
                "В places.json должен находиться массив мест."
            );
        }

        allPlaces = data;

        // Ставим реальную фотографию для Банного до создания карточек.
        restoreBannoePhoto(allPlaces);

        fillDistrictOptions();

        const heroPlace =
            allPlaces.find(place => place.isHero) || allPlaces[0];

        if (heroPlace?.photo) {
            heroImage.src = heroPlace.photo;

            heroImage.addEventListener(
                "error",
                () => heroImage.removeAttribute("src"),
                { once: true }
            );
        }

        renderCategories();
        renderPlaces();
        renderCatalog();
        renderFavorites();
        renderProfile();
        updatePopularCarouselButtons();

    } catch (error) {
        console.error("Ошибка загрузки мест:", error);

        popularPlaces.textContent =
            "Не удалось загрузить места. Проверь файл data/places.json.";

        catalogResultsCount.textContent =
            "Не удалось загрузить каталог.";
    }
}

loadPlaces();
