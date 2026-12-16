<script>
import { apiBaseUrl, currentUser, isAdministrator } from "../api";

const apiUrl = `${apiBaseUrl}/equipment`;

export default {
  name: "EquipmentRecordView",
  data() {
    return {
      areas: [],
      users: [],
      borrowedItems: [],
      loading: true,
      loadError: "",
      actionError: "",
      saving: false,
      busy: false,
      currentEquipment: null,
      form: {},
    };
  },
  computed: {
    canManage() {
      return isAdministrator.value;
    },
    indoorGyms() {
      return this.areas;
    },
    equipmentId() {
      return Number(this.$route.params.id);
    },
    isBorrowingMode() {
      return this.$route.name === "equipment-borrowing";
    },
    isEditMode() {
      return this.$route.name === "equipment-edit";
    },
    isShowMode() {
      return this.$route.name === "equipment-show";
    },
    // Use the same return link for Back, Cancel and Submit.
    backToEquipment() {
      return {
        path: "/equipment",
        query: this.currentEquipment
          ? {
              selected: this.equipmentId,
            }
          : {},
      };
    },
  },
  methods: {
    async getAllData(signal) {
      const loadedAreas = await this.sendWebRequest(apiUrl + "/gyms", "GET", null, signal);
      const loadedUsers = this.canManage && !this.isBorrowingMode && !this.isShowMode
        ? await this.sendWebRequest(apiUrl + "/borrowers", "GET", null, signal)
        : [];
      const loadedLoans = this.isBorrowingMode
        ? await this.sendWebRequest(apiUrl + "/loans/me", "GET", null, signal)
        : [];
      if (signal?.aborted) return;
      if (!Array.isArray(loadedAreas) || !Array.isArray(loadedUsers) || !Array.isArray(loadedLoans)) {
        throw new Error("Unexpected equipment response from the backend.");
      }
      this.areas = loadedAreas;
      this.users = loadedUsers;
      this.borrowedItems = loadedLoans;
    },
    async refreshOneEquipment(signal) {
      if (!this.isEditMode && !this.isShowMode) return;
      const record = await this.sendWebRequest(apiUrl + "/show/" + this.equipmentId, "GET", null, signal);
      if (signal.aborted) return;
      this.currentEquipment = record;
      if (this.isEditMode)
        this.form = {
          ...record,
        };
    },
    async returnBorrowedItem(item) {
      if (this.busy) return;
      this.busy = true;
      this.actionError = "";
      const currentPath = this.$route.fullPath;
      try {
        await this.sendWebRequest(apiUrl + "/return/" + item.equipment_id, "POST");
        if (this.$route.fullPath === currentPath) await this.getAllData();
      } catch (error) {
        if (this.$route.fullPath === currentPath) this.actionError = error.message;
      } finally {
        this.busy = false;
      }
    },
    onConditionChange() {
      if (this.form.equipment_condition === "needs_maintenance") this.form.user_id = null;
    },
    async sendEditRequest() {
      if (this.saving || this.loading) return;
      this.saving = true;
      this.actionError = "";
      const currentPath = this.$route.fullPath;
      const id = this.isEditMode ? this.equipmentId : 0;
      try {
        const values = {
          area_id: this.form.area_id,
          user_id: this.form.user_id,
          equipment_type: this.form.equipment_type,
          equipment_weight: this.form.equipment_weight,
          equipment_size: this.form.equipment_size,
          equipment_condition: this.form.equipment_condition,
          equipment_availability:
            this.form.user_id === null && this.form.equipment_condition !== "needs_maintenance",
        };
        const result = await this.sendWebRequest(apiUrl + "/update/" + id, "POST", values);
        if (this.$route.fullPath === currentPath) {
          await this.$router.push({
            path: "/equipment",
            query: {
              selected: id || result.equipmentId,
            },
          });
        }
      } catch (error) {
        if (this.$route.fullPath === currentPath) this.actionError = error.message;
      } finally {
        this.saving = false;
      }
    },
    async sendDelRequest(item) {
      if (this.busy || !window.confirm(`Delete equipment #${item.equipment_id}?`)) return;
      this.busy = true;
      this.actionError = "";
      const currentPath = this.$route.fullPath;
      try {
        await this.sendWebRequest(apiUrl + "/delete/" + item.equipment_id, "DELETE");
        if (this.$route.fullPath === currentPath)
          await this.$router.push({
            path: "/equipment",
          });
      } catch (error) {
        if (this.$route.fullPath === currentPath) this.actionError = error.message;
      } finally {
        this.busy = false;
      }
    },
    getGymAddress(areaId) {
      const gym = this.areas.find((area) => area.area_id === areaId);
      return gym ? `${gym.address}, ${gym.city}, ${gym.country}` : "Unknown";
    },
    formatText(value) {
      if (!value) return "Equipment";
      const text = value.replaceAll("_", " ");
      return text.charAt(0).toUpperCase() + text.slice(1);
    },
    formatSize(size) {
      if (!size || size === "one_size") return "One size";
      return size.replaceAll(" x ", " × ");
    },
    getStatus(item) {
      if (item.equipment_condition === "needs_maintenance") return "Maintenance";
      if (!item.equipment_availability || item.user_id !== null) return "Borrowed";
      return "Available";
    },
    statusClass(item) {
      return "banner-" + this.getStatus(item).toLowerCase();
    },
    getGymName(areaId) {
      const gym = this.areas.find((area) => area.area_id === areaId);
      return gym ? gym.area_name : `Gym #${areaId}`;
    },
    getBorrowerLabel(item) {
      if (this.getStatus(item) !== "Borrowed") return "None";
      if (currentUser.value?.user_id === item.user_id) return "You";
      return (this.canManage && item.current_borrower) || "Another climber";
    },
    async sendWebRequest(url, methodParam = "GET", bodyObjParam = null, signal = undefined) {
      const response = await fetch(url, {
        credentials: "include",
        method: methodParam,
        body: bodyObjParam == null ? null : JSON.stringify(bodyObjParam),
        signal: signal,
      });
      if (response.status === 204) return;
      const result = await response.json();
      if (!response.ok) {
        const error = new Error(result.error || `Response status: ${response.status}`);
        error.status = response.status;
        throw error;
      }
      return result;
    },
    async refreshEquipmentPage(_, _previous, onCleanup) {
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      this.loading = true;
      this.loadError = "";
      this.actionError = "";
      this.currentEquipment = null;
      this.form = {};
      try {
        await this.getAllData(controller.signal);
        if (controller.signal.aborted) return;
        this.form = {
          equipment_type: "climbing_shoes",
          area_id: this.indoorGyms[0]?.area_id || "",
          equipment_size: "EU 38",
          equipment_weight: 0.45,
          equipment_condition: "good",
          user_id: null,
        };
        await this.refreshOneEquipment(controller.signal);
      } catch (error) {
        if (!controller.signal.aborted && error.status !== 404) {
          this.loadError = "Could not load equipment. " + error.message;
        }
      } finally {
        if (!controller.signal.aborted) this.loading = false;
      }
    },
  },
  watch: {
    "$route.fullPath": {
      handler: "refreshEquipmentPage",
      immediate: true,
    },
  },
};
</script>

<template>
  <div class="equipment-page">
    <p v-if="loading" role="status">Loading equipment…</p>
    <p v-else-if="loadError" role="alert">{{ loadError }}</p>
    <p v-if="actionError" role="alert">{{ actionError }}</p>
    <template v-if="!loading && !loadError">
    <template v-if="isBorrowingMode">
      <div class="page-heading">
        <div class="header-text">
          <h1>My borrowing</h1>
          <p class="page-subtitle">{{ borrowedItems.length }} borrowed items</p>
        </div>
        <router-link to="/equipment" class="action-button action-button-outline">
          ← Back to equipment
        </router-link>
      </div>

      <p v-if="borrowedItems.length === 0" class="empty-state">You have no active equipment loans.</p>
      <div v-else class="borrowed-items-stack">
        <div
          v-for="item in borrowedItems"
          :key="item.equipment_id"
          class="borrowed-item-box"
        >
          <div class="borrowed-box-header">
            <div>
              <div class="details-eyebrow">
                EQUIPMENT · #{{ item.equipment_id }}
              </div>
              <h3 class="borrowed-box-title">
                {{ formatText(item.equipment_type) }}
              </h3>
              <div class="borrowed-box-gym">
                {{ getGymName(item.area_id) }}
              </div>
            </div>
            <button
              type="button"
              class="action-button action-button-outline"
              @click="returnBorrowedItem(item)"
              :disabled="busy"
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
              {{ formatText(item.equipment_condition) }}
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
              v-if="canManage"
              :to="`/equipment/${item.equipment_id}/edit`"
              class="crud-link"
            >
              Edit
            </router-link>
          </div>
        </div>
      </div>
    </template>

    <!-- Show: details of the equipment requested in the URL. -->
    <template v-else-if="isShowMode || (isEditMode && !currentEquipment)">
      <div class="page-heading">
        <div class="header-text">
          <div class="details-eyebrow">
            EQUIPMENT RECORD · #{{
              currentEquipment ? currentEquipment.equipment_id : equipmentId
            }}
          </div>
          <h1>
            {{
              currentEquipment
                ? formatText(currentEquipment.equipment_type)
                : "Equipment not found"
            }}
          </h1>
          <p v-if="currentEquipment" class="page-subtitle">
            {{ getGymName(currentEquipment.area_id) }}
          </p>
        </div>
        <div class="summary-actions">
          <router-link
            :to="backToEquipment"
            class="action-button action-button-outline"
          >
            ← Back to equipment
          </router-link>
          <router-link
            v-if="canManage && currentEquipment"
            :to="`/equipment/${currentEquipment.equipment_id}/edit`"
            class="action-button action-button-primary"
          >
            Edit equipment
          </router-link>
        </div>
      </div>

      <div v-if="currentEquipment" class="card details-card">
        <div
          class="status-banner"
          :class="statusClass(currentEquipment)"
        >
          {{ getStatus(currentEquipment) }} ·
          {{ formatText(currentEquipment.equipment_condition) }} condition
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
            {{ formatText(currentEquipment.equipment_condition) }}
          </div>

          <div class="spec-label">Current borrower</div>
          <div class="spec-value">
            {{ getBorrowerLabel(currentEquipment) }}
          </div>
        </div>

        <div v-if="canManage" class="crud-links">
          <router-link
            :to="`/equipment/${currentEquipment.equipment_id}/edit`"
            class="crud-link"
          >
            Edit
          </router-link>
          <button type="button" class="crud-link crud-delete" :disabled="busy" @click="sendDelRequest(currentEquipment)">
            Delete
          </button>
        </div>
      </div>

      <div v-else class="card details-card empty-details">
        <p>The requested equipment item could not be found.</p>
      </div>
    </template>

    <!-- Add and Edit use the same form, with defaults or existing values. -->
    <template v-else>
      <div class="page-heading">
        <div class="header-text">
          <div class="details-eyebrow">
            {{
              isEditMode
                ? `UPDATE EQUIPMENT · #${equipmentId}`
                : "NEW INVENTORY ITEM"
            }}
          </div>
          <h1>{{ isEditMode ? "Edit equipment" : "Add equipment" }}</h1>
          <p class="page-subtitle">
            {{
              isEditMode
                ? "Update indoor-gym assignment, size, condition or borrower."
                : "Register a new piece of climbing equipment into an indoor gym."
            }}
          </p>
        </div>
        <router-link
          :to="backToEquipment"
          class="action-button action-button-outline"
        >
          ← Back to equipment
        </router-link>
      </div>

      <div class="card details-card">
        <form @submit.prevent="sendEditRequest" class="record-form">
          <div class="form-row">
            <div class="form-group">
              <label for="equipment-type">Equipment type</label>
              <select id="equipment-type" v-model="form.equipment_type" class="form-input" required>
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
              <label for="equipment-gym">Indoor gym</label>
              <select
                id="equipment-gym"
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
              <label for="equipment-size">Size</label>
              <input
                id="equipment-size"
                v-model="form.equipment_size"
                type="text"
                class="form-input"
                placeholder="e.g. EU 38, M, one_size, 60 m"
                required
              />
            </div>

            <div class="form-group">
              <label for="equipment-weight">Weight (kg)</label>
              <input
                id="equipment-weight"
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
              <label for="equipment-condition">Condition</label>
              <select
                id="equipment-condition"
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
              <label for="equipment-borrower">Current borrower</label>
              <select
                id="equipment-borrower"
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
              :to="backToEquipment"
              class="action-button action-button-outline"
            >
              Cancel
            </router-link>
            <button type="submit" class="action-button action-button-primary" :disabled="saving || !indoorGyms.length">
              {{ saving ? "Saving…" : isEditMode ? "Save changes" : "Create equipment" }}
            </button>
          </div>
        </form>
      </div>
    </template>
    </template>
  </div>
</template>


<style scoped>
/* Details Panel */

.equipment-page .details-eyebrow {
  font-size: 12px;
  text-transform: uppercase;
  color: #777777;
  letter-spacing: 0.03em;
  margin-bottom: 8px;
}

/* Specs Grid */

.equipment-page .compact-specs {
  row-gap: 12px;
  margin-bottom: 16px;
}

/* Borrowed Items Stack inside My Borrowing */
.equipment-page .borrowed-items-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.equipment-page .borrowed-item-box {
  border: 1px solid #e2e2e2;
  border-radius: 12px;
  padding: 20px;
  background-color: #fafafa;
}

.equipment-page .borrowed-box-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.equipment-page .borrowed-box-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 4px 0;
}

.equipment-page .borrowed-box-gym {
  font-size: 14px;
  color: #6b6b6b;
}

/* CRUD Links */
.equipment-page .crud-links {
  display: flex;
  gap: 28px;
  padding-left: 4px;
}

/* Add / Edit Form */
.equipment-page .record-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.equipment-page .form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.equipment-page .form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.equipment-page .form-group label {
  font-size: 13.5px;
  font-weight: 600;
  color: #333;
}

.equipment-page .form-input {
  width: 100%;
  min-width: 0;
  padding: 11px 16px;
  font-size: 14px;
  color: #1f1f1f;
  background-color: #fff;
  border: 1px solid #dcdcdc;
  border-radius: 10px;
  outline: none;
  transition: border-color 0.15s;
}

.equipment-page .form-input:focus {
  border-color: #ea521f;
}

.equipment-page .form-input:disabled {
  background-color: #f5f5f5;
  color: #999;
}

.equipment-page .form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}

@media (max-width: 820px) {
  .equipment-page .main-grid {
    grid-template-columns: 1fr;
  }
  .equipment-page .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
