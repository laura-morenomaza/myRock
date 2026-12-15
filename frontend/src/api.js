import { ref } from 'vue';

let apiBaseUrl;
export const currentUser = ref(null);
export const currentGuest = ref(null);

if (process.env.VUE_APP_API_URL) {
  apiBaseUrl = process.env.VUE_APP_API_URL;
} else if (process.env.NODE_ENV === "production") {
  apiBaseUrl = "/api";
} else {
  apiBaseUrl = `http://${window.location.hostname}:9000/api`;
}

// Authentication and catalogue routes use the same server.
const apiUrl = new URL(apiBaseUrl, window.location.origin);
const authBaseUrl = new URL("/auth/", apiUrl);

export async function loadCurrentUser() {
    const response = await fetch(new URL('status', authBaseUrl), {
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error('Could not check the session.');
    }

    const data = await response.json();
    currentUser.value = data.user;
    currentGuest.value = data.guest ?? null;
}

export { apiBaseUrl, authBaseUrl };
