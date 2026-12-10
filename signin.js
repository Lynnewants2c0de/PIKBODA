const signInForm = document.getElementById("signin-form");
const signInNotice = document.getElementById("signin-notice");
const accountModeToggle = document.getElementById("account-mode-toggle");
const accountModeHelp = document.getElementById("account-mode-help");
const signupNameField = document.getElementById("signup-name-field");
const signinName = document.getElementById("signin-name");
const signinHeading = document.getElementById("signin-heading");
const signinIntro = document.querySelector(".signin-intro");
const submitButton = signInForm?.querySelector('button[type="submit"]');
const signinSignout = document.getElementById("signin-signout");
let accountMode = "signin";

function setAccountMode(mode) {
    accountMode = mode;
    const isSignup = mode === "signup";

    signinHeading.textContent = isSignup ? "Create account" : "Sign in";
    signinIntro.textContent = isSignup
        ? "Create your first PikBoda account."
        : "Enter your account details below.";
    signupNameField.hidden = !isSignup;
    signinName.required = isSignup;
    submitButton.textContent = isSignup ? "Sign up" : "Sign in";
    accountModeHelp.textContent = isSignup ? "Already have an account?" : "New to PikBoda?";
    accountModeToggle.textContent = isSignup ? "Sign in" : "Create an account";
    signInNotice.textContent = isSignup
        ? "First-time customers can create an account on this device."
        : "Sign in to manage your PikBoda account.";
}

accountModeToggle?.addEventListener("click", (event) => {
    event.preventDefault();
    setAccountMode(accountMode === "signup" ? "signin" : "signup");
});

if (signInForm && signInNotice) {
    signInForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (accountMode === "signup") {
            const customer = {
                name: document.getElementById("signin-name").value.trim(),
                email: document.getElementById("signin-email").value.trim(),
                password: document.getElementById("signin-password").value,
                phone: document.getElementById("signin-phone").value.trim(),
                location: document.getElementById("signin-location").value.trim()
            };

            if (!customer.name) {
                signInNotice.textContent = "Enter your full name.";
                return;
            }

            localStorage.setItem("pikboda-customer", JSON.stringify(customer));
            sessionStorage.setItem("pikboda-customer-signed-in", "authenticated");
            localStorage.setItem("pikboda-customer-signed-in", "authenticated");
            signInNotice.textContent = "Account created successfully.";
            signinSignout.hidden = false;
            const savedCustomer = (() => {
                try {
                    return JSON.parse(localStorage.getItem("pikboda-customer")) || null;
                } catch {
                    return null;
                }
            })();

            if (savedCustomer) {
                document.getElementById("signin-email").value = savedCustomer.email || "";
                document.getElementById("signin-phone").value = savedCustomer.phone || "";
                document.getElementById("signin-location").value = savedCustomer.location || "";
            }

            if (
                localStorage.getItem("pikboda-customer-signed-in") === "authenticated" ||
                sessionStorage.getItem("pikboda-customer-signed-in") === "authenticated"
            ) {
                sessionStorage.setItem("pikboda-customer-signed-in", "authenticated");
                signinSignout.hidden = false;
            }

            setAccountMode("signin");
            document.getElementById("signin-email").value = customer.email;
            document.getElementById("signin-phone").value = customer.phone;
            document.getElementById("signin-location").value = customer.location;
            document.getElementById("signin-password").value = "";
            document.getElementById("signin-name").value = customer.name;
            return;
        }

        const storedCustomer = JSON.parse(localStorage.getItem("pikboda-customer") || "null");
        const email = document.getElementById("signin-email").value.trim();
        const password = document.getElementById("signin-password").value;

        if (storedCustomer && storedCustomer.email === email && storedCustomer.password === password) {
            sessionStorage.setItem("pikboda-customer-signed-in", "authenticated");
            localStorage.setItem("pikboda-customer-signed-in", "authenticated");
            signInNotice.textContent = "Signed in successfully.";
            signinSignout.hidden = false;
        } else {
            signInNotice.textContent =
                "No matching account was found on this device. Create an account first.";
        }
    });
}

signinSignout?.addEventListener("click", () => {
    sessionStorage.removeItem("pikboda-customer-signed-in");
    localStorage.removeItem("pikboda-customer-signed-in");
    signinSignout.hidden = true;
    signInForm.reset();
    setAccountMode("signin");
    signInNotice.textContent = "Signed out successfully.";
});

setAccountMode("signin");
