// ========================================
// LOAD COUNTERS
// ========================================

async function loadCounters(){

    try{

        const counters = await Api.publicGet("/homepage/public/counters");

        const section =
            document.getElementById('countersSection');

        if(!section || !Array.isArray(counters) || !counters.length) return;

        section.innerHTML = `

        <div class="container py-5">

            <div class="row text-center">

                ${counters.map(counter => `

                    <div class="col-md-3 mb-4">

                        <i class="${counter.icon} fa-2x text-success mb-2"></i>

                        <h2>${counter.number}</h2>

                        <p>${counter.title}</p>

                    </div>

                `).join('')}

            </div>

        </div>`;

    }

    catch(err){

        console.error('Counters error', err);

    }

}

// ========================================
// LOAD WHY CHOOSE US
// ========================================

async function loadWhy(){

    try{

        const items = await Api.publicGet("/homepage/public/why");

        const section = document.getElementById("whySection");

        if(!section || !Array.isArray(items) || !items.length) return;

        const escapeHTML = value => String(value ?? "").replace(
            /[&<>"']/g,
            char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]
        );

        const validIcon = value =>
            /^[a-zA-Z0-9 _-]+$/.test(String(value || ""));

        const heading = section.querySelector(".section-heading");

        const cards = section.querySelector(".row.align-items-center > .col-lg-7 .row");

        if(!heading || !cards) return;

        cards.innerHTML = items.map(item => `

            <div class="col-md-6">
                <article class="expertise-card">

                    ${validIcon(item.icon)
                        ? `<i class="${escapeHTML(item.icon)}"></i>`
                        : ""}

                    <h3>${escapeHTML(item.title)}</h3>

                    <p>${escapeHTML(item.description)}</p>

                    ${item.image
                        ? `<img src="${escapeHTML(API.assetUrl(item.image))}"
                                alt="${escapeHTML(item.title)}"
                                loading="lazy"
                                class="img-fluid mt-3">`
                        : ""}

                </article>
            </div>

        `).join("");

    }
    catch(err){

        console.error("Why Choose Us error:", err);

    }

}

// ========================================
// LOAD PARTNERS
// ========================================

async function loadPartners(){

    try{

        const partners = await Api.publicGet("/homepage/public/partners");

        const section =
            document.getElementById('partnersSection');

        if(!section || !Array.isArray(partners) || !partners.length) return;

        section.innerHTML = `

        <div class="container py-5 text-center">

            <h2 class="mb-5">Our Partners</h2>

            <div class="row justify-content-center align-items-center">

                ${partners.map(partner => `

                    <div class="col-6 col-md-3 mb-4">

                        ${partner.website
                            ? `<a href="${partner.website}" target="_blank">`
                            : ''}

                        <img src="${API.assetUrl(partner.logo)}"
                             class="img-fluid"
                             alt="${partner.name}">

                        ${partner.website ? '</a>' : ''}

                    </div>

                `).join('')}

            </div>

        </div>`;

    }

    catch(err){

        console.error('Partners error', err);

    }

}

// ========================================
// INIT
// ========================================

document.addEventListener('DOMContentLoaded', () => {

    loadCounters();
    loadWhy();
    loadPartners();

});

// ========================================
// LOAD HERO SLIDES FROM LIVE API
// ========================================

async function loadHero() {

    try {

        const slides = await Api.publicGet("/homepage/public/hero");

        if (!Array.isArray(slides) || !slides.length) {
            return;
        }

        const slider = document.getElementById("heroSlider");
        const wrapper = slider?.querySelector(".swiper-wrapper");

        if (!wrapper) return;

        const escapeHTML = value => String(value ?? "").replace(
            /[&<>"']/g,
            char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]
        );

        const safeLink = value => {
            const url = String(value || "").trim();

            if (/^(javascript|data|vbscript):/i.test(url)) {
                return "";
            }

            return url;
        };

        const createButton = (text, url, buttonClass) => {

            if (!text || !url) return "";

            const safeUrl = safeLink(url);

            if (!safeUrl) return "";

            return `
                <div class="${buttonClass}">
                    <a href="${escapeHTML(safeUrl)}">
                        ${escapeHTML(text)}
                    </a>
                </div>
            `;
        };

        const slideHTML = slides.map((slide, index) => {

            const image = API.assetUrl(slide.image);

            const background = image
                ? `background-image: url('${escapeHTML(image)}')`
                : "";

            return `
                <div class="swiper-slide">

                    <div class="slide-inner ejar-slide"
                         style="${background}">

                        <div class="container">

                            <div class="row">

                                <div class="col-lg-8">

                                    <div class="header-text">

                                        ${slide.subtitle ? `
                                            <span class="eyebrow-pill">
                                                ${escapeHTML(slide.subtitle)}
                                            </span>
                                        ` : ""}

                                        <h2>
                                            ${escapeHTML(slide.title)}
                                        </h2>

                                        <div class="div-dec"></div>

                                        <p>
                                            ${escapeHTML(slide.description)}
                                        </p>

                                        <div class="buttons">

                                            ${createButton(
                                                slide.button1_text,
                                                slide.button1_url,
                                                "green-button"
                                            )}

                                            ${createButton(
                                                slide.button2_text,
                                                slide.button2_url,
                                                "orange-button"
                                            )}

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>
            `;

        }).join("");

        // Destroy the existing Swiper before replacing its slides.
        if (
            window.swiper &&
            typeof window.swiper.destroy === "function"
        ) {
            window.swiper.destroy(true, true);
        }

        wrapper.innerHTML = slideHTML;

        // Reinitialize the existing Swiper with its original settings.

        if (
            typeof Swiper !== "undefined" &&
            window.swiperOptions
        ) {
            window.swiper = new Swiper(
                "#heroSlider",
                window.swiperOptions
            );
        }

        console.log("Homepage hero slides loaded successfully.");

    }

    catch (error) {

        console.error("Homepage hero error:", error);

    }

}

// ========================================
// INITIALIZE LIVE HERO
// ========================================

document.addEventListener("DOMContentLoaded", loadHero);

