<template>
  <div class="equipment-page">
    <!-- ==================================================== -->
    <!-- MODE 1: MY BORROWING (/equipment/borrowing)          -->
    <!-- ==================================================== -->
    <template v-if="isBorrowingMode">
      <div class="page-header">
        <div class="header-text">
          <div class="details-eyebrow">ACTIVE LOANS BY CLIMBER</div>
          <h1>My borrowing</h1>
          <p class="subtitle">
            Select a borrower from the list to inspect the equipment they are
            currently borrowing.
          </p>
        </div>
        <router-link to="/equipment" class="btn-outline">
          ← Back to equipment
        </router-link>
      </div>

      <div class="summary-bar">
        <div class="summary-stats">
          {{ activeBorrowers.length }} active borrowers ·
          {{ allBorrowedEquipment.length }} borrowed items
        </div>
      </div>

      <div class="main-grid">
        <!-- Left Column: List of Users Currently Borrowing Equipment -->
        <div class="card inventory-card">
          <h2 class="inventory-title">
            Current borrowers · {{ activeBorrowers.length }}
          </h2>

          <div class="inventory-list">
            <div
              v-for="user in activeBorrowers"
              :key="user.user_id"
              class="inventory-item"
              :class="{
                active:
                  selectedBorrower && selectedBorrower.user_id === user.user_id,
              }"
              @click="selectedBorrower = user"
            >
              <div class="item-title">
                {{ formatNumber(user.user_id) }} · {{ user.first_name }}
                {{ user.last_name }}
              </div>
              <div class="item-meta status-available">
                Level {{ user.climbing_level }} ·
                {{ getUserBorrowedItems(user.user_id).length }} borrowed
              </div>
            </div>

            <div v-if="activeBorrowers.length === 0" class="empty-state">
              No climbers are currently borrowing any equipment.
            </div>
          </div>
        </div>

        <!-- Right Column: Borrowed Equipment for Selected Borrower -->
        <div v-if="selectedBorrower" class="card details-card">
          <div class="details-eyebrow">
            SELECTED BORROWER · USER #{{ selectedBorrower.user_id }}
          </div>
          <h2 class="details-title">
            {{ selectedBorrower.first_name }} {{ selectedBorrower.last_name }}
          </h2>
          <div class="details-gym">
            Climbing level {{ selectedBorrower.climbing_level }} ·
            {{ selectedBorrower.email }}
          </div>

          <div class="status-banner banner-available">
            Borrowing
            {{ getUserBorrowedItems(selectedBorrower.user_id).length }}
            equipment item(s)
          </div>

          <div class="borrowed-items-stack">
            <div
              v-for="item in getUserBorrowedItems(selectedBorrower.user_id)"
              :key="item.equipment_id"
              class="borrowed-item-box"
            >
              <div class="borrowed-box-header">
                <div>
                  <div class="details-eyebrow">
                    EQUIPMENT · #{{ item.equipment_id }}
                  </div>
                  <h3 class="borrowed-box-title">
                    {{ formatEquipmentType(item.equipment_type) }}
                  </h3>
                  <div class="borrowed-box-gym">
                    {{ getGymName(item.area_id) }}
                  </div>
                </div>
                <button
                  type="button"
                  class="btn-outline"
                  @click="returnBorrowedItem(item)"
                >
                  Return equipment
                </button>
              </div>

              <div class="specs-grid compact-specs">
                <div class="spec-label">Equipment ID</div>
                <div class="spec-value">{{ item.equipment_id }}</div>

                <div class="spec-label">Indoor gym</div>
                <div class="spec-value">
                  {{ getGymName(item.area_id) }} (ID {{ item.area_id }})
                </div>

                <div class="spec-label">Size</div>
                <div class="spec-value">
                  {{ formatSize(item.equipment_size) }}
                </div>

                <div class="spec-label">Weight</div>
                <div class="spec-value">{{ item.equipment_weight }} kg</div>

                <div class="spec-label">Condition</div>
                <div class="spec-value">
                  {{ formatCondition(item.equipment_condition) }}
                </div>
              </div>

              <div class="crud-links">
                <router-link
                  :to="`/equipment/${item.equipment_id}`"
                  class="crud-link"
                >
                  Show
                </router-link>
                <router-link
                  :to="`/equipment/${item.equipment_id}/edit`"
                  class="crud-link"
                >
                  Edit
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="card details-card empty-details">
          <p>Select a borrower from the list to view their borrowed items.</p>
        </div>
      </div>
    </template>

    <!-- ==================================================== -->
    <!-- MODE 2: SHOW EQUIPMENT DETAIL (/equipment/:id)       -->
    <!-- ==================================================== -->
    <template v-else-if="isShowMode">
      <div class="page-header">
        <div class="header-text">
          <div class="details-eyebrow">
            EQUIPMENT RECORD · #{{
              currentEquipment ? currentEquipment.equipment_id : equipmentId
            }}
          </div>
          <h1>
            {{
              currentEquipment
                ? formatEquipmentType(currentEquipment.equipment_type)
                : "Equipment not found"
            }}
          </h1>
          <p v-if="currentEquipment" class="subtitle">
            {{ getGymName(currentEquipment.area_id) }}
          </p>
        </div>
        <div class="summary-actions">
          <router-link
            :to="{
              path: '/equipment',
              query: currentEquipment
                ? { selected: currentEquipment.equipment_id }
                : {},
            }"
            class="btn-outline"
          >
            ← Back to equipment
          </router-link>
          <router-link
            v-if="currentEquipment"
            :to="`/equipment/${currentEquipment.equipment_id}/edit`"
            class="btn-primary"
          >
            Edit equipment
          </router-link>
        </div>
      </div>

      <div v-if="currentEquipment" class="card details-card">
        <div
          class="status-banner"
          :class="getStatusBannerClass(getStatus(currentEquipment))"
        >
          {{ getStatus(currentEquipment) }} ·
          {{ formatCondition(currentEquipment.equipment_condition) }} condition
        </div>

        <div class="specs-grid">
          <div class="spec-label">Equipment ID</div>
          <div class="spec-value">{{ currentEquipment.equipment_id }}</div>

          <div class="spec-label">Indoor gym</div>
          <div class="spec-value">
            {{ getGymName(currentEquipment.area_id) }} (ID
            {{ currentEquipment.area_id }})
          </div>

          <div class="spec-label">Gym address</div>
          <div class="spec-value">
            {{ getGymAddress(currentEquipment.area_id) }}
          </div>

          <div class="spec-label">Size</div>
          <div class="spec-value">
            {{ formatSize(currentEquipment.equipment_size) }}
          </div>

          <div class="spec-label">Weight</div>
          <div class="spec-value">
            {{ currentEquipment.equipment_weight }} kg
          </div>

          <div class="spec-label">Condition</div>
          <div class="spec-value">
            {{ formatCondition(currentEquipment.equipment_condition) }}
          </div>

          <div class="spec-label">Current borrower</div>
          <div class="spec-value">
            {{ getBorrowerName(currentEquipment.user_id) }}
          </div>
        </div>

        <div class="crud-links">
          <router-link
            :to="`/equipment/${currentEquipment.equipment_id}/edit`"
            class="crud-link"
          >
            Edit
          </router-link>
          <router-link to="/equipment" class="crud-link crud-delete">
            Delete
          </router-link>
        </div>
      </div>

      <div v-else class="card details-card empty-details">
        <p>The requested equipment item could not be found.</p>
      </div>
    </template>

    <!-- ==================================================== -->
    <!-- MODE 3: ADD OR EDIT FORM (/new or /:id/edit)         -->
    <!-- ==================================================== -->
    <template v-else>
      <div class="page-header">
        <div class="header-text">
          <div class="details-eyebrow">
            {{
              isEditMode
                ? `UPDATE EQUIPMENT · #${equipmentId}`
                : "NEW INVENTORY ITEM"
            }}
          </div>
          <h1>{{ isEditMode ? "Edit equipment" : "Add equipment" }}</h1>
          <p class="subtitle">
            {{
              isEditMode
                ? "Update indoor-gym assignment, size, condition or borrower."
                : "Register a new piece of climbing equipment into an indoor gym."
            }}
          </p>
        </div>
        <router-link
          :to="{
            path: '/equipment',
            query: equipmentId ? { selected: equipmentId } : {},
          }"
          class="btn-outline"
        >
          ← Back to equipment
        </router-link>
      </div>

      <div class="card details-card">
        <form @submit.prevent="submitForm" class="record-form">
          <div class="form-row">
            <div class="form-group">
              <label>Equipment type</label>
              <select v-model="form.equipment_type" class="form-input" required>
                <option value="climbing_shoes">Climbing shoes</option>
                <option value="harness">Harness</option>
                <option value="helmet">Helmet</option>
                <option value="belay_device">Belay device</option>
                <option value="rope">Rope</option>
                <option value="crash_pad">Crash pad</option>
                <option value="chalk_bag">Chalk bag</option>
              </select>
            </div>

            <div class="form-group">
              <label>Indoor gym</label>
              <select
                v-model.number="form.area_id"
                class="form-input"
                required
              >
                <option
                  v-for="gym in indoorGyms"
                  :key="gym.area_id"
                  :value="gym.area_id"
                >
                  {{ gym.area_name }} ({{ gym.city }})
                </option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Size</label>
              <input
                v-model="form.equipment_size"
                type="text"
                class="form-input"
                placeholder="e.g. EU 38, M, one_size, 60 m"
                required
              />
            </div>

            <div class="form-group">
              <label>Weight (kg)</label>
              <input
                v-model.number="form.equipment_weight"
                type="number"
                step="0.005"
                min="0.01"
                class="form-input"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Condition</label>
              <select
                v-model="form.equipment_condition"
                class="form-input"
                @change="onConditionChange"
                required
              >
                <option value="new">New</option>
                <option value="good">Good</option>
                <option value="needs_maintenance">Needs maintenance</option>
              </select>
            </div>

            <div class="form-group">
              <label>Current borrower</label>
              <select
                v-model="form.user_id"
                class="form-input"
                :disabled="form.equipment_condition === 'needs_maintenance'"
              >
                <option :value="null">None (Available in gym)</option>
                <option
                  v-for="user in users"
                  :key="user.user_id"
                  :value="user.user_id"
                >
                  {{ user.first_name }} {{ user.last_name }} (Level
                  {{ user.climbing_level }})
                </option>
              </select>
            </div>
          </div>

          <div class="form-actions">
            <router-link
              :to="{
                path: '/equipment',
                query: equipmentId ? { selected: equipmentId } : {},
              }"
              class="btn-outline"
            >
              Cancel
            </router-link>
            <button type="submit" class="btn-primary">
              {{ isEditMode ? "Save changes" : "Create equipment" }}
            </button>
          </div>
        </form>
      </div>
    </template>
  </div>
</template>

<script>
import databaseData from "../../../data/database.json";

export default {
  name: "EquipmentRecordView",
  data() {
    const rawAreas = databaseData.ClimbingArea || [];
    const rawUsers = databaseData.User || [];
    const rawEquipment = databaseData.Equipment || [];

    return {
      areas: JSON.parse(JSON.stringify(rawAreas)),
      users: JSON.parse(JSON.stringify(rawUsers)),
      equipmentList: JSON.parse(JSON.stringify(rawEquipment)),
      selectedBorrower: null,
      form: {
        equipment_type: "climbing_shoes",
        area_id: 1,
        equipment_size: "EU 38",
        equipment_weight: 0.45,
        equipment_condition: "good",
        user_id: null,
      },
    };
  },
  computed: {
    equipmentId() {
      return this.$route.params.id ? Number(this.$route.params.id) : null;
    },
    isBorrowingMode() {
      return (
        this.$route.path.endsWith("/borrowing") ||
        this.$route.name === "equipment-borrowing"
      );
    },
    isEditMode() {
      return Boolean(this.equipmentId) && this.$route.path.endsWith("/edit");
    },
    isShowMode() {
      return (
        Boolean(this.equipmentId) &&
        !this.isEditMode &&
        !this.isBorrowingMode
      );
    },
    indoorGyms() {
      return this.areas.filter((area) => area.area_type === "indoor");
    },
    currentEquipment() {
      if (!this.equipmentId) return null;
      return (
        this.equipmentList.find(
          (item) => item.equipment_id === this.equipmentId
        ) || null
      );
    },
    allBorrowedEquipment() {
      return this.equipmentList.filter(
        (item) => item.user_id !== null && this.getStatus(item) === "Borrowed"
      );
    },
    activeBorrowers() {
      const borrowerIds = [
        ...new Set(this.allBorrowedEquipment.map((item) => item.user_id)),
      ];
      return this.users.filter((user) => borrowerIds.includes(user.user_id));
    },
  },
  watch: {
    "$route.fullPath": {
      immediate: true,
      handler() {
        this.initializeView();
      },
    },
  },
  methods: {
    initializeView() {
      if (this.isBorrowingMode) {
        if (this.activeBorrowers.length > 0 && !this.selectedBorrower) {
          this.selectedBorrower = this.activeBorrowers[0];
        }
      } else if (this.isEditMode && this.currentEquipment) {
        this.form = {
          equipment_type: this.currentEquipment.equipment_type,
          area_id: this.currentEquipment.area_id,
          equipment_size: this.currentEquipment.equipment_size,
          equipment_weight: this.currentEquipment.equipment_weight,
          equipment_condition: this.currentEquipment.equipment_condition,
          user_id: this.currentEquipment.user_id ?? null,
        };
      } else if (!this.isShowMode) {
        this.form = {
          equipment_type: "climbing_shoes",
          area_id: this.indoorGyms[0]?.area_id || 1,
          equipment_size: "EU 38",
          equipment_weight: 0.45,
          equipment_condition: "good",
          user_id: null,
        };
      }
    },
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
    getGymAddress(areaId) {
      const gym = this.areas.find((a) => a.area_id === areaId);
      return gym ? `${gym.address}, ${gym.city}, ${gym.country}` : "Unknown";
    },
    getBorrowerName(userId) {
      if (!userId) return "None";
      const user = this.users.find((u) => u.user_id === userId);
      return user ? `${user.first_name} ${user.last_name}` : `User #${userId}`;
    },
    getUserBorrowedItems(userId) {
      return this.equipmentList.filter(
        (item) => item.user_id === userId && this.getStatus(item) === "Borrowed"
      );
    },
    returnBorrowedItem(item) {
      item.user_id = null;
      item.equipment_availability =
        item.equipment_condition !== "needs_maintenance";

      if (
        this.selectedBorrower &&
        this.getUserBorrowedItems(this.selectedBorrower.user_id).length === 0
      ) {
        this.selectedBorrower = this.activeBorrowers[0] || null;
      }
    },
    onConditionChange() {
      if (this.form.equipment_condition === "needs_maintenance") {
        this.form.user_id = null;
      }
    },
    submitForm() {
      this.$router.push({
        path: "/equipment",
        query: this.equipmentId ? { selected: this.equipmentId } : {},
      });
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

/* Header */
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

/* Buttons */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #ea521f;
  color: #ffffff;
  border: none;
  border-radius: 999px;
  padding: 10px 28px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s;
}

.btn-primary:hover {
  background-color: #d44415;
}

.btn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  color: #2b2b2b;
  border: 1px solid #dcdcdc;
  border-radius: 999px;
  padding: 10px 26px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}

.btn-outline:hover {
  border-color: #bcbcbc;
  background-color: #fafafa;
}

/* Main Grid & Cards */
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

/* Details Panel */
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
  margin-bottom: 8px;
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

/* Status Banner */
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

/* Specs Grid */
.specs-grid {
  display: grid;
  grid-template-columns: 190px 1fr;
  row-gap: 18px;
  margin-bottom: 28px;
  font-size: 13.5px;
}

.compact-specs {
  row-gap: 12px;
  margin-bottom: 16px;
}

.spec-label {
  color: #6b6b6b;
}

.spec-value {
  font-weight: 600;
  color: #1f1f1f;
}

/* Borrowed Items Stack inside My Borrowing */
.borrowed-items-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.borrowed-item-box {
  border: 1px solid #e2e2e2;
  border-radius: 12px;
  padding: 20px;
  background-color: #fafafa;
}

.borrowed-box-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.borrowed-box-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 4px 0;
}

.borrowed-box-gym {
  font-size: 14px;
  color: #6b6b6b;
}

/* CRUD Links */
.crud-links {
  display: flex;
  gap: 28px;
  padding-left: 4px;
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

/* Add / Edit Form */
.record-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 13.5px;
  font-weight: 600;
  color: #333;
}

.form-input {
  padding: 11px 16px;
  font-size: 14px;
  color: #1f1f1f;
  background-color: #fff;
  border: 1px solid #dcdcdc;
  border-radius: 10px;
  outline: none;
  transition: border-color 0.15s;
}

.form-input:focus {
  border-color: #ea521f;
}

.form-input:disabled {
  background-color: #f5f5f5;
  color: #999;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}

@media (max-width: 820px) {
  .main-grid {
    grid-template-columns: 1fr;
  }
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>