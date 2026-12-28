const Api = {

    getToken() {
        return localStorage.getItem("token");
    },

    redirectToLogin() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (!window.location.pathname.endsWith("/admin/login.html")) {
            window.location.href = "login.html";
        }
    },

    async parseResponse(response, protectedRequest = false) {
        let data = {};

        try {
            data = await response.json();
        } catch (error) {
            data = {
                success: false,
                message: "Unexpected server response."
            };
        }

        if (
            protectedRequest &&
            [400, 401, 403].includes(response.status)
        ) {
            this.redirectToLogin();
        }

        return data;
    },

    async post(endpoint, data) {

        const response = await fetch(`${API.BASE_URL}${endpoint}`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${this.getToken()}`
            },

            body: JSON.stringify(data)

        });

        return await this.parseResponse(response, true);

    },

    async publicGet(endpoint) {

        const response = await fetch(`${API.BASE_URL}${endpoint}`);
        const data = await this.parseResponse(response);

        if (!response.ok) {
            throw new Error(
                data.message || `Public request failed: ${response.status}`
            );
        }

        return data;

    },

    async publicPost(endpoint, data) {

        const response = await fetch(`${API.BASE_URL}${endpoint}`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(data)

        });

        return await this.parseResponse(response);

    },

    async get(endpoint) {

        const response = await fetch(`${API.BASE_URL}${endpoint}`, {

            headers: {
                "Authorization": `Bearer ${this.getToken()}`
            }

        });

        return await this.parseResponse(response, true);

    },


    async delete(endpoint) {

    const response = await fetch(`${API.BASE_URL}${endpoint}`, {

        method: "DELETE",

        headers: {
            "Authorization": `Bearer ${this.getToken()}`
        }

    });

    return await this.parseResponse(response, true);

},

async put(endpoint, data) {

    const response = await fetch(`${API.BASE_URL}${endpoint}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${this.getToken()}`
        },

        body: JSON.stringify(data)

    });

    return await this.parseResponse(response, true);

},


async upload(file) {

    if (!file || !file.type || !file.type.startsWith("image/")) {
        return {
            success: false,
            message: "Please select a valid image file."
        };
    }

    const formData = new FormData();

    formData.append("image", file);

    let lastNetworkError = null;

    for (let attempt = 0; attempt < 3; attempt++) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 120000);

        try {
            const response = await fetch(
                `${API.BASE_URL}/uploads`,
                {
                    method: "POST",

                    headers: {
                        "Authorization": `Bearer ${this.getToken()}`
                    },

                    body: formData,
                    signal: controller.signal
                }
            );

            window.clearTimeout(timeoutId);
            return await this.parseResponse(response, true);
        }
        catch (error) {
            window.clearTimeout(timeoutId);
            lastNetworkError = error;

            if (attempt < 2) {
                await new Promise(resolve => window.setTimeout(resolve, 750 * (attempt + 1)));
            }
        }
    }

    console.error("Upload failed after retries:", lastNetworkError);

    return {
        success: false,
        message: "The upload was interrupted by a network connection change. Check your connection and try again."
    };
}


};
