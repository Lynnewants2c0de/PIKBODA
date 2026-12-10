const customerSignedIn =
    sessionStorage.getItem("pikboda-customer-signed-in") === "authenticated" ||
    localStorage.getItem("pikboda-customer-signed-in") === "authenticated";
const storedCustomer = (() => {
    try {
        return JSON.parse(localStorage.getItem("pikboda-customer")) || null;
    } catch {
        return null;
    }
})();

document.querySelectorAll(".header-signin").forEach((link) => {
    if (link.href.includes("signin.html") && customerSignedIn && storedCustomer) {
        link.textContent = storedCustomer.name || "My account";
        link.setAttribute("aria-label", "Customer account");
    }
});
