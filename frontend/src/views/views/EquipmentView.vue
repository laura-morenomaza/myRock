<script setup>
import data from "../../../../data/frontend.json";

const equipment = data.Equipment;

function areaName(areaId) {
  const area = data.ClimbingArea.find((area) => area.area_id === areaId);
  return area ? area.area_name : "Unknown area";
}
</script>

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
