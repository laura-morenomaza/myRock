export function formatText(value) {
  if (!value) return "Equipment";
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatSize(size) {
  if (!size || size === "one_size") return "One size";
  return size.replaceAll(" x ", " × ");
}

export function equipmentStatus(item) {
  if (item.equipment_condition === "needs_maintenance") return "Maintenance";
  if (!item.equipment_availability || item.user_id !== null) return "Borrowed";
  return "Available";
}
