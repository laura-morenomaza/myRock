export { requestApi as requestCatalogue } from "../api";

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

export function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label ?? value;
}
