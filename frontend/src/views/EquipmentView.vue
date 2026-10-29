<template>
  <div class="equipment-page">
    <!-- Top Header Row -->
    <div class="page-heading">
      <div class="header-text">
        <h1>Equipment</h1>
        <p class="page-subtitle">
          Inspect indoor-gym inventory, availability and equipment details.
        </p>
      </div>
      <router-link to="/equipment/new" class="action-button action-button-outline">
        + Add equipment
      </router-link>
    </div>

    <!-- Filters Bar -->
    <div class="filters-row">
      <div class="select-wrapper">
        <select v-model="pendingGym" class="filter-select" aria-label="Indoor gym">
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
        <select v-model="pendingStatus" class="filter-select" aria-label="Availability">
          <option value="all">Availability: all statuses ▾</option>
          <option value="Available">Availability: Available ▾</option>
          <option value="Borrowed">Availability: Borrowed ▾</option>
          <option value="Maintenance">Availability: Maintenance ▾</option>
        </select>
      </div>

      <button type="button" class="reset-button" @click="resetFilters">
        Reset
      </button>
    </div>

    <!-- Summary & Filter Actions Bar -->
    <div class="summary-bar">
      <div class="summary-stats">
        {{ filteredEquipment.length }} items · {{ availableCount }} available ·
        {{ borrowedCount }} borrowed · {{ maintenanceCount }} maintenance
      </div>
      <div class="summary-actions">
        <button type="button" class="action-button action-button-primary" @click="applyFilters">
          Apply filters
        </button>
        <router-link to="/equipment/borrowing" class="action-button action-button-outline">
          My borrowing
        </router-link>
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

        <!-- Borrow Call to Action -->
        <div class="borrow-section">
          <button
            type="button"
            class="action-button action-button-primary borrow-button"
            :disabled="getStatus(selectedItem) !== 'Available'"
            @click="borrowEquipment(selectedItem)"
          >
            Borrow equipment
          </button>
          <p class="auth-hint">
            <template v-if="getStatus(selectedItem) === 'Available'">
              Sign in to borrow this available item.
            </template>
            <template v-else-if="getStatus(selectedItem) === 'Borrowed'">
              Currently borrowed by
              {{ getBorrowerName(selectedItem.user_id) }}.
            </template>
            <template v-else>
              This item is in maintenance and unavailable for borrowing.
            </template>
          </p>
        </div>

        <!-- CRUD Links -->
        <div class="crud-links">
          <router-link
            :to="`/equipment/${selectedItem.equipment_id}`"
            class="crud-link"
          >
            Show
          </router-link>
          <router-link
            :to="`/equipment/${selectedItem.equipment_id}/edit`"
            class="crud-link"
          >
            Edit
          </router-link>
          <button
            type="button"
            class="crud-link crud-delete"
            @click="deleteEquipment(selectedItem.equipment_id)"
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
import databaseData from "../../../data/database.json";

export default {
  name: "EquipmentView",
  data() {
    // Read the source JSON into copies; this prototype never saves it.
    const rawAreas = databaseData.ClimbingArea || [];
    const rawUsers = databaseData.User || [];
    const rawEquipment = databaseData.Equipment || [];

    return {
      areas: JSON.parse(JSON.stringify(rawAreas)),
      users: JSON.parse(JSON.stringify(rawUsers)),
      equipmentList: JSON.parse(JSON.stringify(rawEquipment)),
      pendingGym: "all",
      pendingStatus: "all",
      appliedGym: "all",
      appliedStatus: "all",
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
        return matchesGym && matchesStatus;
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
    const queryId = Number(this.$route.query.selected);
    if (queryId) {
      const found = this.equipmentList.find((i) => i.equipment_id === queryId);
      if (found) {
        this.selectedItem = found;
        return;
      }
    }
    if (this.equipmentList.length > 0) {
      this.selectedItem = this.equipmentList[0];
    }
  },
  methods: {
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
    getStatusBannerClass(status) {
      if (status === "Available") return "banner-available";
      if (status === "Borrowed") return "banner-borrowed";
      return "banner-maintenance";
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
    applyFilters() {
      this.appliedGym = this.pendingGym;
      this.appliedStatus = this.pendingStatus;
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
    resetFilters() {
      this.pendingGym = "all";
      this.pendingStatus = "all";
      this.appliedGym = "all";
      this.appliedStatus = "all";
      this.selectedItem = this.equipmentList[0] || null;
    },
    borrowEquipment(item) {
      if (this.getStatus(item) !== "Available") return;
      item.user_id = 4; // Oriane Bertone
      item.equipment_availability = false;
    },
    deleteEquipment(id) {
      this.equipmentList = this.equipmentList.filter(
        (item) => item.equipment_id !== id
      );
      this.selectedItem = this.filteredEquipment[0] || null;
    },
  },
};
</script>

<style scoped>
/* Filters Row */
.equipment-page .filters-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.equipment-page .select-wrapper {
  flex: 1;
  max-width: 390px;
}

.equipment-page .filter-select {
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
  transition: border-color 0.15s;
}

.equipment-page .filter-select:focus {
  border-color: #ea521f;
}

.equipment-page .reset-button {
  min-height: 0;
  text-underline-offset: auto;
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

/* Right Card: Details Panel */

.equipment-page .details-eyebrow {
  font-size: 12px;
  text-transform: uppercase;
  color: #777777;
  letter-spacing: 0.03em;
  margin-bottom: 10px;
}

/* Borrow Action & CRUD Links */
.equipment-page .borrow-section {
  margin-bottom: 22px;
}

.equipment-page .borrow-button {
  padding: 11px 36px;
  margin-bottom: 12px;
}

.equipment-page .auth-hint {
  margin: 0;
  font-size: 12.5px;
  color: #6b6b6b;
}

.equipment-page .crud-links {
  display: flex;
  gap: 28px;
  padding-left: 14px;
}

@media (max-width: 820px) {
  .equipment-page .main-grid {
    grid-template-columns: 1fr;
  }
  .equipment-page .filters-row {
    flex-direction: column;
    align-items: stretch;
  }
  .equipment-page .select-wrapper {
    max-width: none;
  }
}
</style>
