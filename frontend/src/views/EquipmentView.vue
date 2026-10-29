<template>
  <div class="equipment-page">
    <!-- Top Header Row -->
    <div class="page-header">
      <div class="header-text">
        <h1>Equipment</h1>
        <p class="subtitle">
          Inspect indoor-gym inventory, availability and equipment details.
        </p>
      </div>
      <button class="btn-outline" @click="goToAddEquipment">
        + Add equipment
      </button>
    </div>

    <!-- Filters Bar -->
    <div class="filters-row">
      <div class="select-wrapper">
        <select v-model="pendingGym" class="filter-select">
          <option value="all">Indoor gym: all gyms ▾</option>
          <option
            v-for="gym in indoorGyms"
            :key="gym.area_id"
            :value="gym.area_id"
          >
            Indoor gym: {{ gym.area_name }} ({{ gym.city }}) ▾
          </option>
        </select>
      </div>

      <div class="select-wrapper">
        <select v-model="pendingStatus" class="filter-select">
          <option value="all">Availability: all statuses ▾</option>
          <option value="Available">Availability: Available ▾</option>
          <option value="Borrowed">Availability: Borrowed ▾</option>
          <option value="Maintenance">Availability: Maintenance ▾</option>
        </select>
      </div>

      <button class="btn-link" @click="resetFilters">Reset</button>
    </div>

    <!-- Summary & Filter Actions Bar -->
    <div class="summary-bar">
      <div class="summary-stats">
        {{ filteredEquipment.length }} items · {{ availableCount }} available ·
        {{ borrowedCount }} borrowed · {{ maintenanceCount }} maintenance
      </div>
      <div class="summary-actions">
        <button class="btn-primary" @click="applyFilters">Apply filters</button>
        <button
          class="btn-outline"
          :class="{ 'btn-active-filter': onlyMyBorrowing }"
          @click="toggleMyBorrowing"
        >
          {{ onlyMyBorrowing ? "All inventory" : "My borrowing" }}
        </button>
      </div>
    </div>

    <!-- Main Master-Detail Content -->
    <div class="main-grid">
      <!-- Left Column: Inventory List -->
      <div class="card inventory-card">
        <h2 class="inventory-title">
          Inventory · {{ filteredEquipment.length }} items
        </h2>

        <div class="inventory-list">
          <div
            v-for="item in filteredEquipment"
            :key="item.equipment_id"
            class="inventory-item"
            :class="{
              active:
                selectedItem && selectedItem.equipment_id === item.equipment_id,
            }"
            @click="selectedItem = item"
          >
            <div class="item-title">
              {{ formatNumber(item.equipment_id) }} ·
              {{ formatEquipmentType(item.equipment_type) }}
            </div>
            <div
              class="item-meta"
              :class="{ 'status-available': getStatus(item) === 'Available' }"
            >
              {{ formatSize(item.equipment_size) }} · {{ getStatus(item) }}
            </div>
          </div>

          <div v-if="filteredEquipment.length === 0" class="empty-state">
            No equipment matches the selected filters.
          </div>
        </div>
      </div>

      <!-- Right Column: Selected Equipment Details -->
      <div v-if="selectedItem" class="card details-card">
        <div class="details-eyebrow">
          SELECTED EQUIPMENT · #{{ selectedItem.equipment_id }}
        </div>
        <h2 class="details-title">
          {{ formatEquipmentType(selectedItem.equipment_type) }}
        </h2>
        <div class="details-gym">{{ getGymName(selectedItem.area_id) }}</div>

        <!-- Status Banner -->
        <div
          class="status-banner"
          :class="getStatusBannerClass(getStatus(selectedItem))"
        >
          {{ getStatus(selectedItem) }} ·
          {{ formatCondition(selectedItem.equipment_condition) }} condition
        </div>

        <!-- Metadata Specs Grid -->
        <div class="specs-grid">
          <div class="spec-label">Equipment ID</div>
          <div class="spec-value">{{ selectedItem.equipment_id }}</div>

          <div class="spec-label">Indoor gym</div>
          <div class="spec-value">
            {{ getGymName(selectedItem.area_id) }} (ID
            {{ selectedItem.area_id }})
          </div>

          <div class="spec-label">Size</div>
          <div class="spec-value">
            {{ formatSize(selectedItem.equipment_size) }}
          </div>

          <div class="spec-label">Weight</div>
          <div class="spec-value">{{ selectedItem.equipment_weight }} kg</div>

          <div class="spec-label">Condition</div>
          <div class="spec-value">
            {{ formatCondition(selectedItem.equipment_condition) }}
          </div>

          <div class="spec-label">Current borrower</div>
          <div class="spec-value">
            {{ getBorrowerName(selectedItem.user_id) }}
          </div>
        </div>

        <!-- Borrow / Return Call to Action -->
        <div class="borrow-section">
          <button
            v-if="getStatus(selectedItem) === 'Available'"
            class="btn-primary btn-borrow"
            @click="borrowEquipment(selectedItem)"
          >
            Borrow equipment
          </button>
          <button
            v-else-if="getStatus(selectedItem) === 'Borrowed'"
            class="btn-outline btn-borrow"
            @click="returnEquipment(selectedItem)"
          >
            Return equipment
          </button>
          <button v-else class="btn-primary btn-borrow" disabled>
            Borrow equipment
          </button>

          <p class="auth-hint">
            <template v-if="getStatus(selectedItem) === 'Available'">
              Sign in to borrow this available item.
            </template>
            <template v-else-if="getStatus(selectedItem) === 'Borrowed'">
              Currently borrowed by {{ getBorrowerName(selectedItem.user_id) }}.
            </template>
            <template v-else>
              This item is currently under maintenance and cannot be borrowed.
            </template>
          </p>
        </div>

        <!-- CRUD Links (Redirect to Pages) -->
        <div class="crud-links">
          <button class="crud-link" @click="goToShow(selectedItem.equipment_id)">
            Show
          </button>
          <button class="crud-link" @click="goToEdit(selectedItem.equipment_id)">
            Edit
          </button>
          <button
            class="crud-link crud-delete"
            @click="deleteItem(selectedItem)"
          >
            Delete
          </button>
        </div>
      </div>

      <div v-else class="card details-card empty-details">
        <p>Select an item from the inventory to inspect its details.</p>
      </div>
    </div>
  </div>
</template>

<script>
import { equipmentStore } from "../store/equipmentStore";

export default {
  name: "EquipmentView",
  data() {
    return {
      areas: [],
      users: [],
      equipmentList: [],
      pendingGym: "all",
      pendingStatus: "all",
      appliedGym: "all",
      appliedStatus: "all",
      onlyMyBorrowing: false,
      currentUserId: 4, // Default active climber (e.g., Oriane Bertone, user_id 4)
      selectedItem: null,
    };
  },
  computed: {
    indoorGyms() {
      return this.areas.filter((area) => area.area_type === "indoor");
    },
    filteredEquipment() {
      return this.equipmentList.filter((item) => {
        const matchesGym =
          this.appliedGym === "all" ||
          item.area_id === Number(this.appliedGym);
        const status = this.getStatus(item);
        const matchesStatus =
          this.appliedStatus === "all" || status === this.appliedStatus;
        const matchesBorrowing =
          !this.onlyMyBorrowing || status === "Borrowed";
        return matchesGym && matchesStatus && matchesBorrowing;
      });
    },
    availableCount() {
      return this.filteredEquipment.filter(
        (item) => this.getStatus(item) === "Available"
      ).length;
    },
    borrowedCount() {
      return this.filteredEquipment.filter(
        (item) => this.getStatus(item) === "Borrowed"
      ).length;
    },
    maintenanceCount() {
      return this.filteredEquipment.filter(
        (item) => this.getStatus(item) === "Maintenance"
      ).length;
    },
  },
  created() {
    this.loadData();
  },
  methods: {
    loadData() {
      this.areas = equipmentStore.getAreas();
      this.users = equipmentStore.getUsers();
      this.equipmentList = equipmentStore.getEquipmentList();

      const requestedId = Number(this.$route.query.selected);
      if (requestedId) {
        const found = this.equipmentList.find(
          (i) => i.equipment_id === requestedId
        );
        if (found) {
          this.selectedItem = found;
          return;
        }
      }

      if (this.equipmentList.length > 0) {
        this.selectedItem = this.equipmentList[0];
      }
    },

    // Navigation actions
    goToAddEquipment() {
      this.$router.push("/equipment/new");
    },
    goToShow(id) {
      this.$router.push(`/equipment/${id}`);
    },
    goToEdit(id) {
      this.$router.push(`/equipment/${id}/edit`);
    },

    // Formatting helpers
    formatNumber(num) {
      return String(num).padStart(2, "0");
    },
    formatEquipmentType(type) {
      const map = {
        climbing_shoes: "Climbing shoes",
        harness: "Harness",
        helmet: "Helmet",
        belay_device: "Belay device",
        rope: "Rope",
        crash_pad: "Crash pad",
        chalk_bag: "Chalk bag",
      };
      if (map[type]) return map[type];
      if (!type) return "Equipment";
      const clean = type.replace(/_/g, " ");
      return clean.charAt(0).toUpperCase() + clean.slice(1);
    },
    formatSize(size) {
      if (!size || size === "one_size") return "One size";
      return size.replace(/ x /g, " × ");
    },
    formatCondition(condition) {
      const map = {
        good: "Good",
        new: "New",
        needs_maintenance: "Needs maintenance",
      };
      return map[condition] || condition;
    },
    getStatus(item) {
      if (item.equipment_condition === "needs_maintenance") {
        return "Maintenance";
      }
      if (!item.equipment_availability || item.user_id !== null) {
        return "Borrowed";
      }
      return "Available";
    },
    getGymName(areaId) {
      const gym = this.areas.find((a) => a.area_id === areaId);
      return gym ? gym.area_name : `Gym #${areaId}`;
    },
    getBorrowerName(userId) {
      if (!userId) return "None";
      const user = this.users.find((u) => u.user_id === userId);
      return user ? `${user.first_name} ${user.last_name}` : `User #${userId}`;
    },
    getStatusBannerClass(status) {
      if (status === "Available") return "banner-available";
      if (status === "Borrowed") return "banner-borrowed";
      return "banner-maintenance";
    },

    // Filter & Borrow logic
    applyFilters() {
      this.appliedGym = this.pendingGym;
      this.appliedStatus = this.pendingStatus;
      this.syncSelectedItem();
    },
    resetFilters() {
      this.pendingGym = "all";
      this.pendingStatus = "all";
      this.appliedGym = "all";
      this.appliedStatus = "all";
      this.onlyMyBorrowing = false;
      this.selectedItem = this.equipmentList[0] || null;
    },
    toggleMyBorrowing() {
      this.onlyMyBorrowing = !this.onlyMyBorrowing;
      this.syncSelectedItem();
    },
    syncSelectedItem() {
      if (
        this.filteredEquipment.length > 0 &&
        !this.filteredEquipment.some(
          (i) => i.equipment_id === this.selectedItem?.equipment_id
        )
      ) {
        this.selectedItem = this.filteredEquipment[0];
      } else if (this.filteredEquipment.length === 0) {
        this.selectedItem = null;
      }
    },
    borrowEquipment(item) {
      const updated = equipmentStore.updateEquipment(item.equipment_id, {
        user_id: this.currentUserId,
        equipment_availability: false,
      });
      this.equipmentList = equipmentStore.getEquipmentList();
      this.selectedItem = updated;
    },
    returnEquipment(item) {
      const updated = equipmentStore.updateEquipment(item.equipment_id, {
        user_id: null,
        equipment_availability:
          item.equipment_condition !== "needs_maintenance",
      });
      this.equipmentList = equipmentStore.getEquipmentList();
      this.selectedItem = updated;
    },
    deleteItem(item) {
      this.equipmentList = equipmentStore.deleteEquipment(item.equipment_id);
      this.selectedItem = this.filteredEquipment[0] || null;
    },
  },
};
</script>

<style scoped>
.equipment-page {
  max-width: 1040px;
  margin: 0 auto;
  padding: 36px 24px 64px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,
    Arial, sans-serif;
  color: #1f1f1f;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-text h1 {
  font-size: 32px;
  font-weight: 800;
  margin: 0 0 8px 0;
  letter-spacing: -0.02em;
}

.subtitle {
  margin: 0;
  font-size: 15px;
  color: #6b6b6b;
}

.filters-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.select-wrapper {
  flex: 1;
  max-width: 390px;
}

.filter-select {
  width: 100%;
  padding: 11px 18px;
  font-size: 14px;
  color: #555;
  background-color: #fff;
  border: 1px solid #dcdcdc;
  border-radius: 999px;
  appearance: none;
  cursor: pointer;
  outline: none;
}

.filter-select:focus {
  border-color: #ea521f;
}

.btn-link {
  background: none;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: #1f1f1f;
  text-decoration: underline;
  cursor: pointer;
  padding: 8px 16px;
  margin-left: auto;
}

.summary-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
}

.summary-stats {
  font-size: 13px;
  color: #333;
}

.summary-actions {
  display: flex;
  gap: 12px;
}

.btn-primary {
  background-color: #ea521f;
  color: #ffffff;
  border: none;
  border-radius: 999px;
  padding: 10px 28px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s, opacity 0.15s;
}

.btn-primary:hover:not(:disabled) {
  background-color: #d44415;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-outline {
  background-color: #ffffff;
  color: #2b2b2b;
  border: 1px solid #dcdcdc;
  border-radius: 999px;
  padding: 10px 26px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}

.btn-outline:hover {
  border-color: #bcbcbc;
  background-color: #fafafa;
}

.btn-active-filter {
  background-color: #fcece6;
  border-color: #ea6b41;
  color: #ea521f;
}

.main-grid {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 20px;
  align-items: stretch;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e2e2;
  border-radius: 14px;
  padding: 20px;
}

.inventory-title {
  font-size: 14px;
  font-weight: 700;
  margin: 0 0 14px 4px;
  color: #1f1f1f;
}

.inventory-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.inventory-item {
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s;
}

.inventory-item:hover {
  background-color: #f9f9f9;
}

.inventory-item.active {
  background-color: #fcece6;
  border-color: #ea6b41;
}

.item-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f1f1f;
  margin-bottom: 4px;
}

.item-meta {
  font-size: 12.5px;
  color: #6b6b6b;
}

.item-meta.status-available {
  color: #2e7040;
}

.empty-state {
  padding: 24px 12px;
  text-align: center;
  font-size: 13.5px;
  color: #777;
}

.details-card {
  padding: 28px;
}

.empty-details {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #777;
  font-size: 14px;
}

.details-eyebrow {
  font-size: 12px;
  text-transform: uppercase;
  color: #777777;
  letter-spacing: 0.03em;
  margin-bottom: 10px;
}

.details-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #1a1a1a;
}

.details-gym {
  font-size: 15px;
  color: #6b6b6b;
  margin-bottom: 18px;
}

.status-banner {
  padding: 11px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 24px;
}

.banner-available {
  background-color: #f4f6f2;
  color: #2e6b3e;
}

.banner-borrowed {
  background-color: #f6f6f6;
  color: #555555;
}

.banner-maintenance {
  background-color: #fdf6ec;
  color: #94621b;
}

.specs-grid {
  display: grid;
  grid-template-columns: 190px 1fr;
  row-gap: 18px;
  margin-bottom: 28px;
  font-size: 13.5px;
}

.spec-label {
  color: #6b6b6b;
}

.spec-value {
  font-weight: 600;
  color: #1f1f1f;
}

.borrow-section {
  margin-bottom: 22px;
}

.btn-borrow {
  padding: 11px 36px;
  margin-bottom: 12px;
}

.auth-hint {
  margin: 0;
  font-size: 12.5px;
  color: #6b6b6b;
}

.crud-links {
  display: flex;
  gap: 28px;
  padding-left: 14px;
}

.crud-link {
  background: none;
  border: none;
  padding: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: #1f1f1f;
  text-decoration: underline;
  cursor: pointer;
}

.crud-delete {
  color: #b5543c;
}

@media (max-width: 820px) {
  .main-grid {
    grid-template-columns: 1fr;
  }
  .filters-row {
    flex-direction: column;
    align-items: stretch;
  }
  .select-wrapper {
    max-width: none;
  }
}
</style>