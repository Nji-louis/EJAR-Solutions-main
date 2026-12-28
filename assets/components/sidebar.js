(function () {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin = user.role === "admin";
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";

    const sections = [
        { links: [["dashboard.html", "fa-dashboard", "Dashboard"]] },
        {
            title: "Website Content",
            icon: "fa-globe",
            links: [
                ["counters.html", "fa-chart-bar", "Homepage Counters"],
                ["why_choose_us.html", "fa-star", "Why Choose Us"],
                ["services.html", "fa-briefcase", "Services"],
                ["service-categories.html", "fa-folder-open", "Service Categories"],
                ["service-groups.html", "fa-sitemap", "Service Groups"],
                ["partners.html", "fa-handshake-o", "Our Brands"],
                ["gallery.html", "fa-picture-o", "Gallery"],
                ["blogs.html", "fa-pencil-square-o", "Blog"],
                ["testimonials.html", "fa-comments-o", "Testimonials"],
                ["faqs.html", "fa-question-circle-o", "FAQs"],
                ["team.html", "fa-users", "Team"]
            ]
        },
        {
            title: "Communication",
            icon: "fa-envelope-o",
            links: [
                ["messages.html", "fa-envelope", "Messages"],
                ["newsletter.html", "fa-newspaper", "Newsletter"]
            ]
        },
        {
            title: "Administration",
            icon: "fa-cog",
            adminOnly: true,
            links: [
                ["users.html", "fa-users", "Users"],
                ["settings.html", "fa-gear", "Settings"]
            ]
        }
    ];

    function navLink([href, icon, label]) {
        const active = currentPage === href ? "active_tab" : "";

        return `
            <a href="${href}" class="admin-nav-link ${active}" aria-current="${active ? "page" : "false"}">
                <i class="fa ${icon}" aria-hidden="true"></i>
                <span>${label}</span>
            </a>
        `;
    }

    function sectionMarkup(section, index) {
        if (!section.title) return `<div class="admin-nav-group">${section.links.map(navLink).join("")}</div>`;
        const hasActiveLink = section.links.some(([href]) => href === currentPage);
        const id = `admin-nav-section-${index}`;
        return `
            <div class="admin-nav-group">
                <button class="admin-nav-toggle" type="button" aria-expanded="${hasActiveLink}" aria-controls="${id}">
                    <i class="fa ${section.icon}" aria-hidden="true"></i><span>${section.title}</span><i class="fa fa-chevron-right admin-nav-chevron" aria-hidden="true"></i>
                </button>
                <div id="${id}" class="admin-nav-submenu ${hasActiveLink ? "is-open" : ""}">${section.links.map(navLink).join("")}</div>
            </div>`;
    }

    function normalizeMainLayout() {
        document
            .querySelectorAll("body > .sidebar, .container-fluid > .row > .col-md-2")
            .forEach((element) => element.remove());

        const bootstrapMain = document.querySelector(".container-fluid > .row > .col-md-10");
        const directMain = document.querySelector("body > .main");
        const main = bootstrapMain || directMain;

        if (!main) return;

        main.classList.add("main");
        main.classList.remove("col-md-10", "col-lg-10", "col-xl-10");
        main.removeAttribute("style");
    }

    function renderSidebar() {
        const hasAdminStyles = Array.from(document.querySelectorAll("link[rel='stylesheet']"))
            .some((link) => link.href.includes("assets/css/admin.css"));
        if (!hasAdminStyles) {
            const stylesheet = document.createElement("link");
            stylesheet.rel = "stylesheet";
            stylesheet.href = "../assets/css/admin.css";
            document.head.appendChild(stylesheet);
        }

        if (!document.getElementById("admin-page-enhancements")) {
            const enhancements = document.createElement("style");
            enhancements.id = "admin-page-enhancements";
            enhancements.textContent = `
                .admin-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin:0 0 25px}.admin-page-header h2{margin:1px 0 5px;color:#354458;font-size:23px;font-weight:600}.admin-page-header p:not(.admin-eyebrow){margin:0;color:#728399}.admin-eyebrow{margin:0 0 5px;color:#5a83b5;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.admin-header-note{margin-left:9px;color:#728399;font-size:12px;font-weight:400}.card-footer{background:#fff;border-color:#dce5ef}.admin-card-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px 18px;color:#728399;font-size:12px}.admin-image-preview{display:block;width:100%;max-height:230px;object-fit:cover;border:1px solid #dce5ef}.modal-content{border:1px solid #dce5ef;border-radius:0}.modal-header,.modal-footer{border-color:#dce5ef}.modal-title{color:#354458;font-weight:600}.form-control,.form-select{min-height:39px;border-color:#c9d6e3;border-radius:0}.form-control:focus,.form-select:focus{border-color:#5a83b5;box-shadow:0 0 0 .2rem rgba(90,131,181,.15)}.form-label{color:#506b8b;font-size:13px;font-weight:600}.badge,.table .btn{border-radius:0}.table .btn{font-size:12px}@media(max-width:575.98px){.admin-page-header,.admin-card-footer{align-items:stretch;flex-direction:column}.admin-page-header .btn,.admin-card-footer .btn{width:100%}.admin-header-note{display:block;margin:4px 0 0}}
            `;
            document.head.appendChild(enhancements);
        }

        normalizeMainLayout();

        const navSections = sections
            .filter((section) => !section.adminOnly || isAdmin)
            .map(sectionMarkup)
            .join("");

        const sidebar = document.createElement("aside");
        sidebar.className = "sidebar";
        sidebar.innerHTML = `
            <nav class="admin-sidebar-nav" aria-label="Admin navigation">
                ${navSections}
            </nav>

            <div class="sidebar-footer">
                <a href="#" id="logoutBtn" class="admin-nav-link">
                    <i class="fa fa-sign-out" aria-hidden="true"></i>
                    <span>Logout</span>
                </a>
            </div>
        `;

        document.body.classList.add("admin-layout");
        document.body.insertBefore(sidebar, document.body.firstChild);

        sidebar.querySelectorAll(".admin-nav-toggle").forEach((button) => {
            button.addEventListener("click", () => {
                const submenu = document.getElementById(button.getAttribute("aria-controls"));
                const isOpen = button.getAttribute("aria-expanded") === "true";
                button.setAttribute("aria-expanded", String(!isOpen));
                submenu.classList.toggle("is-open", !isOpen);
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", renderSidebar);
    } else {
        renderSidebar();
    }
}());
