// ========================================
// EJAR - PARTNERS CMS
// ========================================

let editingPartner = null;

async function loadBrandImages() {
    try {
        const settings = await Api.get("/settings");
        ["ejar_brand_image", "cleaners_brand_image", "swift_brand_image"].forEach(function (key) {
            const preview = document.getElementById(key + "_preview");
            if (preview && settings[key]) preview.src = API.assetUrl(settings[key]);
        });
    } catch (error) {
        console.error("Unable to load brand images:", error);
    }
}

async function saveBrandImages() {
    const button = document.getElementById("saveBrandImages");
    button.disabled = true;

    try {
        const currentSettings = await Api.get("/settings");
        const keys = ["ejar_brand_image", "cleaners_brand_image", "swift_brand_image"];
        const brandImages = {};
        let selectedCount = 0;

        for (const key of keys) {
            const file = document.getElementById(key).files[0];
            if (file) {
                selectedCount++;
                const uploadResult = await Api.upload(file);
                if (!uploadResult.success) {
                    alert(uploadResult.message || "Unable to upload brand image.");
                    return;
                }
                brandImages[key] = uploadResult.imageUrl;
            } else {
                brandImages[key] = currentSettings[key] || "";
            }
        }

        if (!selectedCount) {
            alert("Select at least one brand image to update.");
            return;
        }

        const result = await Api.put("/settings", brandImages);
        alert(result.message || "Brand images saved.");
        await loadBrandImages();
    } catch (error) {
        console.error("Unable to save brand images:", error);
        alert(error.message || "Unable to save brand images.");
    } finally {
        button.disabled = false;
    }
}

// ========================================
// INIT
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    loadPartners();
    loadBrandImages();

    ["ejar_brand_image", "cleaners_brand_image", "swift_brand_image"].forEach(function (key) {
        const input = document.getElementById(key);
        if (!input) return;
        input.addEventListener("change", function () {
            const file = input.files[0];
            if (!file) return;
            const preview = document.getElementById(key + "_preview");
            if (preview) preview.src = URL.createObjectURL(file);
        });
    });

    document
        .getElementById("addPartner")
        .addEventListener("click", openCreateModal);

    document
        .getElementById("savePartner")
        .addEventListener("click", savePartner);

    document
        .getElementById("saveBrandImages")
        .addEventListener("click", saveBrandImages);

});

// ========================================
// LOAD PARTNERS
// ========================================

async function loadPartners(){

    try{

        const partners = await Api.get("/homepage/partners");

        const table = document.getElementById("partnerTable");

        table.innerHTML = "";

        partners.forEach(partner => {

            table.innerHTML += `

            <tr>

                <td>${partner.id}</td>

                <td>

                    ${partner.logo
                        ? `<img src="${API.assetUrl(partner.logo)}"
                                 class="preview-image">`
                        : ""}

                </td>

                <td>${partner.name}</td>

                <td>
                    ${partner.website
                        ? `<a href="${partner.website}" target="_blank">${partner.website}</a>`
                        : ""}
                </td>

                <td>${partner.status}</td>

                <td>${partner.sort_order}</td>

                <td>

                    <button class="btn btn-warning btn-sm edit-btn"
                            data-id="${partner.id}">

                        Edit

                    </button>

                    <button class="btn btn-danger btn-sm delete-btn"
                            data-id="${partner.id}">

                        Delete

                    </button>

                </td>

            </tr>`;

        });

        document.querySelectorAll(".edit-btn")
            .forEach(btn => {

                btn.addEventListener("click", () => {

                    editPartner(btn.dataset.id);

                });

            });

        document.querySelectorAll(".delete-btn")
            .forEach(btn => {

                btn.addEventListener("click", () => {

                    deletePartner(btn.dataset.id);

                });

            });

    }

    catch(err){

        console.error(err);

        alert("Unable to load partners.");

    }

}

// ========================================
// OPEN CREATE MODAL
// ========================================

function openCreateModal(){

    editingPartner = null;

    document.getElementById("partnerForm").reset();

    document.getElementById("partnerPreview").style.display = "none";

    const modal =
        new bootstrap.Modal(
            document.getElementById("partnerModal")
        );

    modal.show();

}

// ========================================
// EDIT PARTNER
// ========================================

async function editPartner(id){

    try{

        const partners = await Api.get("/homepage/partners");

        const partner = partners.find(p => p.id == id);

        editingPartner = id;

        document.getElementById("name").value = partner.name || "";
        document.getElementById("website").value = partner.website || "";
        document.getElementById("sort_order").value = partner.sort_order || 0;
        document.getElementById("status").value = partner.status || "active";

        const preview = document.getElementById("partnerPreview");

        if(partner.logo){

            preview.src = API.assetUrl(partner.logo);
            preview.style.display = "block";

        }else{

            preview.style.display = "none";

        }

        const modal =
            new bootstrap.Modal(
                document.getElementById("partnerModal")
            );

        modal.show();

    }

    catch(err){

        console.error(err);

    }

}

// ========================================
// SAVE PARTNER
// ========================================

async function savePartner(){

    try{

        let logo = "";

        // Keep old logo when editing

        if(editingPartner !== null){

            const partners = await Api.get("/homepage/partners");
            const partner = partners.find(p => p.id == editingPartner);

            if(partner){

                logo = partner.logo;

            }

        }

        // Upload new logo

        const fileInput = document.getElementById("partnerLogo");

        if(fileInput.files.length > 0){

            const upload = await Api.upload(fileInput.files[0]);

            if(upload.success){

                logo = upload.imageUrl;

            }else{

                alert(upload.message || "Logo upload failed.");
                return;

            }

        }

        const data = {

            name: document.getElementById("name").value,
            website: document.getElementById("website").value,
            logo,
            sort_order: document.getElementById("sort_order").value,
            status: document.getElementById("status").value

        };

        let result;

        if(editingPartner === null){

            result = await Api.post("/homepage/partners", data);

        }else{

            result = await Api.put(
                `/homepage/partners/${editingPartner}`,
                data
            );

        }

        alert(result.message);

        bootstrap.Modal
            .getInstance(
                document.getElementById("partnerModal")
            )
            .hide();

        loadPartners();

    }

    catch(err){

        console.error(err);

        alert("Unable to save partner.");

    }

}

// ========================================
// DELETE PARTNER
// ========================================

async function deletePartner(id){

    if(!confirm("Delete this partner?")) return;

    try{

        const result = await Api.delete(`/homepage/partners/${id}`);

        alert(result.message);

        loadPartners();

    }

    catch(err){

        console.error(err);

        alert("Unable to delete partner.");

    }

}
