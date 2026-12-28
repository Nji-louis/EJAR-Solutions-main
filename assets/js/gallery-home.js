// ========================================
// EJAR GROUP SARL - HOMEPAGE GALLERY
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    loadHomepageGallery();

});


// ========================================
// LOAD GALLERY FROM BACKEND
// ========================================

async function loadHomepageGallery() {

    try {

        const gallery =
            await Api.publicGet("/gallery");

        const container =
            document.getElementById(
                "homepageGalleryContainer"
            );

        if (!container) {

            console.error(
                "Homepage gallery container not found."
            );

            return;

        }


        if (!Array.isArray(gallery)) {
            showHomepageGalleryFallback(container);
            return;
        }

        // Show only the first 3 gallery images
        // on the homepage.

        const featuredGallery =
            gallery.slice(0, 3);

        if (!featuredGallery.length) {
            showHomepageGalleryFallback(container);
            return;
        }

        container.innerHTML = "";
        featuredGallery.forEach(image => {

            const imageUrl =
                image.image
                    ? API.assetUrl(image.image)
                    : "assets/images/service-details-01.jpg";

            const safeTitle =
                String(image.title || "EJAR GROUP SARL gallery image")
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;");

            container.innerHTML += `

                <div class="col-lg-4 col-md-6 col-12">

                    <div class="gallery-card">

                        <img
                            src="${imageUrl}"
                            alt="${safeTitle}"
                            class="img-fluid"
                            onerror="this.onerror=null;this.src='assets/images/service-details-01.jpg';"
                            data-gallery-fallback="assets/images/service-details-01.jpg">

                        <h4>
                            ${safeTitle}
                        </h4>

                    </div>

                </div>

            `;

        });

        container.querySelectorAll("[data-gallery-fallback]").forEach(function (image) {
            image.addEventListener("error", function () {
                if (image.dataset.galleryFallbackApplied === "true") return;
                image.dataset.galleryFallbackApplied = "true";
                image.src = image.dataset.galleryFallback;
            });
        });

    }

    catch (error) {

        console.error(
            "Unable to load homepage gallery:",
            error
        );

        const container =
            document.getElementById("homepageGalleryContainer");
        if (container) showHomepageGalleryFallback(container);

    }

}

function showHomepageGalleryFallback(container) {
    const fallbackGallery = [
        { title: "Business Consulting", image: "assets/images/slide-01.jpg" },
        { title: "Professional Cleaning", image: "assets/images/slide-02.jpg" },
        { title: "Logistics Services", image: "assets/images/service-details-01.jpg" }
    ];

    container.innerHTML = fallbackGallery.map(function (image) {
        return `
            <div class="col-lg-4 col-md-6 col-12">
                <div class="gallery-card">
                    <img
                        src="${image.image}"
                        alt="${image.title}"
                        class="img-fluid">
                    <h4>${image.title}</h4>
                </div>
            </div>
        `;
    }).join("");
}