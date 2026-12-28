// ========================================
// EJAR GROUP SARL - PUBLIC SETTINGS
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    loadPublicSettings();

});


// ========================================
// LOAD PUBLIC SETTINGS
// ========================================

async function loadPublicSettings() {

    try {

        const response =
            await fetch(`${API.BASE_URL}/settings/public`);

        if (!response.ok) {

            throw new Error(
                `Settings request failed: ${response.status}`
            );

        }

        const data = await response.json();

        if (!data.success || !data.settings) {

            throw new Error(
                "Invalid settings response."
            );

        }

        applyPublicSettings(data.settings);

    }

    catch (error) {

        console.error(
            "Public Settings Error:",
            error
        );

        applyPublicSettings({
            facebook: "https://facebook.com/ejargroupsarl",
            instagram: "https://instagram.com/ejargroup",
            linkedin: "https://linkedin.com/company/ejargroup",
            youtube: "https://youtube.com/@ejargroup",
            phone: "237695129507"
        });

    }

}


// ========================================
// APPLY SETTINGS TO FRONTEND
// ========================================

function applyPublicSettings(settings) {

    // ------------------------------------
    // COMPANY NAME
    // ------------------------------------

    document
        .querySelectorAll("[data-setting='company_name']")
        .forEach(element => {

            element.textContent =
                settings.company_name || "";

        });


    // ------------------------------------
    // ADDRESS
    // ------------------------------------

    document
        .querySelectorAll("[data-setting='address']")
        .forEach(element => {

            element.textContent =
                settings.address || "";

        });


    // ------------------------------------
    // PHONE
    // ------------------------------------

    document
        .querySelectorAll("[data-setting='phone']")
        .forEach(element => {

            element.textContent =
                settings.phone || "";

            if (element.tagName === "A") {

                element.href =
                    `tel:${settings.phone}`;

            }

        });


    // ------------------------------------
    // EMAIL
    // ------------------------------------

    document
        .querySelectorAll("[data-setting='email']")
        .forEach(element => {

            element.textContent =
                settings.email || "";

            if (element.tagName === "A") {

                element.href =
                    `mailto:${settings.email}`;

            }

        });


    // ------------------------------------
    // WEBSITE
    // ------------------------------------

    document
        .querySelectorAll("[data-setting='website']")
        .forEach(element => {

            element.textContent =
                settings.website || "";

            if (element.tagName === "A") {

                element.href =
                    settings.website || "#";

            }

        });


    // ------------------------------------
    // SOCIAL LINKS
    // ------------------------------------

    applySocialLink(
        "facebook",
        settings.facebook
    );

    applySocialLink(
        "linkedin",
        settings.linkedin
    );

    applySocialLink(
        "instagram",
        settings.instagram
    );

    applySocialLink(
        "youtube",
        settings.youtube
    );

    applySocialLink(
        "tiktok",
        settings.tiktok
    );

    applySocialLink(
        "whatsapp",
        settings.whatsapp || settings.phone
    );


    // ------------------------------------
    // LOGO
    // ------------------------------------

    document
        .querySelectorAll("[data-setting-logo]")
        .forEach(element => {

            if (settings.logo) {

                element.src =
                    API.assetUrl(settings.logo);

            }

            if (settings.company_name) {

                element.alt =
                    settings.company_name;

            }

        });

    [
        "ejar_brand_image",
        "cleaners_brand_image",
        "swift_brand_image"
    ].forEach(function (key) {
        if (!settings[key]) return;

        document
            .querySelectorAll('[data-setting-brand-image="' + key + '"]')
            .forEach(function (element) {
                element.src = API.assetUrl(settings[key]);
            });
    });

}


// ========================================
// SOCIAL LINK HELPER
// ========================================

function applySocialLink(type, url) {

    if (!url) return;

    let href = String(url).trim();

    if (type === "whatsapp") {
        const firstNumber = href.split("/")[0];
        let digits = firstNumber.replace(/\D/g, "");
        if (digits.length > 8 && digits.charAt(0) === "0") digits = "237" + digits.slice(1);
        href = digits ? `https://wa.me/${digits}` : "";
    } else if (!/^(?:https?:)?\/\//i.test(href)) {
        href = `https://${href}`;
    }

    if (!href) return;

    document
        .querySelectorAll(
            `[data-setting-social="${type}"]`
        )
        .forEach(element => {

            element.href = href;
            element.hidden = false;

        });

}