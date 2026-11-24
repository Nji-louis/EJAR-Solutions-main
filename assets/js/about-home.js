// ========================================
// EJAR GROUP SARL - HOMEPAGE ABOUT SECTION
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    loadHomepageAbout();
});

async function loadHomepageAbout() {
    try {
        const [about, pillars] = await Promise.all([
            Api.publicGet("/homepage/public/about"),
            Api.publicGet("/homepage/public/about/pillars")
        ]);

        if (about && typeof about === "object") {
            renderAboutContent(about);
        }

        if (Array.isArray(pillars)) {
            renderAboutPillars(pillars);
        }

    } catch (error) {
        console.error("Homepage About error:", error);
    }
}

// Safely insert text into HTML
function aboutEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Only allow safe relative or HTTP(S) links
function aboutSafeUrl(value) {
    const url = String(value || "").trim();

    if (!url || /^(javascript|data|vbscript):/i.test(url)) {
        return "";
    }

    if (/^[a-z][a-z0-9+.-]*:/i.test(url) && !/^https?:\/\//i.test(url)) {
        return "";
    }

    return url;
}

// ========================================
// RENDER ABOUT COMPANY INFORMATION
// ========================================

function renderAboutContent(about) {
    const section = document.getElementById("aboutSection");

    if (!section) return;

    const sectionLabel = section.querySelector(".section-heading h6");
    const mainHeading = section.querySelector("#about-title");
    const rightContent = section.querySelector(".right-content");

    if (sectionLabel) {
        sectionLabel.textContent = about.section_label || "";
    }

    if (mainHeading) {
        mainHeading.textContent = about.heading || "";
    }

    if (!rightContent) return;

    // Build the complete company profile from dashboard data.
    rightContent.replaceChildren();

    if (about.company_heading) {
        const heading = document.createElement("h3");
        heading.textContent = about.company_heading;
        rightContent.appendChild(heading);
    }

    const descriptions = [
        about.description,
        about.description2,
        about.description3,
        about.description4,
        about.description5
    ];

    descriptions.forEach(value => {
        if (!value || !String(value).trim()) return;

        const paragraph = document.createElement("p");
        paragraph.textContent = value;
        rightContent.appendChild(paragraph);
    });

    if (about.slogan) {
        const paragraph = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = about.slogan;
        paragraph.appendChild(strong);
        rightContent.appendChild(paragraph);
    }

    const buttonUrl = aboutSafeUrl(about.button_url);

    if (about.button_text && buttonUrl) {
        const buttonContainer = document.createElement("div");
        buttonContainer.className = "green-button";

        const link = document.createElement("a");
        link.textContent = about.button_text;
        link.href = buttonUrl;

        buttonContainer.appendChild(link);
        rightContent.appendChild(buttonContainer);
    }
}

// ========================================
// RENDER ABOUT BUSINESS PILLARS
// ========================================

function getPillarTabLabel(title) {
    const labels = {
        "Business Compliance": "Compliance",
        "Financial Management": "Financial",
        "Business Growth": "Growth",
        "Capacity Building": "Capacity"
    };

    return labels[title] || title;
}

function renderAboutPillars(pillars) {
    const section = document.getElementById("aboutSection");

    if (!section) return;

    const menu = section.querySelector(".naccs .menu");
    const panels = section.querySelector(".naccs ul.nacc");

    if (!menu || !panels) return;

    const activePillars = pillars.filter(pillar =>
        pillar.status === "active"
    );

    if (!activePillars.length) return;

    menu.innerHTML = activePillars.map((pillar, index) => `
        <div class="${index === 0 ? "active " : ""}gradient-border">
            <span>${aboutEscape(getPillarTabLabel(pillar.pillar_title))}</span>
        </div>
    `).join("");

    panels.innerHTML = activePillars.map((pillar, index) => {
        const rows = [1, 2, 3];

        const column1 = pillar.column1_heading || "Who We Help";
        const column2 = pillar.column2_heading || "What We Do";
        const column3 = pillar.column3_heading || "Why It Matters";

        return `
            <li class="${index === 0 ? "active" : ""}">
                <div>
                    <div class="main-list">
                        <span class="title">${aboutEscape(pillar.pillar_title)}</span>
                        <span class="title">${aboutEscape(column1)}</span>
                        <span class="title">${aboutEscape(column2)}</span>
                        <span class="title">${aboutEscape(column3)}</span>
                    </div>

                    ${rows.map((number, rowIndex) => `
                        <div class="list-item ${rowIndex === 2 ? "last-item" : ""}">
                            <span class="item item-title">${aboutEscape(pillar[`row${number}_item`])}</span>
                            <span class="item">${aboutEscape(pillar[`row${number}_audience`])}</span>
                            <span class="item">${aboutEscape(pillar[`row${number}_service`])}</span>
                            <span class="item">${aboutEscape(pillar[`row${number}_benefit`])}</span>
                        </div>
                    `).join("")}
                </div>
            </li>
        `;
    }).join("");

    // Preserve the existing custom.js tab interaction and sizing.
    const firstPanel = panels.querySelector("li.active");

    if (firstPanel) {
        panels.style.height = firstPanel.offsetHeight + "px";
    }
}
