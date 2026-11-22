
document.addEventListener("DOMContentLoaded", () => {
    loadHomepageServiceCategories();
});

async function loadHomepageServiceCategories() {
    const container = document.getElementById("homepageServiceCategories");

    if (!container) return;

    try {
        const [categories, services] = await Promise.all([
            Api.publicGet("/service-categories/public"),
            Api.publicGet("/services/public")
        ]);

        if (!Array.isArray(categories) || !Array.isArray(services)) {
            throw new Error("Invalid service data received.");
        }

        if (categories.length === 0) return;

        const existingCards = Array.from(
            container.querySelectorAll(".service-category-card")
        );

        const iconMap = {
            "business-compliance": "fas fa-file-contract",
            "financial-management": "fas fa-chart-column",
            "business-growth": "fas fa-chart-line",
            "capacity-building": "fas fa-chalkboard-teacher"
        };

        const escapeHTML = (value) => {
            return String(value ?? "").replace(/[&<>"']/g, (character) => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]);
        };

        const safeLink = (url) => {
            const value = String(url || "").trim();

            if (
                !value ||
                /^(javascript|data|vbscript):/i.test(value) ||
                value.startsWith("//")
            ) {
                return "our-services.html";
            }

            return escapeHTML(value);
        };

        const cardsHTML = categories.map((category, index) => {
            const categoryServices = services.filter(
                service =>
                    Number(service.category_id) === Number(category.id)
            );

            const existingIcon = existingCards[index]?.querySelector("article > i");
            const iconClass =
                iconMap[category.slug] ||
                existingIcon?.className ||
                "fas fa-briefcase";

            const serviceLinks = categoryServices.map(service => {
                const link = safeLink(service.read_more_url);

                return `
                    <li>
                        <a href="${link}">
                            ${escapeHTML(service.title)}
                            <i class="fas fa-arrow-right" aria-hidden="true"></i>
                        </a>
                    </li>
                `;
            }).join("");

            return `
                <div class="col-lg-6">
                    <article class="service-item service-category-card">
                        <i class="${escapeHTML(iconClass)}" aria-hidden="true"></i>
                        <h3>${escapeHTML(category.name)}</h3>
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
        }).join("");

        container.innerHTML = cardsHTML;

    } catch (error) {
        console.error("Homepage service categories could not be loaded:", error);
        // Keep the original HTML cards as a fallback.
    }
}
