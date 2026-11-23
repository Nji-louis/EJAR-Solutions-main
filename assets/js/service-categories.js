
// ========================================
// EJAR GROUP SARL - SERVICE CATEGORIES
// ========================================

let editingCategoryId = null;
let serviceGroups = [];

document.addEventListener("DOMContentLoaded", () => {
    loadServiceGroups().then(loadCategories);

    const form = document.getElementById("categoryForm");

    form.addEventListener("submit", saveCategory);

    document.getElementById("addCategory")?.addEventListener("click", () => {
        editingCategoryId = null;
        form.reset();

        document.getElementById("category_group").value = "";
        document.getElementById("display_order").value = 0;
        document.getElementById("show_on_homepage").value = "1";
        document.getElementById("category_status").value = "active";
        document.getElementById("category-submit").innerText = "Save Category";
    });
});

// ========================================
// LOAD MAIN SERVICE GROUPS
// ========================================

async function loadServiceGroups() {
    const select = document.getElementById("category_group");

    try {
        serviceGroups = await Api.get("/service-groups");

        if (!Array.isArray(serviceGroups)) {
            serviceGroups = [];
        }

        select.innerHTML = '<option value="">Select Main Service Group</option>';

        serviceGroups.forEach(group => {
            select.innerHTML += `
                <option value="${group.id}">
                    ${escapeCategoryHTML(group.name)}
                </option>
            `;
        });

    } catch (error) {
        console.error("Load service groups error:", error);
        select.innerHTML = '<option value="">Unable to load groups</option>';
    }
}

// ========================================
// LOAD CATEGORIES
// ========================================

async function loadCategories() {
    try {
        const categories = await Api.get("/service-categories");

        const table = document.getElementById("categoriesTable");

        table.innerHTML = "";

        if (!Array.isArray(categories) || categories.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-muted py-4">
                        No categories found. Click "Add Category" to create one.
                    </td>
                </tr>
            `;
            return;
        }

        categories.forEach(category => {
            table.innerHTML += `
                <tr>
                    <td>${category.id}</td>

                    <td>${escapeCategoryHTML(category.name)}</td>

                    <td>${escapeCategoryHTML(category.slug || "")}</td>

                    <td>${escapeCategoryHTML(
                        serviceGroups.find(group => Number(group.id) === Number(category.group_id))?.name || "Not assigned"
                    )}</td>

                    <td>${category.display_order ?? 0}</td>

                    <td>
                        <span class="badge ${
                            Number(category.show_on_homepage) === 1
                                ? "bg-success"
                                : "bg-secondary"
                        }">
                            ${Number(category.show_on_homepage) === 1 ? "Yes" : "No"}
                        </span>
                    </td>

                    <td>
                        <span class="badge ${
                            category.status === "active"
                                ? "bg-success"
                                : "bg-secondary"
                        }">
                            ${escapeCategoryHTML(category.status || "inactive")}
                        </span>
                    </td>

                    <td>
                        <button
                            class="btn btn-warning btn-sm edit-category-btn"
                            data-id="${category.id}">
                            Edit
                        </button>

                        <button
                            class="btn btn-danger btn-sm delete-category-btn"
                            data-id="${category.id}">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        });

        document.querySelectorAll(".edit-category-btn").forEach(button => {
            button.addEventListener("click", () => {
                editCategory(button.dataset.id);
            });
        });

        document.querySelectorAll(".delete-category-btn").forEach(button => {
            button.addEventListener("click", () => {
                deleteCategory(button.dataset.id);
            });
        });

    } catch (error) {
        console.error("Load categories error:", error);

        document.getElementById("categoriesTable").innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger py-4">
                    Unable to load service categories.
                </td>
            </tr>
        `;
    }
}

// ========================================
// SAVE CATEGORY
// ========================================

async function saveCategory(e) {
    e.preventDefault();

    try {
        const category = {
            name: document.getElementById("category_name").value.trim(),

            slug: document.getElementById("category_slug").value
                .trim()
                .toLowerCase(),

            description: document.getElementById("category_description").value.trim(),

            group_id: Number(document.getElementById("category_group").value) || null,

            display_order: Number(document.getElementById("display_order").value) || 0,

            show_on_homepage:
                document.getElementById("show_on_homepage").value === "1" ? 1 : 0,

            status: document.getElementById("category_status").value
        };

        let result;

        if (editingCategoryId) {
            result = await Api.put(
                `/service-categories/${editingCategoryId}`,
                category
            );
        } else {
            result = await Api.post("/service-categories", category);
        }

        alert(result.message || "Category saved successfully.");

        document.getElementById("categoryForm").reset();

        editingCategoryId = null;

        document.getElementById("category-submit").innerText = "Save Category";

        const modal = bootstrap.Modal.getInstance(
            document.getElementById("categoryModal")
        );

        modal?.hide();

        loadCategories();

    } catch (error) {
        console.error("Save category error:", error);
        alert(error.message || "Unable to save category.");
    }
}

// ========================================
// EDIT CATEGORY
// ========================================

async function editCategory(id) {
    try {
        const category = await Api.get(`/service-categories/${id}`);

        editingCategoryId = id;

        document.getElementById("categoryForm").reset();

        document.getElementById("category_name").value = category.name || "";

        document.getElementById("category_slug").value = category.slug || "";

        document.getElementById("category_description").value =
            category.description || "";

        document.getElementById("category_group").value =
            category.group_id || "";

        document.getElementById("display_order").value =
            category.display_order ?? 0;

        document.getElementById("show_on_homepage").value =
            Number(category.show_on_homepage) === 1 ? "1" : "0";

        document.getElementById("category_status").value =
            category.status || "active";

        document.getElementById("category-submit").innerText = "Update Category";

        new bootstrap.Modal(
            document.getElementById("categoryModal")
        ).show();

    } catch (error) {
        console.error("Edit category error:", error);
        alert("Unable to load category.");
    }
}

// ========================================
// DELETE CATEGORY
// ========================================

async function deleteCategory(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this category? Existing services will be preserved but will no longer belong to this category."
    );

    if (!confirmed) {
        return;
    }

    try {
        const result = await Api.delete(`/service-categories/${id}`);

        alert(result.message || "Category deleted successfully.");

        loadCategories();

    } catch (error) {
        console.error("Delete category error:", error);
        alert(error.message || "Unable to delete category.");
    }
}

// ========================================
// ESCAPE CATEGORY TEXT
// ========================================

function escapeCategoryHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
