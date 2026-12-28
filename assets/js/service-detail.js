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

        container.innerHTML = "";
        const layout = document.createElement("div");
        layout.className = "service-detail-layout";

        if (service.image) {
            const media = document.createElement("div");
            media.className = "service-detail-media";
            const img = document.createElement("img");
            img.className = "service-card-image";
            img.src = API.assetUrl(service.image);
            img.alt = service.title;
            img.loading = "lazy";
            img.onerror = function () {
                if (img.dataset.fallbackApplied) return;
                img.dataset.fallbackApplied = "true";
                img.src = "assets/images/service-details-01.jpg";
            };
            media.appendChild(img);
            layout.appendChild(media);
        }

        const content = document.createElement("div");
        content.className = "service-detail-content";

        const facts = document.createElement("dl");
        facts.className = "service-detail-facts";
        [
            ["Service Group", service.group_name || "EJAR GROUP SARL"],
            ["Category", service.category_name || "General"]
        ].forEach(function ([label, value]) {
            const fact = document.createElement("div");
            const term = document.createElement("dt");
            const description = document.createElement("dd");
            term.textContent = label;
            description.textContent = value;
            fact.append(term, description);
            facts.appendChild(fact);
        });
        content.appendChild(facts);

        const description = String(service.description || "").trim();

        if (description.includes(";")) {
            const list = document.createElement("ul");
            list.className = "check-list";
            description.split(";").map(item => item.trim()).filter(Boolean).forEach(item => {
                const li = document.createElement("li");
                li.textContent = item;
                list.appendChild(li);
            });
            content.appendChild(list);
        } else {
            const paragraph = document.createElement("p");
            paragraph.textContent = description || service.short_description || "Please contact us for more information about this service.";
            content.appendChild(paragraph);
        }

        layout.appendChild(content);
        container.appendChild(layout);
    } catch (error) {
        console.error("Unable to load service details:", error);
        document.getElementById("service-title").textContent = "Service unavailable";
        container.textContent = "We could not load this service. Please return to our services page or contact EJAR GROUP SARL.";
    }
});
