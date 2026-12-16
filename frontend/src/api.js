import { computed, ref } from 'vue';

let apiBaseUrl;
export const currentUser = ref(null);
export const currentGuest = ref(null);
export const isAdministrator = computed(() => currentUser.value?.user_role === 'administrator');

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
let sessionRequest;

export function loadCurrentUser() {
    sessionRequest ??= readCurrentSession().finally(() => { sessionRequest = undefined; });
    return sessionRequest;
}

async function readCurrentSession() {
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

export async function requestApi(path, options) {
    const response = await fetch(`${apiBaseUrl}${path}`, { credentials: 'include', ...options });
    if (!response.ok) {
        const result = await response.json().catch(() => null);
        const error = new Error(result?.error || `The request failed (HTTP ${response.status}).`);
        error.status = response.status;
        throw error;
    }
    return response.status === 204 ? undefined : response.json();
}

export { apiBaseUrl, authBaseUrl };
