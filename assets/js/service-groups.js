// ========================================
// EJAR GROUP SARL - SERVICE GROUPS
// ========================================

let editingGroupId = null;

document.addEventListener("DOMContentLoaded", () => {
    loadGroups();

    const form = document.getElementById("groupForm");

    if (form) {
        form.addEventListener("submit", saveGroup);
    }

    document.getElementById("addGroup")?.addEventListener("click", () => {
        editingGroupId = null;
        form?.reset();

        document.getElementById("group_display_order").value = 0;
        document.getElementById("group_status").value = "active";
        document.getElementById("group-submit").innerText = "Save Group";
    });
});

// LOAD GROUPS
async function loadGroups() {
    const table = document.getElementById("groupsTable");

    try {
        const groups = await Api.get("/service-groups");

        table.innerHTML = "";

        if (!Array.isArray(groups) || groups.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        No service groups found. Click "Add Service Group" to create one.
                    </td>
                </tr>
            `;
            return;
        }

        groups.forEach(group => {
            table.innerHTML += `
                <tr>
                    <td>${group.id}</td>
                    <td>${escapeGroupHTML(group.name)}</td>
                    <td>${escapeGroupHTML(group.slug || "")}</td>
                    <td>${group.display_order ?? 0}</td>
                    <td>
                        <span class="badge ${group.status === "active" ? "bg-success" : "bg-secondary"}">
                            ${escapeGroupHTML(group.status || "inactive")}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-warning btn-sm edit-group-btn"
                            data-id="${group.id}">Edit</button>
                        <button class="btn btn-danger btn-sm delete-group-btn"
                            data-id="${group.id}">Delete</button>
                    </td>
                </tr>
            `;
        });

        document.querySelectorAll(".edit-group-btn").forEach(button => {
            button.addEventListener("click", () => editGroup(button.dataset.id));
        });

        document.querySelectorAll(".delete-group-btn").forEach(button => {
            button.addEventListener("click", () => deleteGroup(button.dataset.id));
        });

    } catch (error) {
        console.error("Load service groups error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    Unable to load service groups.
                </td>
            </tr>
        `;
    }
}

// SAVE GROUP
async function saveGroup(event) {
    event.preventDefault();

    const group = {
        name: document.getElementById("group_name").value.trim(),
        slug: document.getElementById("group_slug").value.trim().toLowerCase(),
        description: document.getElementById("group_description").value.trim(),
        display_order: Number(document.getElementById("group_display_order").value) || 0,
        status: document.getElementById("group_status").value
    };

    try {
        const result = editingGroupId
            ? await Api.put(`/service-groups/${editingGroupId}`, group)
            : await Api.post("/service-groups", group);

        alert(result.message || "Service group saved successfully.");

        editingGroupId = null;
        document.getElementById("groupForm").reset();
        document.getElementById("group-submit").innerText = "Save Group";

        bootstrap.Modal.getInstance(
            document.getElementById("groupModal")
        )?.hide();

        loadGroups();

    } catch (error) {
        console.error("Save service group error:", error);
        alert(error.message || "Unable to save service group.");
    }
}

// EDIT GROUP
async function editGroup(id) {
    try {
        const group = await Api.get(`/service-groups/${id}`);

        editingGroupId = id;

        document.getElementById("group_name").value = group.name || "";
        document.getElementById("group_slug").value = group.slug || "";
        document.getElementById("group_description").value = group.description || "";
        document.getElementById("group_display_order").value = group.display_order ?? 0;
        document.getElementById("group_status").value = group.status || "active";
        document.getElementById("group-submit").innerText = "Update Group";

        new bootstrap.Modal(
            document.getElementById("groupModal")
        ).show();

    } catch (error) {
        console.error("Edit service group error:", error);
        alert(error.message || "Unable to load service group.");
    }
}

// DELETE GROUP
async function deleteGroup(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this service group? Groups with assigned categories cannot be deleted."
    );

    if (!confirmed) return;

    try {
        const result = await Api.delete(`/service-groups/${id}`);
        alert(result.message || "Service group deleted successfully.");
        loadGroups();

    } catch (error) {
        console.error("Delete service group error:", error);
        alert(error.message || "Unable to delete service group.");
    }
}

// ESCAPE TEXT
function escapeGroupHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
