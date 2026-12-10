const loginForm = document.getElementById("management-login-form");
const loginSection = document.getElementById("management-login");
const stockSection = document.getElementById("management-stock");
const loginError = document.getElementById("management-login-error");
const stockGrid = document.getElementById("stock-grid");
const stockForm = document.getElementById("stock-form");
const saveStatus = document.getElementById("stock-save-status");

const managementCredentials = {
    username: "admin",
    password: "admin@pik.boda2026"
};

const stockBrands = [
    ["k-gas", "K-Gas"],
    ["totalenergies", "TotalEnergies"],
    ["rubis-gas", "Rubis Gas"],
    ["progas", "ProGas"],
    ["taifa-gas", "Taifa Gas"],
    ["lake-gas", "Lake Gas"],
    ["hassgas", "HassGas"],
    ["hashigas", "Hashi Gas"],
    ["supagas", "SupaGas"],
    ["afri-gas", "Afri Gas"],
    ["mix", "Mix"],
    ["ola-energy", "OLA Energy"],
    ["other", "Other"]
];

function getStock() {
    try {
        return JSON.parse(localStorage.getItem("pikboda-stock")) || {};
    } catch {
        return {};
    }
}

function getPrices() {
    try {
        return JSON.parse(localStorage.getItem("pikboda-prices")) || {};
    } catch {
        return {};
    }
}

let activeSizeFilter = "all";

function showStockSection() {
    loginSection.hidden = true;
    stockSection.hidden = false;
    renderStock();
}

function renderStock() {
    const stock = getStock();
    const prices = getPrices();
    stockGrid.innerHTML = "";

    stockBrands.forEach(([brandId, brandName]) => {
        const search = document.getElementById("stock-search")?.value.trim().toLowerCase() || "";
        if (search && !brandName.toLowerCase().includes(search)) {
            return;
        }

        const field = document.createElement("article");
        field.className = "stock-field";
        field.innerHTML = `<h2>${brandName}</h2>`;

        ["6kg", "13kg"].forEach((size) => {
            if (activeSizeFilter !== "all" && activeSizeFilter !== size) {
                return;
            }
            const key = `${brandId}-${size}`;
            const sizeName = size === "6kg" ? "6 kg" : "13 kg";
            const sizeFields = document.createElement("div");
            sizeFields.className = "stock-size-fields";
            sizeFields.innerHTML = `
                <h3>${sizeName} cylinder</h3>
                <div class="stock-inline-fields">
                    <label>
                        <span>Availability / stock</span>
                        <input type="number" name="stock-${key}" min="0" step="1"
                            value="${stock[key] ?? 0}" aria-label="${brandName} ${sizeName} available stock">
                    </label>
                    <label>
                        <span>Price (KSh)</span>
                        <input type="number" name="price-${key}" min="0" step="1"
                            value="${prices[key] ?? ""}" placeholder="Enter price"
                            aria-label="${brandName} ${sizeName} price">
                    </label>
                </div>
            `;
            field.appendChild(sizeFields);
        });

        stockGrid.appendChild(field);
    });
}

if (
    sessionStorage.getItem("pikboda-management") === "authenticated" ||
    localStorage.getItem("pikboda-management-signed-in") === "authenticated"
) {
    sessionStorage.setItem("pikboda-management", "authenticated");
    showStockSection();
}

const savedManagementAccount = (() => {
    try {
        return JSON.parse(localStorage.getItem("pikboda-management-account")) || null;
    } catch {
        return null;
    }
})();

if (savedManagementAccount?.username) {
    document.getElementById("management-username").value = savedManagementAccount.username;
}

document.getElementById("stock-search")?.addEventListener("input", renderStock);

document.querySelectorAll(".size-filter-button").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".size-filter-button").forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        activeSizeFilter = button.dataset.sizeFilter;
        renderStock();
    });
});

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("management-username").value.trim();
    const password = document.getElementById("management-password").value;

    if (username === managementCredentials.username && password === managementCredentials.password) {
        sessionStorage.setItem("pikboda-management", "authenticated");
        localStorage.setItem("pikboda-management-signed-in", "authenticated");
        localStorage.setItem("pikboda-management-account", JSON.stringify({
            username,
            savedAt: new Date().toISOString()
        }));
        loginError.textContent = "";
        showStockSection();
    } else {
        loginError.textContent = "Incorrect management username or password.";
    }
});

stockForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const stock = {};
    const prices = {};

    stockGrid.querySelectorAll('input[name^="stock-"]').forEach((input) => {
        const key = input.name.replace("stock-", "");
        stock[key] = Math.max(0, Math.floor(Number(input.value) || 0));
        input.value = stock[key];
    });

    stockGrid.querySelectorAll('input[name^="price-"]').forEach((input) => {
        const key = input.name.replace("price-", "");
        const price = Number(input.value);
        if (input.value !== "" && Number.isFinite(price) && price >= 0) {
            prices[key] = Math.floor(price);
        }
        input.value = prices[key] ?? "";
    });

    localStorage.setItem("pikboda-stock", JSON.stringify(stock));
    localStorage.setItem("pikboda-prices", JSON.stringify(prices));
    saveStatus.textContent = "Stock and prices saved successfully.";
});

document.getElementById("management-signout").addEventListener("click", () => {
    sessionStorage.removeItem("pikboda-management");
    localStorage.removeItem("pikboda-management-signed-in");
    stockSection.hidden = true;
    loginSection.hidden = false;
    loginForm.reset();
    loginError.textContent = "";
});
