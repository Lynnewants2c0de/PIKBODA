const brands = {
    "k-gas": "K-Gas",
    totalenergies: "TotalEnergies",
    "rubis-gas": "Rubis Gas",
    progas: "ProGas",
    "taifa-gas": "Taifa Gas",
    "lake-gas": "Lake Gas",
    hassgas: "HassGas",
    hashigas: "Hashi Gas",
    supagas: "SupaGas",
    "afri-gas": "Afri Gas",
    mix: "Mix",
    "ola-energy": "OLA Energy",
    other: "Other"
};

const brandImages = {
    "k-gas": {
        "6kg": "images/Kgas 6 kg.jpg",
        "13kg": "images/KGAS13.jpg"
    },
    totalenergies: {
        "6kg": "images/Total6.jpg",
        "13kg": "images/TOTAL13.jpg"
    },
    "rubis-gas": {
        "6kg": "images/Rubis 6 kg.jpg",
        "13kg": "images/Rubis 13.jpg"
    },
    progas: {
        "6kg": "images/Pro gas 6kg.jpg",
        "13kg": "images/Pro Gas 13kg.jpg"
    },
    "taifa-gas": {
        "6kg": "images/Taifa gas 6kg.jpg",
        "13kg": "images/Taifa 13 kg.jpg"
    },
    "lake-gas": {
        "13kg": "images/Lake gas 13 kg.jpg"
    },
    hassgas: {
        "6kg": "images/Hass 6 kg.jpg",
        "13kg": "images/Hass 13 kg.jpg"
    },
    hashigas: {
        "6kg": "images/HASHI6.jpg",
        "13kg": "images/HASHI13.jpg"
    },
    supagas: {
        "6kg": "images/Supa gas 6 kg.jpg",
        "13kg": "images/Supa gas 13 kg.jpg"
    },
    "afri-gas": {
        "6kg": "images/Afri 6kg.jpg"
    },
    "ola-energy": {
        "6kg": "images/OLA6.jpg",
        "13kg": "images/Ola 13 kg.jpg"
    },
};

document.querySelectorAll("[data-brand-size]").forEach((select) => {
    const size = select.dataset.brandSize;
    const detailsButton = document.querySelector(
        `[data-brand-details-for="${size}"]`
    );
    const orderLink = document.querySelector(`[data-brand-order-for="${size}"]`);
    const stockStatus = document.querySelector(`[data-stock-size="${size}"]`);
    const priceStatus = document.querySelector(`[data-price-size="${size}"]`);
    const customBrandField = document.querySelector(`[data-custom-brand-for="${size}"]`);
    const customBrandInput = document.getElementById(`custom-brand-${size}`);

    if (!detailsButton) {
        return;
    }

    customBrandInput?.addEventListener("input", () => {
        const isOther = select.value === "other";
        const hasCustomBrand = Boolean(customBrandInput.value.trim());
        detailsButton.disabled = isOther && !hasCustomBrand;
        if (orderLink) {
            const stock = JSON.parse(localStorage.getItem("pikboda-stock") || "{}");
            const count = stock[`${select.value}-${size}`];
            if ((isOther && !hasCustomBrand) || (Number.isInteger(count) && count <= 0)) {
                orderLink.setAttribute("aria-disabled", "true");
            } else {
                orderLink.removeAttribute("aria-disabled");
            }
        }
    });

    select.addEventListener("change", () => {
        const isOther = select.value === "other";
        if (customBrandField) {
            customBrandField.hidden = !isOther;
        }
        if (!isOther && customBrandInput) {
            customBrandInput.value = "";
        }
        detailsButton.disabled = !brands[select.value] || (isOther && !customBrandInput?.value.trim());
        if (orderLink) {
            if (!select.value || (isOther && !customBrandInput?.value.trim())) {
                orderLink.setAttribute("aria-disabled", "true");
                orderLink.removeAttribute("href");
            } else {
                orderLink.removeAttribute("aria-disabled");
                const stock = JSON.parse(localStorage.getItem("pikboda-stock") || "{}");
                const prices = JSON.parse(localStorage.getItem("pikboda-prices") || "{}");
                const selectedBrand = isOther ? customBrandInput.value.trim() : brands[select.value];
                const count = stock[`${select.value}-${size}`];
                const price = prices[`${select.value}-${size}`];
                orderLink.href = getWhatsAppOrderUrl(selectedBrand, size, price);
                if (Number.isInteger(count) && count <= 0) {
                    orderLink.setAttribute("aria-disabled", "true");
                    orderLink.removeAttribute("href");
                }
            }
        }
        if (!stockStatus) {
            return;
        }
        if (!select.value) {
            stockStatus.textContent = "";
            if (priceStatus) priceStatus.textContent = "";
            return;
        }
        const stock = JSON.parse(localStorage.getItem("pikboda-stock") || "{}");
        const prices = JSON.parse(localStorage.getItem("pikboda-prices") || "{}");
        const count = stock[`${select.value}-${size}`];
        const price = prices[`${select.value}-${size}`];
        const stockText = Number.isInteger(count)
            ? `${count > 0 ? `${count} available` : "Currently out of stock"}`
            : "Stock not set";
        const priceText = Number.isInteger(price)
            ? `KSh ${price.toLocaleString()}`
            : "Price not set";
        stockStatus.textContent = `${stockText} | ${priceText}`;
        if (priceStatus) {
            priceStatus.textContent = Number.isInteger(price)
                ? `Price: KSh ${price.toLocaleString()}`
                : "Price not set";
        }
        if (orderLink) {
            if (Number.isInteger(count) && count <= 0) {
                orderLink.setAttribute("aria-disabled", "true");
                orderLink.classList.add("order-unavailable");
            } else {
                orderLink.classList.remove("order-unavailable");
                if (select.value && !(isOther && !customBrandInput?.value.trim())) {
                    orderLink.removeAttribute("aria-disabled");
                } else {
                    orderLink.setAttribute("aria-disabled", "true");
                }
            }
        }
    });

    detailsButton.addEventListener("click", () => {
        if (!brands[select.value]) {
            return;
        }
        if (select.value === "other" && !customBrandInput?.value.trim()) {
            customBrandInput?.focus();
            return;
        }

        const query = new URLSearchParams({
            brand: select.value,
            size,
            customBrand: select.value === "other" ? customBrandInput?.value.trim() : ""
        });
        window.location.href = `brand.html?${query.toString()}`;
    });
});

const brandName = document.getElementById("brand-name");
const cylinderSize = document.getElementById("cylinder-size");
const brandMessage = document.getElementById("brand-message");

function getWhatsAppOrderUrl(brand, size, price) {
    const pikbodaPhone = "254722681754";
    const customer = JSON.parse(localStorage.getItem("pikboda-customer") || "null");
    const isSignedIn =
        sessionStorage.getItem("pikboda-customer-signed-in") === "authenticated" ||
        localStorage.getItem("pikboda-customer-signed-in") === "authenticated";
    const cylinderSize = size === "6kg" ? "6 kg" : "13 kg";
    const priceText = Number.isInteger(price) ? `KSh ${price.toLocaleString()}` : "Price not set";

    if (!isSignedIn || !customer) {
        return "signin.html";
    }

    const message = [
        "Hello PikBoda, I would like to place an order.",
        "",
        `Name: ${customer.name || "Not provided"}`,
        `Phone: ${customer.phone || "Not provided"}`,
        `Email: ${customer.email || "Not provided"}`,
        `Delivery location: ${customer.location || "Not provided"}`,
        `Cylinder: ${brand} ${cylinderSize}`,
        `Price: ${priceText}`
    ].join("\n");

    return `https://wa.me/${pikbodaPhone}?text=${encodeURIComponent(message)}`;
}

if (brandName && cylinderSize && brandMessage) {
    const query = new URLSearchParams(window.location.search);
    const brand = query.get("brand") === "other" && query.get("customBrand")
        ? query.get("customBrand")
        : brands[query.get("brand")];
    const size = query.get("size");
    const validSize = size === "6kg" || size === "13kg";

    if (!brand || !validSize) {
        brandName.textContent = "Brand Not Found";
        cylinderSize.textContent = "";
        brandMessage.textContent =
            "Return to the cylinder options and select a valid brand and size.";
        const selectedPhoto = document.getElementById("brand-selected-photo");
        selectedPhoto?.closest(".brand-cylinder-options")?.setAttribute("hidden", "");
        document.querySelector(".brand-detail-card")?.classList.add("brand-detail-card-no-image");
    } else {
        brandName.textContent = brand;
        cylinderSize.textContent = `Selected cylinder size: ${size === "6kg" ? "6 kg" : "13 kg"}`;
        const prices = JSON.parse(localStorage.getItem("pikboda-prices") || "{}");
        const price = prices[`${query.get("brand")}-${size}`];
        const orderLink = document.getElementById("brand-order-now");
        if (orderLink) {
            orderLink.href = getWhatsAppOrderUrl(brand, size, price);
        }
        const stock = JSON.parse(localStorage.getItem("pikboda-stock") || "{}");
        const stockCount = stock[`${query.get("brand")}-${size}`];
        const priceText = Number.isInteger(price)
            ? `Price: KSh ${price.toLocaleString()}`
            : "Price not set";
        const brandPrice = document.getElementById("brand-cylinder-price");
        if (brandPrice) {
            brandPrice.textContent = Number.isInteger(price)
                ? `Price: KSh ${price.toLocaleString()}`
                : "Price not set";
        }
        if (Number.isInteger(stockCount)) {
            brandMessage.textContent =
                `${stockCount > 0 ? `${stockCount} available` : "Currently out of stock"} | ${priceText}. Confirm refill options with PikBoda.`;
        } else {
            brandMessage.textContent =
                `${priceText}. Confirm availability and refill options with PikBoda.`;
        }
        const brandOrderSummary = document.getElementById("brand-order-summary");
        if (brandOrderSummary) {
            brandOrderSummary.textContent =
                `Order summary: ${brand} - ${size === "6kg" ? "6 kg" : "13 kg"} cylinder${Number.isInteger(price) ? ` - KSh ${price.toLocaleString()}` : ""}`;
        }
        if (Number.isInteger(stockCount) && stockCount <= 0 && orderLink) {
            orderLink.setAttribute("aria-disabled", "true");
            orderLink.classList.add("order-unavailable");
            orderLink.removeAttribute("href");
            brandOrderSummary.textContent =
                `${brandOrderSummary.textContent} - Currently out of stock`;
        }
        const selectedPhoto = document.getElementById("brand-selected-photo");
        const selectedImageContainer = selectedPhoto?.closest(".brand-cylinder-options");
        const selectedImage = brandImages[query.get("brand")]?.[size];

        if (!selectedImage) {
            if (selectedImageContainer) {
                selectedImageContainer.hidden = true;
            }
            document.querySelector(".brand-detail-card")?.classList.add("brand-detail-card-no-image");
            brandMessage.textContent =
                "No brand image is available for this selection. Confirm availability, pricing, and refill options with PikBoda.";
        } else {
            brandMessage.textContent =
                "Confirm availability, pricing, and refill options with PikBoda.";
            if (selectedPhoto) {
                selectedPhoto.src = selectedImage;
                selectedPhoto.alt = `${brand} ${size === "6kg" ? "6 kg" : "13 kg"} gas cylinder`;
            }
        }
    }
}
