<script setup>
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import data from "../../../data/database.json";

// Areas and users are read-only.
const areas = data.ClimbingArea;
const users = data.User;
const indoorGyms = areas.filter((area) => area.area_type === "indoor");

// Copy equipment so this page never changes the source JSON.
const equipmentList = ref(data.Equipment.map((item) => ({ ...item })));
const demoUserId = 4; // Oriane Bertone, until login is implemented.

// pending = dropdown choices; applied = filters used by the list.
const pendingGym = ref("all");
const pendingStatus = ref("all");
const appliedGym = ref("all");
const appliedStatus = ref("all");

// A computed value updates when its source data changes.
const filteredEquipment = computed(() => equipmentList.value.filter((item) => {
  const matchesGym = appliedGym.value === "all" || item.area_id === Number(appliedGym.value);
  const matchesStatus = appliedStatus.value === "all" || getStatus(item) === appliedStatus.value;
  return matchesGym && matchesStatus;
}));

const availableCount = computed(() =>
  filteredEquipment.value.filter((item) => getStatus(item) === "Available").length
);
const borrowedCount = computed(() =>
  filteredEquipment.value.filter((item) => getStatus(item) === "Borrowed").length
);
const maintenanceCount = computed(() =>
  filteredEquipment.value.filter((item) => getStatus(item) === "Maintenance").length
);

// When returning from a record, select the item requested in the URL.
const page = useRoute();
const requestedId = Number(page.query.selected);
const requestedItem = equipmentList.value.find((item) => item.equipment_id === requestedId);
const selectedItem = ref(requestedItem || equipmentList.value[0] || null);

// Buttons call these functions.
function applyFilters() {
  appliedGym.value = pendingGym.value;
  appliedStatus.value = pendingStatus.value;
  if (!filteredEquipment.value.includes(selectedItem.value)) {
    selectedItem.value = filteredEquipment.value[0] || null;
  }
}

function resetFilters() {
  pendingGym.value = "all";
  pendingStatus.value = "all";
  applyFilters();
  selectedItem.value = equipmentList.value[0] || null;
}

function borrowEquipment(item) {
  if (getStatus(item) !== "Available") return;
  item.user_id = demoUserId;
  item.equipment_availability = false;
}

function deleteEquipment(id) {
  equipmentList.value = equipmentList.value.filter((item) => item.equipment_id !== id);
  selectedItem.value = filteredEquipment.value[0] || null;
}

// Helpers that format values for display.
function formatText(value) {
  if (!value) return "Equipment";
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatNumber(id) {
  return String(id).padStart(2, "0");
}

function formatSize(size) {
  if (!size || size === "one_size") return "One size";
  return size.replaceAll(" x ", " × ");
}

function getStatus(item) {
  if (item.equipment_condition === "needs_maintenance") return "Maintenance";
  if (!item.equipment_availability || item.user_id !== null) return "Borrowed";
  return "Available";
}

function statusClass(item) {
  return "banner-" + getStatus(item).toLowerCase();
}

function getGymName(areaId) {
  const gym = areas.find((area) => area.area_id === areaId);
  return gym ? gym.area_name : `Gym #${areaId}`;
}

function getBorrowerName(userId) {
  if (!userId) return "None";
  const user = users.find((user) => user.user_id === userId);
  return user ? `${user.first_name} ${user.last_name}` : `User #${userId}`;
}
</script>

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
              {{ formatText(item.equipment_type) }}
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
          {{ formatText(selectedItem.equipment_type) }}
        </h2>
        <div class="details-gym">{{ getGymName(selectedItem.area_id) }}</div>

        <!-- Status Banner -->
        <div
          class="status-banner"
          :class="statusClass(selectedItem)"
        >
          {{ getStatus(selectedItem) }} ·
          {{ formatText(selectedItem.equipment_condition) }} condition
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
            {{ formatText(selectedItem.equipment_condition) }}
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
