document.addEventListener("DOMContentLoaded", async () => {

    const user = JSON.parse(localStorage.getItem("user"));

    if (user) {
        const dashboardName = document.getElementById("dashboardAdminName");
        if (dashboardName) dashboardName.innerText = user.name;
    }

    try {

        const data = await Api.get("/admin/dashboard");

        if (!data.stats) {
    alert("Dashboard data could not be loaded.");
    return;
}

        document.getElementById("totalUsers").innerText =
            data.stats.totalUsers;

        document.getElementById("totalMessages").innerText =
            data.stats.totalMessages;

        document.getElementById("newMessages").innerText =
            data.stats.newMessages;

        const table =
            document.getElementById("recentMessages");

        table.innerHTML = "";

        data.recentMessages.forEach(msg => {
            const row = document.createElement("tr");
            const status = String(msg.status || "new").toLowerCase();
            row.innerHTML = `
                <td class="ps-4"></td>
                <td></td>
                <td></td>
                <td class="pe-4"><span class="status-badge ${status}"></span></td>`;
            const cells = row.querySelectorAll("td");
            cells[0].textContent = msg.name || "—";
            cells[1].textContent = msg.email || "—";
            cells[2].textContent = msg.subject || "—";
            cells[3].querySelector("span").textContent = msg.status || "New";
            table.appendChild(row);
        });

    } catch (err) {

        console.error(err);

        alert("Failed to load dashboard.");

    }
    
});








