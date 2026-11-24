const apiUrl = process.env.VUE_APP_API_URL || "http://127.0.0.1:9000/myrockapi";

export const routeTypes = [
  { value: "boulder", label: "Boulder" },
  { value: "route", label: "Route" },
  { value: "multi_pitch", label: "Multi-pitch" },
];
export const wallProfiles = [
  { value: "slab", label: "Slab" },
  { value: "vertical", label: "Vertical" },
  { value: "overhang", label: "Overhang" },
];
export const routeStatuses = [
  { value: "active", label: "Active" },
  { value: "closed", label: "Closed" },
  { value: "retired", label: "Retired" },
];

export async function requestCatalogue(path, options) {
  const response = await fetch(`${apiUrl}${path}`, options);
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    const error = new Error(result?.error || `The catalogue request failed (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? undefined : response.json();
}

export function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label ?? value;
}
