<script>
import { currentGuest, currentUser, isAdministrator, requestApi } from "../../api";
import EquipmentSpecs from "./EquipmentSpecs.vue";
import { equipmentStatus, formatSize, formatText } from "./equipment";

export default {
  name: "EquipmentView",
  components: { EquipmentSpecs },
  data() {
    return {
      areas: [],
      equipmentList: [],
      loading: true,
      errorMessage: "",
      busy: false,
      // Pending filters are the dropdown choices. Applied filters drive the list.
      pendingGym: "all",
      pendingStatus: "all",
      appliedGym: "all",
      appliedStatus: "all",
      selectedItem: null,
    };
  },
  computed: {
    signedInUser() {
      return currentUser.value;
    },
    canBorrow() {
      return Boolean(this.signedInUser || currentGuest.value);
    },
    canManage() {
      return isAdministrator.value;
    },
    selectedGym() {
      return this.areas.find(area => area.area_id === this.selectedItem?.area_id);
    },
    filteredEquipment() {
      return this.equipmentList.filter((item) => {
        const matchesGym = this.appliedGym === "all" || item.area_id === Number(this.appliedGym);
        const matchesStatus = this.appliedStatus === "all" || this.getStatus(item) === this.appliedStatus;
        return matchesGym && matchesStatus;
      });
    },
    availableCount() {
      return this.filteredEquipment.filter((item) => this.getStatus(item) === "Available").length;
    },
    borrowedCount() {
      return this.filteredEquipment.filter((item) => this.getStatus(item) === "Borrowed").length;
    },
    maintenanceCount() {
      return this.filteredEquipment.filter((item) => this.getStatus(item) === "Maintenance").length;
    },
  },
  methods: {
    async getAllData() {
      const loadedAreas = await requestApi("/equipment/gyms");
      const loadedEquipment = await requestApi("/equipment/list");
      if (!Array.isArray(loadedAreas) || !Array.isArray(loadedEquipment)) {
        throw new Error("Unexpected equipment response from the backend.");
      }
      // When returning from a record, select the item requested in the URL.
      const selectedId = Number(this.$route.query.selected) || this.selectedItem?.equipment_id;
      this.areas = loadedAreas;
      this.equipmentList = loadedEquipment;
      this.selectedItem =
        this.filteredEquipment.find((item) => item.equipment_id === selectedId) ||
        this.filteredEquipment[0] ||
        null;
    },
    applyFilters() {
      this.appliedGym = this.pendingGym;
      this.appliedStatus = this.pendingStatus;
      if (!this.filteredEquipment.includes(this.selectedItem)) {
        this.selectedItem = this.filteredEquipment[0] || null;
      }
    },
    resetFilters() {
      this.pendingGym = "all";
      this.pendingStatus = "all";
      this.applyFilters();
      this.selectedItem = this.equipmentList[0] || null;
    },
    async borrowEquipment(item) {
      if (!this.canBorrow || this.busy || this.getStatus(item) !== "Available") return;
      this.busy = true;
      this.errorMessage = "";
      try {
        await requestApi(`/equipment/borrow/${item.equipment_id}`, { method: "POST" });
        await this.getAllData();
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.busy = false;
      }
    },
    async sendDelRequest(item) {
      if (this.busy || !window.confirm(`Delete equipment #${item.equipment_id}?`)) return;
      this.busy = true;
      this.errorMessage = "";
      try {
        await requestApi(`/equipment/delete/${item.equipment_id}`, { method: "DELETE" });
        await this.getAllData();
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.busy = false;
      }
    },
    async changeMaintenance(item) {
      if (this.busy) return;
      const action = this.getStatus(item) === "Maintenance" ? "reactivate" : "maintenance";
      this.busy = true;
      this.errorMessage = "";
      try {
        await requestApi(`/equipment/${action}/${item.equipment_id}`, { method: "POST" });
        await this.getAllData();
      } catch (error) {
        this.errorMessage = error.message;
      } finally {
        this.busy = false;
      }
    },
    formatText,
    formatSize,
    getStatus: equipmentStatus,
    getBorrowerLabel(item) {
      if (this.getStatus(item) !== "Borrowed") return "None";
      if (item.borrowed_by_guest === true) return "You";
      return this.signedInUser?.user_id === item.user_id ? "You" : "Another climber";
    },
  },
  async mounted() {
    try {
      await this.getAllData();
    } catch (error) {
      this.errorMessage = "Could not load equipment. " + error.message;
    } finally {
      this.loading = false;
    }
  },
};
</script>

<template>
  <div>
    <div class="page-heading">
      <div>
        <h1>Equipment</h1>
        <p class="page-subtitle">Check which equipment is available at indoor gyms.</p>
      </div>
      <div v-if="canBorrow" class="button-group">
        <RouterLink :to="{ name: 'equipment-borrowing' }" class="action-button action-button-outline">
          My borrowings
        </RouterLink>
        <RouterLink v-if="canManage" :to="{ name: 'equipment-new' }" class="action-button action-button-primary">
          + Add equipment
        </RouterLink>
      </div>
    </div>

    <p v-if="loading" role="status">Loading equipment…</p>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>

    <template v-if="!loading">
      <form class="filter-panel" aria-label="Filter equipment" @submit.prevent="applyFilters">
        <div class="filter-grid">
          <label class="filter-field">
            <span>Indoor gym</span>
            <select v-model="pendingGym">
              <option value="all">All gyms</option>
              <option v-for="gym in areas" :key="gym.area_id" :value="gym.area_id">{{ gym.area_name }} ({{ gym.city }})</option>
            </select>
          </label>
          <label class="filter-field">
            <span>Availability</span>
            <select v-model="pendingStatus">
              <option value="all">All statuses</option>
              <option value="Available">Available</option>
              <option value="Borrowed">Borrowed</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </label>
        </div>
        <div class="list-toolbar">
          <p role="status">
            {{ filteredEquipment.length }} items · {{ availableCount }} available ·
            {{ borrowedCount }} borrowed · {{ maintenanceCount }} in maintenance
          </p>
          <div class="button-group">
            <button type="button" class="reset-button" @click="resetFilters">Reset</button>
            <button type="submit" class="action-button action-button-primary">Apply filters</button>
          </div>
        </div>
      </form>

      <div v-if="selectedItem" class="inventory-layout">
        <section class="panel inventory" aria-labelledby="inventory-title">
          <h2 id="inventory-title">Inventory</h2>
          <ul class="inventory-list">
            <li v-for="item in filteredEquipment" :key="item.equipment_id">
              <button
                type="button"
                class="inventory-item"
                :aria-pressed="selectedItem.equipment_id === item.equipment_id"
                aria-controls="equipment-details"
                @click="selectedItem = item"
              >
                <strong>{{ formatText(item.equipment_type) }} · #{{ item.equipment_id }}</strong>
                <span>{{ formatSize(item.equipment_size) }} · {{ getStatus(item) }}</span>
              </button>
            </li>
          </ul>
        </section>

        <section id="equipment-details" class="panel equipment-details" aria-labelledby="equipment-title">
          <div class="equipment-title">
            <h2 id="equipment-title">{{ formatText(selectedItem.equipment_type) }}</h2>
            <span class="status-label" :class="`status-${getStatus(selectedItem).toLowerCase()}`">{{ getStatus(selectedItem) }}</span>
          </div>
          <EquipmentSpecs :item="selectedItem" :gym="selectedGym" :borrower="getBorrowerLabel(selectedItem)" />

          <div v-if="getStatus(selectedItem) === 'Available'" class="button-group">
            <button
              v-if="canBorrow"
              type="button"
              class="action-button action-button-primary"
              :disabled="busy"
              @click="borrowEquipment(selectedItem)"
            >Borrow equipment</button>
            <RouterLink v-else :to="{ name: 'login' }">Sign in to borrow this item</RouterLink>
          </div>

          <div class="row-actions">
            <RouterLink :to="{ name: 'equipment-show', params: { id: selectedItem.equipment_id } }">Show</RouterLink>
            <RouterLink v-if="canManage" :to="{ name: 'equipment-edit', params: { id: selectedItem.equipment_id } }">Edit</RouterLink>
            <button v-if="canManage" type="button" class="danger-action" :disabled="busy" @click="sendDelRequest(selectedItem)">Delete</button>
            <button v-if="canManage && getStatus(selectedItem) !== 'Borrowed'" type="button" :disabled="busy" @click="changeMaintenance(selectedItem)">
              {{ getStatus(selectedItem) === 'Maintenance' ? 'Reactivate' : 'Mark for maintenance' }}
            </button>
          </div>
        </section>
      </div>

      <div v-else-if="!errorMessage" class="content-empty">
        <strong>No equipment found</strong>
        <p>Try different filters or reset them.</p>
        <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.inventory-layout {
  display: grid;
  grid-template-columns: minmax(13rem, 0.9fr) minmax(0, 1.6fr);
  align-items: start;
  gap: var(--section-gap);
  margin-top: var(--section-gap);
}

.inventory-list {
  display: grid;
  gap: 0.35rem;
  max-height: 29rem;
  margin: 0.75rem 0 0;
  padding: 0.25rem;
  list-style: none;
  overflow: auto;
}

.inventory-item {
  display: grid;
  width: 100%;
  gap: 0.15rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  background: transparent;
  text-align: left;
  overflow-wrap: anywhere;
}

.inventory-item span { color: var(--muted); font-size: var(--text-small); }
.inventory-item:hover { background: var(--ground); }
.inventory-item[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); }

.equipment-details {
  display: grid;
  gap: 1rem;
}

.equipment-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem var(--gap);
}

.content-empty { margin-top: var(--section-gap); }

@media (max-width: 46rem) {
  .inventory-layout { grid-template-columns: minmax(0, 1fr); }
  .inventory-list { max-height: 15rem; }
}
</style>
