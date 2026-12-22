// ========================================
// EJAR - HOMEPAGE ABOUT CMS
// ========================================

let editingPillar = null;
let aboutPillars = [];

const aboutFields = [
    "section_label",
    "heading",
    "subtitle",
    "company_heading",
    "description",
    "description2",
    "description3",
    "description4",
    "description5",
    "slogan",
    "button_text",
    "button_url",
    "experience_years",
    "image"
];

const pillarFields = [
    ["pillar_title", "Pillar Title"],
    ["column1_heading", "Column 1 Heading"],
    ["column2_heading", "Column 2 Heading"],
    ["column3_heading", "Column 3 Heading"],
    ["row1_item", "Row 1 Item"],
    ["row1_audience", "Row 1 Audience"],
    ["row1_service", "Row 1 Service"],
    ["row1_benefit", "Row 1 Benefit"],
    ["row2_item", "Row 2 Item"],
    ["row2_audience", "Row 2 Audience"],
    ["row2_service", "Row 2 Service"],
    ["row2_benefit", "Row 2 Benefit"],
    ["row3_item", "Row 3 Item"],
    ["row3_audience", "Row 3 Audience"],
    ["row3_service", "Row 3 Service"],
    ["row3_benefit", "Row 3 Benefit"],
    ["sort_order", "Sort Order"],
    ["status", "Status"]
];

document.addEventListener("DOMContentLoaded", () => {
    loadAbout();
    loadPillars();

    document.getElementById("saveAbout")
        .addEventListener("click", saveAbout);

    document.getElementById("addPillar")
        .addEventListener("click", openCreatePillar);

    createPillarModal();
});

// ========================================
// LOAD ABOUT CONTENT
// ========================================

async function loadAbout() {
    try {
        const about = await Api.get("/homepage/about");

        aboutFields.forEach(field => {
            const input = document.getElementById(field);

            if (input) {
                input.value = about[field] || "";
            }
        });

    } catch (err) {
        console.error("Load About error:", err);
        alert("Unable to load About content.");
    }
}

// ========================================
// SAVE ABOUT CONTENT
// ========================================

async function saveAbout() {
    try {
        const data = {};

        aboutFields.forEach(field => {
            const input = document.getElementById(field);
            data[field] = input ? input.value.trim() : "";
        });

        const result = await Api.put("/homepage/about", data);

        alert(result.message || "About content saved successfully.");
        loadAbout();

    } catch (err) {
        console.error("Save About error:", err);
        alert("Unable to save About content.");
    }
}

// ========================================
// LOAD ABOUT PILLARS
// ========================================

async function loadPillars() {
    try {
        aboutPillars = await Api.get("/homepage/about/pillars");

        const table = document.getElementById("pillarTable");
        table.innerHTML = "";

        if (!Array.isArray(aboutPillars) || aboutPillars.length === 0) {
             table.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center">
                        No About pillars found.
                    </td>
                </tr>`;
            return;
        }

        aboutPillars.forEach(pillar => {
            const row = document.createElement("tr");

            const values = [
                pillar.id,
                pillar.pillar_title,
                pillar.status,
                pillar.sort_order
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actions = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.className = "btn btn-warning btn-sm me-2";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => {
                editPillar(pillar.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "btn btn-danger btn-sm";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deletePillar(pillar.id);
            });

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);
            row.appendChild(actions);

            table.appendChild(row);
        });

    } catch (err) {
        console.error("Load About Pillars error:", err);
        alert("Unable to load About pillars.");
    }
}

// ========================================
// CREATE PILLAR MODAL
// ========================================

function createPillarModal() {
    if (document.getElementById("pillarModal")) return;

    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.id = "pillarModal";
    modal.tabIndex = -1;

    const fieldsHTML = pillarFields.map(([field, label]) => {
        if (field === "status") {
            return `
                <div class="col-md-6 mb-3">
                    <label class="form-label">${label}</label>
                    <select id="pillar_${field}" class="form-select">
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>`;
        }

        if (field === "sort_order") {
            return `
                <div class="col-md-6 mb-3">
                    <label class="form-label">${label}</label>
                    <input type="number" id="pillar_${field}"
                           class="form-control" value="0">
                </div>`;
        }

        return `
            <div class="col-md-6 mb-3">
                <label class="form-label">${label}</label>
                <input type="text" id="pillar_${field}"
                       class="form-control">
            </div>`;
    }).join("");

    modal.innerHTML = `
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">About Pillar</h5>
                    <button type="button" class="btn-close"
                            data-bs-dismiss="modal"></button>
                </div>

                <div class="modal-body">
                    <form id="pillarForm">
                        <div class="row">
                            ${fieldsHTML}
                        </div>
                    </form>
                </div>

                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary"
                            data-bs-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-success"
                            id="savePillar">Save Pillar</button>
                </div>
            </div>
        </div>`;

    document.body.appendChild(modal);

    document.getElementById("savePillar")
        .addEventListener("click", savePillar);
}

// ========================================
// OPEN CREATE PILLAR
// ========================================

function openCreatePillar() {
    editingPillar = null;

    document.getElementById("pillarForm").reset();

    document.getElementById("pillar_sort_order").value =
        aboutPillars.length + 1;

    document.getElementById("pillar_status").value = "active";

    document.querySelector("#pillarModal .modal-title").textContent =
        "Add About Pillar";

    new bootstrap.Modal(
        document.getElementById("pillarModal")
    ).show();
}

// ========================================
// EDIT PILLAR
// ========================================

function editPillar(id) {
    const pillar = aboutPillars.find(item => item.id == id);

    if (!pillar) {
        alert("Pillar not found.");
        return;
    }

    editingPillar = id;

    pillarFields.forEach(([field]) => {
        const input = document.getElementById(`pillar_${field}`);

        if (input) {
            input.value = pillar[field] ?? "";
        }
    });

    document.querySelector("#pillarModal .modal-title").textContent =
        "Edit About Pillar";

    new bootstrap.Modal(
        document.getElementById("pillarModal")
    ).show();
}

// ========================================
// SAVE PILLAR
// ========================================

async function savePillar() {
    try {
        const data = {};

        pillarFields.forEach(([field]) => {
            const input = document.getElementById(`pillar_${field}`);
            data[field] = input ? input.value.trim() : "";
        });

        if (!data.pillar_title) {
            alert("Please enter a pillar title.");
            return;
        }

        let result;

        if (editingPillar === null) {
            result = await Api.post("/homepage/about/pillars", data);
        } else {
            result = await Api.put(
                `/homepage/about/pillars/${editingPillar}`,
                data
            );
        }

        alert(result.message || "Pillar saved successfully.");

        bootstrap.Modal
            .getInstance(document.getElementById("pillarModal"))
            .hide();

        loadPillars();

    } catch (err) {
        console.error("Save About Pillar error:", err);
        alert("Unable to save About pillar.");
    }
}

// ========================================
// DELETE PILLAR
// ========================================

async function deletePillar(id) {
    if (!confirm("Are you sure you want to delete this About pillar?")) {
        return;
    }

    try {
        const result = await Api.delete(
            `/homepage/about/pillars/${id}`
        );

        alert(result.message || "Pillar deleted successfully.");
        loadPillars();

    } catch (err) {
        console.error("Delete About Pillar error:", err);
        alert("Unable to delete About pillar. Admin permission may be required.");
    }
}
