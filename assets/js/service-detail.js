document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("service-detail-content");
    const slug = new URLSearchParams(window.location.search).get("slug");

    if (!slug) {
        container.textContent = "Service not specified. Please return to our services page.";
        return;
    }

    try {
        const service = await Api.publicGet("/services/public/" + encodeURIComponent(slug));

        document.title = service.title + " | EJAR GROUP SARL";
        document.getElementById("service-title").textContent = service.title;
        document.getElementById("service-short-description").textContent = service.short_description || "";

        if (service.image) {
            const img = document.createElement("img");
            img.className = "service-card-image";
            img.src = API.assetUrl(service.image);
            img.alt = service.title;
            img.loading = "lazy";
            container.appendChild(img);
        }

        const group = document.createElement("p");
        group.textContent = "Service Group: " + (service.group_name || "EJAR GROUP SARL");
        container.appendChild(group);

        const category = document.createElement("p");
        category.textContent = "Category: " + (service.category_name || "");
        container.appendChild(category);

        const description = String(service.description || "").trim();

        if (description.includes(";")) {
            const list = document.createElement("ul");
            list.className = "check-list";
            description.split(";").map(item => item.trim()).filter(Boolean).forEach(item => {
                const li = document.createElement("li");
                li.textContent = item;
                list.appendChild(li);
            });
            container.appendChild(list);
        } else {
            const paragraph = document.createElement("p");
            paragraph.textContent = description || service.short_description || "Please contact us for more information about this service.";
            container.appendChild(paragraph);
        }
    } catch (error) {
        console.error("Unable to load service details:", error);
        document.getElementById("service-title").textContent = "Service unavailable";
        container.textContent = "We could not load this service. Please return to our services page or contact EJAR GROUP SARL.";
    }
});
