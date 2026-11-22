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

async function loadServices() {
    const container = document.getElementById("servicesContainer");

    if (!container) return;

    try {
        const services = await Api.publicGet("/services/public");

        if (!Array.isArray(services) || services.length === 0) {
            container.innerHTML = `
                <div class="row">
                    <div class="col-lg-12">
                        <p class="text-center">Our services are currently being updated. Please contact EJAR GROUP SARL for assistance.</p>
                    </div>
                </div>
            `;
            return;
        }

        const categories = new Map();

        services
            .filter(service => service.status === "active")
            .forEach(service => {
                const category = service.category_name || "Other Services";

                if (!categories.has(category)) {
                    categories.set(category, []);
                }

                categories.get(category).push(service);
            });

        let serviceNumber = 0;
        let output = '<div class="row">';

        categories.forEach((categoryServices, categoryName) => {
            output += `
                <div class="col-lg-12">
                    <h3 class="service-group-title">${escapeHTML(categoryName)}</h3>
                </div>
            `;

            categoryServices.forEach(service => {
                serviceNumber++;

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

                const readMoreURL = String(service.read_more_url || "").trim();
                const readMoreHTML = readMoreURL && !/^\s*javascript:/i.test(readMoreURL)
                    ? `<div class="green-button mt-3">
                           <a href="${escapeHTML(readMoreURL)}">Read More</a>
                       </div>`
                    : "";

                output += `
                    <div class="col-lg-4 col-md-6">
                        <article class="enterprise-card">
                            <i class="${icon}"></i>
                            <h2>${serviceNumber}. ${title}</h2>
                            ${descriptionHTML}
                            ${readMoreHTML}
                        </article>
                    </div>
                `;
            });
        });

        output += "</div>";
        container.innerHTML = output;

        console.log("Services loaded from database:", serviceNumber);

    } catch (error) {
        console.error("Unable to load database services:", error);

        container.innerHTML = `
            <div class="row">
                <div class="col-lg-12">
                    <p class="text-center">Unable to load services right now. Please try again later.</p>
                </div>
            </div>
        `;
    }
}
