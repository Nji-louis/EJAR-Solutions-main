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

            if (!groupServices.length) return;

            output += `
                <div class="col-lg-12">
                    <h3 class="service-group-title">${escapeHTML(group.name)}</h3>
                    ${group.description ? `<p>${escapeHTML(group.description)}</p>` : ""}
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
                        <h4 class="service-group-title">${escapeHTML(categoryName)}</h4>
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

                    const url = String(service.read_more_url || "").trim();

                    const readMoreHTML = url && !/^\s*javascript:/i.test(url)
                        ? `<div class="green-button mt-3">
                               <a href="${escapeHTML(url)}">Read More</a>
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
