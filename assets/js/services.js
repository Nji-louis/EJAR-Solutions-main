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
                (category.group_name || "Unassigned Group") +
                " → " +
                category.name +
                (category.status === "inactive" ? " (Inactive)" : "");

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

    if (form) {
        form.addEventListener("submit", saveService);
    }

    document.getElementById("addService")?.addEventListener("click", () => {

        editingServiceId = null;
        editingServiceImage = "";

        form?.reset();

        const submitButton = document.getElementById("form-submit");

        if (submitButton) {
            submitButton.innerText = "Save Service";
        }

    });

});

// LOAD SERVICES
// ========================================

async function loadServices() {

    try {

        const services = await Api.get("/services");

        const table = document.getElementById("servicesTable");

table.innerHTML = "";

if (!Array.isArray(services) || services.length === 0) {

    table.innerHTML = `
        <tr>
            <td colspan="8" class="text-center text-muted py-4">
                No services found. Click "Add Service" to create one.
            </td>
        </tr>
    `;

    return;
}

services.forEach(service => {

            table.innerHTML += `
            <tr>
                <td>${service.id}</td>

                <td>${service.title}</td>

                <td>${service.slug || ""}</td>

                <td>${service.category_name || "Unassigned"}</td>

                <td>${service.group_name || "Not assigned"}</td>

                <td>
                    <img
                        src="${API.assetUrl(service.image)}"
                        width="70"
                        height="50"
                        style="object-fit:cover;border-radius:6px;">
                </td>

                <td>
                    <span class="badge ${service.status === "active" ? "bg-success" : "bg-secondary"}">
                        ${service.status}
                    </span>
                </td>

                <td>${new Date(service.created_at).toLocaleDateString()}</td>

                <td>
                    <button class="btn btn-warning btn-sm edit-btn" data-id="${service.id}">Edit</button>

                    <button class="btn btn-danger btn-sm delete-btn" data-id="${service.id}">Delete</button>
                </td>
            </tr>
            `;

        });

        document.querySelectorAll(".edit-btn").forEach(button => {
            button.addEventListener("click", () => editService(button.dataset.id));
        });

        document.querySelectorAll(".delete-btn").forEach(button => {
            button.addEventListener("click", () => deleteService(button.dataset.id));
        });

    }

    catch (error) {

        console.error(error);

        alert("Unable to load services.");

    }

}

// ========================================
// SAVE SERVICE
// ========================================

async function saveService(e) {

    e.preventDefault();

    try {

        let imageUrl = editingServiceImage;

        const imageFile = document.getElementById("image").files[0];

        // Upload image if selected
        if (imageFile) {

            const uploadResult = await Api.upload(imageFile);

            if (!uploadResult.success) {

                alert(uploadResult.message);

                return;

            }

            imageUrl = uploadResult.imageUrl;

        }

        const service = {

            title: document.getElementById("title").value,

            slug: document.getElementById("slug").value,

            short_description:
                document.getElementById("short_description").value,

            description:
                document.getElementById("description").value,

            icon:
                document.getElementById("icon").value,

                read_more_url: document.getElementById("read_more_url").value.trim(),

                category_id: document.getElementById("category_id").value || null,

            image: imageUrl,

            status:
                document.getElementById("status").value

        };

        let result;

        if (editingServiceId) {

            result = await Api.put(`/services/${editingServiceId}`, service);

        } else {

            result = await Api.post("/services", service);

        }

        alert(result.message);

        document.getElementById("serviceForm").reset();

        editingServiceId = null;
        editingServiceImage = "";

        document.getElementById("form-submit").innerText =
            "Save Service";

        bootstrap.Modal.getInstance(
            document.getElementById("serviceModal")
        ).hide();

        loadServices();

    }

    catch (error) {

        console.error(error);

        alert("Unable to save service.");

    }

}

// ========================================
// EDIT SERVICE
// ========================================

async function editService(id) {

    try {

        const service = await Api.get(`/services/${id}`);

        

        document.getElementById("serviceForm").reset();

await loadServiceCategories(service.category_id);

editingServiceId = id;
editingServiceImage = service.image || "";

        document.getElementById("title").value = service.title;

        document.getElementById("slug").value = service.slug || "";

        document.getElementById("short_description").value =
            service.short_description || "";

        document.getElementById("description").value =
            service.description || "";

        document.getElementById("icon").value =
            service.icon || "";

            document.getElementById("read_more_url").value =
    service.read_more_url || "";

        document.getElementById("status").value =
            service.status || "active";

        document.getElementById("form-submit").innerText =
            "Update Service";

        new bootstrap.Modal(
            document.getElementById("serviceModal")
        ).show();

    }

    catch (error) {

        console.error(error);

        alert("Unable to load service.");

    }

}

// ========================================
// DELETE SERVICE
// ========================================

async function deleteService(id) {

    if (!confirm("Are you sure you want to delete this service?")) {

        return;

    }

    try {

        const result = await Api.delete(`/services/${id}`);

        alert(result.message);

        loadServices();

    }

    catch (error) {

        console.error(error);

        alert("Unable to delete service.");

    }

}
