(function (global) {
    const config = global.PIKBODA_SUPABASE_CONFIG || {};
    const inventoryPath = "/rest/v1/pikboda_inventory";

    function getConfig() {
        const url = typeof config.url === "string" ? config.url.replace(/\/+$/, "") : "";
        const anonKey = typeof config.anonKey === "string" ? config.anonKey.trim() : "";

        if (!url || !anonKey) {
            throw new Error("Shared prices are not configured. Add the Supabase project URL and public anon key.");
        }

        try {
            new URL(url);
        } catch {
            throw new Error("The Supabase project URL is invalid.");
        }

        return { url, anonKey };
    }

    function getErrorMessage(payload, status) {
        if (payload && typeof payload === "object") {
            return payload.message || payload.msg || payload.error_description || payload.error || `Request failed (${status}).`;
        }
        return typeof payload === "string" && payload
            ? payload
            : `Request failed (${status}).`;
    }

    async function request(path, options) {
        const { url, anonKey } = getConfig();
        const headers = new Headers(options.headers || {});
        headers.set("apikey", anonKey);
        if (!headers.has("Authorization")) {
            headers.set("Authorization", `Bearer ${anonKey}`);
        }
        if (options.body && !headers.has("Content-Type")) {
            headers.set("Content-Type", "application/json");
        }

        const response = await fetch(`${url}${path}`, {
            ...options,
            headers
        });
        const responseText = await response.text();
        let payload = null;

        if (responseText) {
            try {
                payload = JSON.parse(responseText);
            } catch {
                payload = responseText;
            }
        }

        if (!response.ok) {
            throw new Error(getErrorMessage(payload, response.status));
        }
        return payload;
    }

    function normalizeInventory(row) {
        if (!row || typeof row !== "object") {
            throw new Error("No shared inventory record was found. Run the Supabase setup SQL.");
        }

        return {
            stock: row.stock && typeof row.stock === "object" ? row.stock : {},
            prices: row.prices && typeof row.prices === "object" ? row.prices : {}
        };
    }

    async function load() {
        const rows = await request(
            `${inventoryPath}?id=eq.main&select=stock,prices`,
            { method: "GET" }
        );
        if (!Array.isArray(rows) || rows.length === 0) {
            throw new Error("No shared inventory record was found. Run the Supabase setup SQL.");
        }
        return normalizeInventory(rows[0]);
    }

    async function signIn(email, password) {
        const session = await request("/auth/v1/token?grant_type=password", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });
        if (!session || !session.access_token) {
            throw new Error("Supabase did not return a valid sign-in session.");
        }
        return session;
    }

    async function updatePassword(accessToken, password) {
        if (!accessToken) {
            throw new Error("The password recovery link is invalid or expired.");
        }

        return request("/auth/v1/user", {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({ password })
        });
    }

    async function save(inventory, accessToken) {
        if (!accessToken) {
            throw new Error("Your management session has expired. Sign in again.");
        }

        const rows = await request(`${inventoryPath}?id=eq.main`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Prefer: "return=representation"
            },
            body: JSON.stringify({
                stock: inventory.stock,
                prices: inventory.prices,
                updated_at: new Date().toISOString()
            })
        });

        if (!Array.isArray(rows) || rows.length === 0) {
            throw new Error("The inventory was not updated. Check the management email in the Supabase update policy.");
        }
        return normalizeInventory(rows[0]);
    }

    global.PikBodaInventory = Object.freeze({ load, signIn, updatePassword, save });
})(window);
