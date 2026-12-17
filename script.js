/*jslint browser*/
/*global Image, Option*/

const STORAGE_KEY = "catalog-data";
const fields = [
    "name", "collection", "country", "size", "finish", "price", "description"
];
const seed = [
    ["Мозаика Ниаваран", "Исфахан", "Иран", "30×30 см", "Глянцевый"],
    ["Сад Эрам", "Шираз", "Иран", "20×20 см", "Матовый"],
    ["Розовый город", "Джайпур", "Индия", "60×60 см", "Полированный"],
    ["Бирюзовый свод", "Кашан", "Иран", "15×15 см", "Глянцевый"],
    ["Белый мрамор", "Агра", "Индия", "60×120 см", "Полированный"],
    ["Ночной базар", "Тебриз", "Иран", "25×25 см", "Структурный"]
].map(function (row, index) {
    return {
        collection: row[1],
        country: row[2],
        description: "",
        finish: row[4],
        id: "seed" + index,
        image: "img/tile" + (index + 1) + ".png",
        name: row[0],
        price: "",
        size: row[3]
    };
});

let products = seed;
let editingId = "";
let imageData = "";

function find(selector) {
    return document.querySelector(selector);
}

function make(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text || "";
    return node;
}

function makeImage(src, className, alt) {
    const node = make("img", className);
    node.src = src || "img/tile1.png";
    node.alt = alt;
    return node;
}

function showMessage(selector, text, type) {
    const node = find(selector);
    node.textContent = text;
    node.className = "form-msg " + type;
}

function save() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        return true;
    } catch (ignore) {
        return false;
    }
}

function load() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            products = JSON.parse(stored);
        }
    } catch (ignore) {
        products = seed;
    }
}

function closeModal() {
    find("#modal-overlay").hidden = true;
}

function openModal(product) {
    const modal = find("#modal");
    const body = make("div", "modal-body");
    const close = make("button", "close-btn", "✕");
    close.type = "button";
    close.setAttribute("aria-label", "Закрыть");
    close.onclick = closeModal;
    body.append(
        close,
        make("span", "collection", product.collection),
        make("h2", "", product.name),
        make("p", "", product.country + ", " + product.size),
        make("p", "", "Покрытие: " + product.finish),
        make("p", "desc", product.description),
        make("span", "price", product.price)
    );
    modal.textContent = "";
    modal.append(makeImage(product.image, "", product.name), body);
    find("#modal-overlay").hidden = false;
}

function makeCard(product) {
    const card = make("article", "card");
    const body = make("div", "body");
    const meta = make("div", "meta");
    const label = product.collection + " · " + product.country;
    card.tabIndex = 0;
    meta.append(
        make("span", "", product.size),
        make("span", "price", product.price)
    );
    body.append(
        make("span", "collection", label),
        make("h3", "", product.name),
        meta
    );
    card.append(makeImage(product.image, "thumb", product.name), body);
    card.onclick = function () {
        openModal(product);
    };
    card.onkeydown = function (event) {
        if (event.key === "Enter") {
            openModal(product);
        }
    };
    return card;
}

function renderCatalog() {
    const query = find("#search-input").value.trim().toLowerCase();
    const country = find("#filter-country").value;
    const collection = find("#filter-collection").value;
    const list = products.filter(function (item) {
        const text = item.name + " " + item.collection + " " + item.description;
        return (
            (!country || item.country === country)
            && (!collection || item.collection === collection)
            && text.toLowerCase().includes(query)
        );
    });
    const catalog = find("#catalog");
    catalog.textContent = "";
    catalog.append(...list.map(makeCard));
    catalog.hidden = false;
    if (list.length === 0 && products.length > 0) {
        catalog.append(make("p", "", "Ничего не найдено."));
    }
    find("#empty-state").hidden = products.length > 0;
    find("#result-count").textContent = "Найдено: " + list.length;
}

function resetForm() {
    find("#product-form").reset();
    editingId = "";
    imageData = "";
    find("#image-preview-wrap").textContent = "";
    find("#form-title").textContent = "Добавить плитку";
    find("#submit-btn").textContent = "Добавить в каталог";
    find("#cancel-edit").hidden = true;
}

function showPreview(src) {
    const wrap = find("#image-preview-wrap");
    wrap.textContent = "";
    wrap.append(makeImage(src, "", "Предпросмотр"));
}

function startEdit(product) {
    editingId = product.id;
    imageData = product.image;
    fields.forEach(function (key) {
        find("#f-" + key).value = product[key];
    });
    showPreview(product.image);
    find("#form-title").textContent = "Изменить плитку";
    find("#submit-btn").textContent = "Сохранить изменения";
    find("#cancel-edit").hidden = false;
    find("#product-form").scrollIntoView({behavior: "smooth"});
}

function refresh() {
    const select = find("#filter-collection");
    const current = select.value;
    const names = Array.from(new Set(products.map(function (item) {
        return item.collection;
    }))).sort();
    select.textContent = "";
    select.append(new Option("Коллекция: любая", ""));
    names.forEach(function (name) {
        select.append(new Option(name, name));
    });
    select.value = (
        names.includes(current)
        ? current
        : ""
    );
    renderCatalog();
    find("#admin-count").textContent = products.length;
    find("#admin-rows").textContent = "";
    products.forEach(function (product) {
        const row = make("div", "admin-row");
        const info = make("div", "info");
        const actions = make("div", "row-actions");
        const edit = make("button", "", "Изменить");
        const remove = make("button", "", "Удалить");
        edit.type = "button";
        remove.type = "button";
        edit.onclick = function () {
            startEdit(product);
        };
        remove.onclick = function () {
            if (window.confirm("Удалить эту плитку из каталога?")) {
                products = products.filter(function (item) {
                    return item.id !== product.id;
                });
                save();
                resetForm();
                refresh();
            }
        };
        info.append(make("strong", "", product.name));
        actions.append(edit, remove);
        row.append(makeImage(product.image, "", ""), info, actions);
        find("#admin-rows").append(row);
    });
}

function compressImage(file) {
    const reader = new FileReader();
    reader.onload = function () {
        const image = new Image();
        image.onload = function () {
            const side = Math.max(image.width, image.height);
            const scale = Math.min(1, 720 / side);
            const canvas = document.createElement("canvas");
            canvas.width = image.width * scale;
            canvas.height = image.height * scale;
            canvas.getContext("2d").drawImage(
                image,
                0,
                0,
                canvas.width,
                canvas.height
            );
            imageData = canvas.toDataURL("image/jpeg", 0.7);
            showPreview(imageData);
        };
        image.src = reader.result;
    };
    reader.readAsDataURL(file);
}

function submitProduct(event) {
    const product = {id: editingId || String(Date.now()), image: imageData};
    const previous = products;
    event.preventDefault();
    fields.forEach(function (key) {
        product[key] = find("#f-" + key).value.trim();
    });
    if (editingId) {
        products = products.map(function (item) {
            return (
                item.id === editingId
                ? product
                : item
            );
        });
    } else {
        products = [product].concat(products);
    }
    if (!save()) {
        products = previous;
        showMessage("#form-msg", "Не удалось сохранить.", "error");
        return;
    }
    showMessage("#form-msg", "Сохранено.", "ok");
    resetForm();
    refresh();
}

async function submitContact(event) {
    const form = event.target;
    const button = form.querySelector("[type=submit]");
    let sent = false;
    event.preventDefault();
    button.disabled = true;
    showMessage("#contact-msg", "Отправляем…", "");
    try {
        const response = await fetch(form.action, {
            body: new FormData(form),
            headers: {Accept: "application/json"},
            method: "POST"
        });
        sent = response.ok;
    } catch (ignore) {
        sent = false;
    }
    if (sent) {
        form.reset();
        showMessage("#contact-msg", "Спасибо! Заявка отправлена.", "ok");
    } else {
        showMessage(
            "#contact-msg",
            "Ошибка отправки. Отправьте форму ещё раз.",
            "error"
        );
    }
    button.disabled = false;
}

function setMenu(open) {
    find("#menu").classList.toggle("open", open);
    find("#burger").setAttribute("aria-expanded", String(open));
}

function slide(direction) {
    const slider = find("#slider");
    const step = slider.firstElementChild.offsetWidth + 16;
    slider.scrollBy({behavior: "smooth", left: direction * step});
}

find("#burger").onclick = function () {
    setMenu(!find("#menu").classList.contains("open"));
};
find("#menu").onclick = function (event) {
    const country = event.target.dataset.country;
    if (country !== undefined) {
        find("#filter-country").value = country;
        renderCatalog();
    }
    if (event.target.tagName === "A") {
        setMenu(false);
    }
};
find("#prev").onclick = function () {
    slide(-1);
};
find("#next").onclick = function () {
    slide(1);
};
find("#search-input").oninput = renderCatalog;
find("#filter-country").onchange = renderCatalog;
find("#filter-collection").onchange = renderCatalog;
find("#admin-toggle").onclick = function () {
    find("#admin-panel").hidden = !find("#admin-panel").hidden;
};
find("#f-image").onchange = function (event) {
    if (event.target.files[0]) {
        compressImage(event.target.files[0]);
    }
};
find("#cancel-edit").onclick = resetForm;
find("#product-form").onsubmit = submitProduct;
find("#contact-form").onsubmit = submitContact;
find("#modal-overlay").onclick = function (event) {
    if (event.target.id === "modal-overlay") {
        closeModal();
    }
};
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeModal();
    }
});

function limitInput(selector, pattern) {
    find(selector).oninput = function (event) {
        event.target.value = event.target.value.replace(pattern, "");
    };
}

limitInput("#contact-form [name=name]", /[^A-Za-zА-Яа-яЁё\s'\-]/g);
find("#contact-form [name=phone]").oninput = function (event) {
    const raw = event.target.value;
    const plus = raw.trim().startsWith("+");
    event.target.value = (
        (plus ? "+" : "")
        + raw.replace(/[^0-9\s\-()]/g, "")
    );
};

load();
find("#loading").hidden = true;
refresh();
