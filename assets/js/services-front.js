// ========================================
// EJAR GROUP SARL - DATABASE SERVICES
// ========================================

document.addEventListener("DOMContentLoaded", loadServices);

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

function slugifyServiceName(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

async function loadServices() {
    const container = document.getElementById("servicesContainer");
    if (!container) return;

    try {
        const [services, groups] = await Promise.all([
            Api.publicGet("/services/public"),
            Api.publicGet("/service-groups/public")
        ]);

        if (!Array.isArray(groups) || groups.length === 0) {
            container.innerHTML = '<p class="text-center">Our services are currently being updated. Please contact EJAR GROUP SARL.</p>';
            return;
        }

        if (!Array.isArray(services) || services.length === 0) {
            container.innerHTML = '<p class="text-center">Our services are currently being updated. Please contact EJAR GROUP SARL.</p>';
            return;
        }

        const activeServices = services.filter(service =>
            service.status === "active"
        );

        let serviceNumber = 0;
        let output = '<div class="row">';

        groups.forEach(group => {
            const groupServices = activeServices.filter(service =>
                Number(service.group_id) === Number(group.id)
            );

            // Show every active group, even when it has no services yet.

            output += `
                <div class="col-lg-12">
                    <article class="service-group-banner">
                        ${group.image
                            ? `<img src="${escapeHTML(API.assetUrl(group.image))}" alt="${escapeHTML(group.name)}" loading="lazy">`
                            : ""}
                        <div class="service-group-banner__content">
                            <h3 id="service-group-${escapeHTML(group.slug)}" class="service-group-title">${escapeHTML(group.name)}</h3>
                            ${group.description ? `<p>${escapeHTML(group.description)}</p>` : ""}
                        </div>
                    </article>
                </div>
            `;

            const categories = [];

            groupServices.forEach(service => {
                const categoryName = service.category_name || "Other Services";

                if (!categories.includes(categoryName)) {
                    categories.push(categoryName);
                }
            });

            categories.forEach(categoryName => {
                const categoryServices = groupServices.filter(
                    service => (service.category_name || "Other Services") === categoryName
                );

                if (!categoryServices.length) return;

                output += `
                    <div class="col-lg-12">
                        <h4 id="service-category-${escapeHTML(slugifyServiceName(categoryName))}" class="service-group-title">${escapeHTML(categoryName)}</h4>
                    </div>
                `;

                categoryServices.forEach(service => {
                    serviceNumber++;

                    const imageHTML = service.image
                        ? `<img class="service-card-image" src="${escapeHTML(API.assetUrl(service.image))}" alt="${escapeHTML(service.title)}" loading="lazy">`
                        : "";

                    const icon = escapeHTML(service.icon || "fas fa-briefcase");
                    const title = escapeHTML(service.title);

                    const descriptionItems = String(service.description || "")
                        .split(";")
                        .map(item => item.trim())
                        .filter(Boolean);

                    const descriptionHTML = descriptionItems.length
                        ? `<ul class="check-list">
                            ${descriptionItems.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
                           </ul>`
                        : `<p>${escapeHTML(service.short_description || "")}</p>`;

                    const url = service.slug
                        ? "service-detail.html?slug=" + encodeURIComponent(service.slug)
                        : "";

                    const readMoreHTML = url
                        ? `<div class="green-button mt-3">
                               <a href="${url}">Read More</a>
                           </div>`
                        : "";

                    output += `
                        <div class="col-lg-4 col-md-6">
                            <article class="enterprise-card">
                                ${imageHTML}
                                <i class="${icon}"></i>
                                <h2>${serviceNumber}. ${title}</h2>
                                ${descriptionHTML}
                                ${readMoreHTML}
                            </article>
                        </div>
                    `;
                });
            });
        });

        output += "</div>";

        container.innerHTML = serviceNumber
            ? output
            : '<p class="text-center">Our services are currently being updated. Please contact EJAR GROUP SARL.</p>';

        renderDivisionLinks(groups);

        if (window.location.hash) {
            requestAnimationFrame(() => {
                const target = document.querySelector(window.CSS && CSS.escape
                    ? CSS.escape(window.location.hash.slice(1)).replace(/^/, "#")
                    : window.location.hash);
                if (target) {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            });
        }

        console.log("Services loaded from database:", serviceNumber);

    } catch (error) {
        console.error("Unable to load database services:", error);

        container.innerHTML = `
            <p class="text-center">
                Unable to load services right now. Please try again later.
            </p>
        `;
    }
}


function renderDivisionLinks(groups) {
    const container = document.getElementById("division-links");
    if (!container) return;

    container.innerHTML = "";

    groups.filter(group =>
        ["perfect-cleaners", "swift-moves"].includes(String(group.slug))
    ).forEach(group => {
        const link = document.createElement("a");
        link.href = "our-services.html#service-group-" + encodeURIComponent(group.slug);
        link.textContent = group.name;
        container.appendChild(link);
    });
}
