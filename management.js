const loginForm = document.getElementById("management-login-form");
const loginSection = document.getElementById("management-login");
const loginStatus = document.getElementById("management-login-status");
const recoverySection = document.getElementById("management-recovery");
const recoveryForm = document.getElementById("management-recovery-form");
const recoveryError = document.getElementById("management-recovery-error");
const recoveryStatus = document.getElementById("management-recovery-status");
const stockSection = document.getElementById("management-stock");
const loginError = document.getElementById("management-login-error");
const stockGrid = document.getElementById("stock-grid");
const stockForm = document.getElementById("stock-form");
const saveStatus = document.getElementById("stock-save-status");
const managementSessionKey = "pikboda-management-access-token";
const saveButton = stockForm.querySelector('button[type="submit"]');
const recoveryParams = new URLSearchParams(window.location.hash.slice(1));
let recoveryAccessToken = "";

if (recoveryParams.get("type") === "recovery") {
    recoveryAccessToken = recoveryParams.get("access_token") || "";
    loginSection.hidden = true;
    recoverySection.hidden = false;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    if (!recoveryAccessToken) {
        recoveryError.textContent = "This recovery link is invalid or expired. Request a new password recovery email.";
        recoveryForm.querySelector('button[type="submit"]').disabled = true;
    }
}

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

let inventory = { stock: {}, prices: {} };
let activeSizeFilter = "all";
let inventoryLoaded = false;

function showInventoryError(error) {
    saveStatus.textContent = `Unable to load shared prices and stock: ${error.message}`;
}

function getLegacyInventory() {
    try {
        const stock = JSON.parse(localStorage.getItem("pikboda-stock") || "{}");
        const prices = JSON.parse(localStorage.getItem("pikboda-prices") || "{}");
        if (
            !stock || typeof stock !== "object" || Array.isArray(stock) ||
            !prices || typeof prices !== "object" || Array.isArray(prices)
        ) {
            throw new Error("Stored prices or stock have an invalid format.");
        }
        return {
            stock,
            prices
        };
    } catch {
        throw new Error("The prices stored on this device could not be read.");
    }
}

function renderStock() {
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
                            value="${inventory.stock[key] ?? 0}" aria-label="${brandName} ${sizeName} available stock">
                    </label>
                    <label>
                        <span>Price (KSh)</span>
                        <input type="number" name="price-${key}" min="0" step="1"
                            value="${inventory.prices[key] ?? ""}" placeholder="Enter price"
                            aria-label="${brandName} ${sizeName} price">
                    </label>
                </div>
            `;
            field.appendChild(sizeFields);
        });

        stockGrid.appendChild(field);
    });
}

async function showStockSection() {
    loginSection.hidden = true;
    stockSection.hidden = false;
    inventoryLoaded = false;
    saveButton.disabled = true;
    saveStatus.textContent = "Loading shared prices and stock...";

    try {
        let foundLocalInventory = false;
        inventory = await window.PikBodaInventory.load();
        const hasSharedInventory =
            Object.keys(inventory.stock).length > 0 ||
            Object.keys(inventory.prices).length > 0;
        if (!hasSharedInventory) {
            const legacyInventory = getLegacyInventory();
            const hasLegacyInventory =
                Object.keys(legacyInventory.stock).length > 0 ||
                Object.keys(legacyInventory.prices).length > 0;
            if (hasLegacyInventory) {
                inventory = legacyInventory;
                foundLocalInventory = true;
                saveStatus.textContent =
                    "Found prices and stock on this device. Review them and save to share them across devices.";
            }
        }
        inventoryLoaded = true;
        saveButton.disabled = false;
        renderStock();
        if (!foundLocalInventory) {
            saveStatus.textContent = "";
        }
    } catch (error) {
        inventoryLoaded = false;
        saveButton.disabled = true;
        showInventoryError(error);
    }
}

if (recoverySection.hidden && sessionStorage.getItem(managementSessionKey)) {
    showStockSection();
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

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.textContent = "";
    loginStatus.textContent = "";

    const email = document.getElementById("management-email").value.trim();
    const password = document.getElementById("management-password").value;

    try {
        const session = await window.PikBodaInventory.signIn(email, password);
        sessionStorage.setItem(managementSessionKey, session.access_token);
        await showStockSection();
    } catch (error) {
        loginError.textContent = `Unable to sign in: ${error.message}`;
    }
});

recoveryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    recoveryError.textContent = "";
    recoveryStatus.textContent = "";

    if (!recoveryAccessToken) {
        recoveryError.textContent = "This recovery link is invalid or expired. Request a new password recovery email.";
        return;
    }

    const newPassword = document.getElementById("management-new-password").value;
    const confirmation = document.getElementById("management-confirm-password").value;
    if (newPassword !== confirmation) {
        recoveryError.textContent = "The passwords do not match.";
        return;
    }

    const recoveryButton = recoveryForm.querySelector('button[type="submit"]');
    recoveryButton.disabled = true;
    recoveryStatus.textContent = "Updating your password...";
    try {
        await window.PikBodaInventory.updatePassword(recoveryAccessToken, newPassword);
        recoveryAccessToken = "";
        sessionStorage.removeItem(managementSessionKey);
        recoverySection.hidden = true;
        loginSection.hidden = false;
        recoveryForm.reset();
        loginStatus.textContent = "Password updated. Sign in with your new password.";
    } catch (error) {
        recoveryError.textContent = `Unable to update password: ${error.message}`;
        recoveryStatus.textContent = "";
    } finally {
        recoveryButton.disabled = false;
    }
});

stockForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!inventoryLoaded) {
        saveStatus.textContent = "Prices and stock are not loaded. Reload before saving.";
        return;
    }

    const nextInventory = {
        stock: { ...inventory.stock },
        prices: { ...inventory.prices }
    };

    stockGrid.querySelectorAll('input[name^="stock-"]').forEach((input) => {
        const key = input.name.replace("stock-", "");
        nextInventory.stock[key] = Math.max(0, Math.floor(Number(input.value) || 0));
        input.value = nextInventory.stock[key];
    });

    stockGrid.querySelectorAll('input[name^="price-"]').forEach((input) => {
        const key = input.name.replace("price-", "");
        const price = Number(input.value);
        if (input.value !== "" && Number.isFinite(price) && price >= 0) {
            nextInventory.prices[key] = Math.floor(price);
            input.value = nextInventory.prices[key];
        } else {
            delete nextInventory.prices[key];
            input.value = "";
        }
    });

    saveButton.disabled = true;
    saveStatus.textContent = "Saving shared prices and stock...";

    try {
        inventory = await window.PikBodaInventory.save(
            nextInventory,
            sessionStorage.getItem(managementSessionKey)
        );
        renderStock();
        saveStatus.textContent = "Prices and stock saved for all devices.";
    } catch (error) {
        showInventoryError(error);
    } finally {
        saveButton.disabled = false;
    }
});

document.getElementById("management-signout").addEventListener("click", () => {
    sessionStorage.removeItem(managementSessionKey);
    stockSection.hidden = true;
    loginSection.hidden = false;
    loginForm.reset();
    loginError.textContent = "";
    saveStatus.textContent = "";
});
