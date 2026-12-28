(function () {
    const pageTitles = {
        "dashboard.html": "Dashboard",
        "counters.html": "Homepage Counters",
        "why_choose_us.html": "Why Choose Us",
        "partners.html": "Our Brands",
        "gallery.html": "Gallery",
        "blogs.html": "Blog",
        "testimonials.html": "Testimonials",
        "faqs.html": "FAQs",
        "team.html": "Team",
        "service-groups.html": "Service Groups",
        "messages.html": "Messages",
        "newsletter.html": "Newsletter",
        "users.html": "Users",
        "settings.html": "Settings"
    };

    function renderNavbar() {
        const main = document.querySelector(".main");
        if (!main || main.querySelector(".topbar")) return;

        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";
        const title = pageTitles[currentPage] || "Admin Dashboard";
        const initials = (user.name || "Admin")
            .split(" ")
            .map((part) => part.charAt(0))
            .join("")
            .slice(0, 2)
            .toUpperCase();

        const topbar = document.createElement("header");
        topbar.className = "topbar";
        topbar.innerHTML = `
            <a class="navbar-brand" href="dashboard.html">EJAR <span>ADMIN</span></a>

            <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false">
                <i class="fa fa-bars" aria-hidden="true"></i>
            </button>

            <div class="topbar-page">
                <span>ADMIN CONSOLE</span>
                <strong>${title}</strong>
            </div>

            <div class="topbar-actions">
                <a href="../index.html" class="topbar-icon" title="View website" aria-label="View website"><i class="fa fa-globe" aria-hidden="true"></i></a>
                <div class="admin-menu">
                    <button class="topbar-icon notification-toggle" type="button" aria-label="Notifications" aria-expanded="false"><i class="fa fa-bell" aria-hidden="true"></i><b>3</b></button>
                    <div class="admin-dropdown notification-menu"><div class="dropdown-heading">Notifications</div><p class="empty-state">Loading notifications…</p></div>
                </div>
                <div class="admin-menu">
                    <button class="profile-toggle" type="button" aria-expanded="false"><span class="profile-avatar">${initials || "A"}</span><span class="profile-name" id="adminName">${user.name || "Admin"}</span><i class="fa fa-angle-down"></i></button>
                    <div class="admin-dropdown profile-menu"><div class="dropdown-user"><strong>${user.name || "Admin"}</strong><small>${user.role || "User"}</small></div><a href="settings.html"><i class="fa fa-gear"></i> Settings</a><a href="#" id="topbarLogout"><i class="fa fa-sign-out"></i> Logout</a></div>
                </div>
            </div>
        `;

        main.insertBefore(topbar, main.firstChild);

        topbar.querySelector(".nav-toggle").addEventListener("click", (event) => {
            const open = !document.body.classList.contains("sidebar-open");
            document.body.classList.toggle("sidebar-open", open);
            event.currentTarget.setAttribute("aria-expanded", String(open));
        });

        topbar.querySelectorAll(".admin-menu > button").forEach((button) => button.addEventListener("click", (event) => {
            const menu = event.currentTarget.parentElement;
            const opens = !menu.classList.contains("is-open");
            topbar.querySelectorAll(".admin-menu").forEach((item) => item.classList.remove("is-open"));
            menu.classList.toggle("is-open", opens);
            event.currentTarget.setAttribute("aria-expanded", String(opens));
        }));

        topbar.querySelector("#topbarLogout").addEventListener("click", (event) => {
            event.preventDefault();
            document.querySelector("#logoutBtn")?.click();
        });

        document.addEventListener("click", (event) => {
            const sidebar = document.querySelector(".sidebar");
            const toggle = topbar.querySelector(".nav-toggle");

            if (
                document.body.classList.contains("sidebar-open") &&
                sidebar &&
                !sidebar.contains(event.target) &&
                !toggle.contains(event.target)
            ) {
                document.body.classList.remove("sidebar-open");
            }
            if (!topbar.contains(event.target)) topbar.querySelectorAll(".admin-menu").forEach((item) => item.classList.remove("is-open"));
        });

        loadNotifications(topbar);
    }

    async function loadNotifications(topbar) {
        if (!window.Api || !localStorage.getItem("token")) return;

        const menu = topbar.querySelector(".notification-menu");
        const badge = topbar.querySelector(".notification-toggle b");

        try {
            const dashboard = await Api.get("/admin/dashboard");
            const unread = Number(dashboard?.stats?.newMessages || 0);
            badge.textContent = unread > 99 ? "99+" : String(unread);
            badge.hidden = unread === 0;

            menu.innerHTML = '<div class="dropdown-heading">Notifications</div>';
            const messages = Array.isArray(dashboard?.recentMessages) ? dashboard.recentMessages.slice(0, 3) : [];
            if (!messages.length) {
                menu.insertAdjacentHTML("beforeend", '<p class="empty-state">You are all caught up.</p>');
            } else {
                messages.forEach((message) => {
                    const item = document.createElement("p");
                    const icon = document.createElement("i");
                    icon.className = "fa fa-envelope-o";
                    item.append(icon, document.createTextNode(`${message.name || "New contact"}: ${message.subject || "New message"}`));
                    menu.appendChild(item);
                });
                const link = document.createElement("a");
                link.href = "messages.html";
                link.textContent = "View all messages";
                menu.appendChild(link);
            }
        } catch (error) {
            badge.hidden = true;
            menu.innerHTML = '<div class="dropdown-heading">Notifications</div><p class="empty-state">Notifications are unavailable right now.</p>';
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", renderNavbar);
    } else {
        renderNavbar();
    }
}());
