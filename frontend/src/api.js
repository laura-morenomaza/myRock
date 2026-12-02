let apiBaseUrl;

if (process.env.VUE_APP_API_URL) {
  apiBaseUrl = process.env.VUE_APP_API_URL;
} else if (process.env.NODE_ENV === "production") {
  apiBaseUrl = "/api";
} else {
  apiBaseUrl = "http://localhost:9000/api";
}

export { apiBaseUrl };
