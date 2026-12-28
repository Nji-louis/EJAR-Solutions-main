document.addEventListener("DOMContentLoaded", () => {
    loadHomepageServiceCategories();
});

async function loadHomepageServiceCategories() {
    const categoriesContainer = document.getElementById("homepageServiceCategories");
    const groupsContainer = document.getElementById("homepageServiceGroups");

    if (!categoriesContainer || !groupsContainer) return;

    const escapeHTML = (value) => {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    };

    const safeIcon = (icon) => {
        const value = String(icon || "").trim();

        if (
            value &&
            value.split(/\s+/).every(part => /^[a-zA-Z0-9_-]+$/.test(part))
        ) {
            return value;
        }

        return "fas fa-briefcase";
    };

    const slugify = (value) => String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    try {
        const [groups, categories, services] = await Promise.all([
            Api.publicGet("/service-groups/public"),
            Api.publicGet("/service-categories/public"),
            Api.publicGet("/services/public")
        ]);

        if (
            !Array.isArray(groups) ||
            !Array.isArray(categories) ||
            !Array.isArray(services)
        ) {
            throw new Error("Invalid homepage service data received.");
        }

        // Keep only services belonging to homepage-visible categories.
        const visibleCategoryIds = new Set(
            categories.map(category => Number(category.id))
        );

        const visibleServices = services.filter(service =>
            visibleCategoryIds.has(Number(service.category_id))
        );

        const renderCategory = (category) => {
            const categoryServices = visibleServices.filter(service =>
                Number(service.category_id) === Number(category.id)
            );

            const categoryIcon = safeIcon(categoryServices[0]?.icon);
            const categorySlug = slugify(category.name);
            const categoryUrl = `our-services.html#service-category-${encodeURIComponent(categorySlug)}`;

            const serviceLinks = categoryServices.map(service => {
                return `
                    <li>
                        <a href="${escapeHTML(categoryUrl)}">
                            <i class="${escapeHTML(safeIcon(service.icon))}" aria-hidden="true"></i>
                            ${escapeHTML(service.title)}
                            <i class="fas fa-arrow-right" aria-hidden="true"></i>
                        </a>
                    </li>
                `;
            }).join("");

            return `
                <div class="col-lg-6">
                    <article class="service-item service-category-card">
                        <i class="${escapeHTML(categoryIcon)}" aria-hidden="true"></i>
                        <h3><a href="${escapeHTML(categoryUrl)}">${escapeHTML(category.name)}</a></h3>
                        ${category.description ? `
                            <p>${escapeHTML(category.description)}</p>
                        ` : ""}
                        <ul class="service-subservices">
                            ${serviceLinks || `
                                <li>
                                    <a href="our-services.html">
                                        Explore our services
                                        <i class="fas fa-arrow-right" aria-hidden="true"></i>
                                    </a>
                                </li>
                            `}
                        </ul>
                    </article>
                </div>
            `;
        };

        // Render categories under their respective active service groups.
        const groupedCategoryIds = new Set();

        const groupedHTML = groups.map(group => {
            const groupCategories = categories.filter(category =>
                Number(category.group_id) === Number(group.id)
            );

            if (groupCategories.length === 0) return "";

            groupCategories.forEach(category => {
                groupedCategoryIds.add(Number(category.id));
            });

            return `
                <div class="col-12">
                    <section class="service-group">
                        <div class="service-group-heading">
                            <h3>${escapeHTML(group.name)}</h3>
                            ${group.description ? `
                                <p>${escapeHTML(group.description)}</p>
                            ` : ""}
                        </div>
                        <div class="row g-4">
                            ${groupCategories.map(renderCategory).join("")}
                        </div>
                    </section>
                </div>
            `;
        }).join("");

        // Categories without a group are still displayed.
        const ungroupedCategories = categories.filter(category =>
            !groupedCategoryIds.has(Number(category.id))
        );

        const ungroupedHTML = ungroupedCategories.length
            ? `
                <div class="col-12">
                    <div class="row g-4">
                        ${ungroupedCategories.map(renderCategory).join("")}
                    </div>
                </div>
            `
            : "";

        categoriesContainer.innerHTML = groupedHTML + ungroupedHTML;

        // Display active groups that do not yet have homepage-visible categories.
        const groupsWithoutCategories = groups.filter(group =>
            !categories.some(category =>
                Number(category.group_id) === Number(group.id)
            )
        );

        groupsContainer.innerHTML = groupsWithoutCategories.map(group => {
            const groupUrl = group.slug
                ? `our-services.html#service-group-${encodeURIComponent(group.slug)}`
                : "our-services.html";

            return `
                <div class="col-lg-6 mb-4">
                    <article class="service-item">
                        <h3>${escapeHTML(group.name)}</h3>
                        ${group.description ? `
                            <p>${escapeHTML(group.description)}</p>
                        ` : ""}
                        <a href="${escapeHTML(groupUrl)}">
                            Explore this division
                            <i class="fas fa-arrow-right" aria-hidden="true"></i>
                        </a>
                    </article>
                </div>
            `;
        }).join("");

    } catch (error) {
        categoriesContainer.innerHTML = "";
        groupsContainer.innerHTML = "";

        console.error(
            "Homepage service groups and categories could not be loaded:",
            error
        );
    }
}
