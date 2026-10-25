import data from "../../../data/database.json";

export const areas = data.ClimbingArea;
export const routes = data.Route;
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

export function areaName(areaId) {
  return areas.find((area) => area.area_id === areaId)?.area_name ?? "Unknown area";
}

export function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label ?? value;
}
