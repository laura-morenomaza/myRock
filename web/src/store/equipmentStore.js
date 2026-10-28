// Adjust relative path to your data folder if needed
import databaseData from "../../../data/database.json";
import frontendData from "../../../data/frontend.json";

const STORAGE_KEY = "myrock_equipment_inventory";

const rawAreas = databaseData.ClimbingArea || frontendData.ClimbingArea || [];
const rawUsers = databaseData.User || [];
const rawEquipment = databaseData.Equipment || frontendData.Equipment || [];

export const equipmentStore = {
  getAreas() {
    return JSON.parse(JSON.stringify(rawAreas));
  },

  getIndoorGyms() {
    return this.getAreas().filter((area) => area.area_type === "indoor");
  },

  getUsers() {
    return JSON.parse(JSON.stringify(rawUsers));
  },

  getEquipmentList() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved equipment:", e);
      }
    }
    const initial = JSON.parse(JSON.stringify(rawEquipment));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  },

  saveEquipmentList(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  },

  getEquipmentById(id) {
    const list = this.getEquipmentList();
    return list.find((item) => item.equipment_id === Number(id)) || null;
  },

  addEquipment(data) {
    const list = this.getEquipmentList();
    const maxId = list.reduce((max, item) => Math.max(max, item.equipment_id), 0);
    const newItem = {
      ...data,
      equipment_id: maxId + 1,
    };
    list.push(newItem);
    this.saveEquipmentList(list);
    return newItem;
  },

  updateEquipment(id, updatedData) {
    const list = this.getEquipmentList();
    const index = list.findIndex((item) => item.equipment_id === Number(id));
    if (index !== -1) {
      list[index] = {
        ...list[index],
        ...updatedData,
        equipment_id: Number(id),
      };
      this.saveEquipmentList(list);
      return list[index];
    }
    return null;
  },

  deleteEquipment(id) {
    const list = this.getEquipmentList().filter(
      (item) => item.equipment_id !== Number(id)
    );
    this.saveEquipmentList(list);
    return list;
  },
};