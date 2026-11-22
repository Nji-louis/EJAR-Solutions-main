// ========================================
// EJAR GROUP SARL - SERVICES MANAGEMENT
// ========================================

let editingServiceId = null;
let editingServiceImage = "";


// ========================================
// LOAD SERVICE CATEGORIES
// ========================================

async function loadServiceCategories(selectedId = "") {

    const select = document.getElementById("category_id");

    if (!select) return;

    try {

        const categories = await Api.get("/service-categories");

        select.innerHTML = '<option value="">Select a category</option>';

        categories.forEach(category => {

            const option = document.createElement("option");

            option.value = category.id;

            option.textContent =
                category.name + (category.status === "inactive" ? " (Inactive)" : "");

            select.appendChild(option);

        });

        if (selectedId) {
            select.value = String(selectedId);
        }

    } catch (error) {

        console.error("Unable to load service categories:", error);

    }

}


// ========================================
// INITIALIZE SERVICES PAGE
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    loadServiceCategories();

    loadServices();

    const form = document.getElementById("serviceForm");

    form.addEventListener("submit", saveService);

    document.getElementById("addService")?.addEventListener("click", () => {

        editingServiceId = null;
        editingServiceImage = "";

        form.reset();

        document.getElementById("form-submit").innerText = "Save Service";

    });

});