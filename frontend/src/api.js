let apiBaseUrl;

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

export { apiBaseUrl, authBaseUrl };
