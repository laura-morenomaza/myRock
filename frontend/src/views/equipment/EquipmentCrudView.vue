<script>
import { currentUser, isAdministrator, requestApi } from "../../api";
import EquipmentSpecs from "./EquipmentSpecs.vue";
import { equipmentStatus, formatText } from "./equipment";

export default {
  name: "EquipmentCrudView",
  components: { EquipmentSpecs },
  data() {
    return {
      areas: [],
      users: [],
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
    equipmentId() {
      return Number(this.$route.params.id);
    },
    isEditMode() {
      return this.$route.name === "equipment-edit";
    },
    isShowMode() {
      return this.$route.name === "equipment-show";
    },
    currentGym() {
      return this.areas.find(area => area.area_id === this.currentEquipment?.area_id);
    },
    currentStatus() {
      return this.currentEquipment ? equipmentStatus(this.currentEquipment) : "";
    },
    borrowerLabel() {
      if (this.currentStatus !== "Borrowed") return "None";
      if (this.currentEquipment.borrowed_by_guest === true) return "You";
      if (currentUser.value?.user_id === this.currentEquipment.user_id) return "You";
      return (this.canManage && this.currentEquipment.current_borrower) || "Another climber";
    },
    backToEquipment() {
      return {
        name: "equipment",
        query: this.currentEquipment ? { selected: this.equipmentId } : {},
      };
    },
  },
  methods: {
    formatText,
    onConditionChange() {
      if (this.form.equipment_condition === "needs_maintenance") this.form.user_id = null;
    },
    async saveEquipment() {
      if (this.saving || this.loading) return;
      this.saving = true;
      this.actionError = "";
      const currentPath = this.$route.fullPath;
      const id = this.isEditMode ? this.equipmentId : 0;
      const {
        area_id, user_id, equipment_type, equipment_weight, equipment_size, equipment_condition,
      } = this.form;
      const values = {
        area_id,
        user_id,
        equipment_type,
        equipment_weight,
        equipment_size,
        equipment_condition,
        equipment_availability: user_id === null && equipment_condition !== "needs_maintenance",
      };
      try {
        const result = await requestApi(`/equipment/update/${id}`, {
          method: "POST",
          body: JSON.stringify(values),
        });
        if (this.$route.fullPath === currentPath) {
          await this.$router.push({
            name: "equipment",
            query: { selected: id || result.equipmentId },
          });
        }
      } catch (error) {
        if (this.$route.fullPath === currentPath) this.actionError = error.message;
      } finally {
        this.saving = false;
      }
    },
    async deleteEquipment(item) {
      if (this.busy || !window.confirm(`Delete equipment #${item.equipment_id}?`)) return;
      this.busy = true;
      this.actionError = "";
      const currentPath = this.$route.fullPath;
      try {
        await requestApi(`/equipment/delete/${item.equipment_id}`, { method: "DELETE" });
        if (this.$route.fullPath === currentPath) await this.$router.push({ name: "equipment" });
      } catch (error) {
        if (this.$route.fullPath === currentPath) this.actionError = error.message;
      } finally {
        this.busy = false;
      }
    },
    async refreshEquipmentPage(_, _previous, onCleanup) {
      const controller = new AbortController();
      const { signal } = controller;
      onCleanup(() => controller.abort());
      this.loading = true;
      this.loadError = "";
      this.actionError = "";
      this.currentEquipment = null;
      this.form = {};
      try {
        const [areas, users] = await Promise.all([
          requestApi("/equipment/gyms", { signal }),
          this.canManage && !this.isShowMode ? requestApi("/equipment/borrowers", { signal }) : [],
        ]);
        if (signal.aborted) return;
        if (!Array.isArray(areas) || !Array.isArray(users)) {
          throw new Error("Unexpected equipment response from the backend.");
        }
        this.areas = areas;
        this.users = users;
        if (this.isEditMode || this.isShowMode) {
          const item = await requestApi(`/equipment/show/${this.equipmentId}`, { signal });
          if (signal.aborted) return;
          this.currentEquipment = item;
        }
        this.form = this.isEditMode ? { ...this.currentEquipment } : {
          equipment_type: "climbing_shoes",
          area_id: this.areas[0]?.area_id || "",
          equipment_size: "EU 38",
          equipment_weight: 0.45,
          equipment_condition: "good",
          user_id: null,
        };
      } catch (error) {
        if (!signal.aborted && error.status !== 404) {
          this.loadError = "Could not load equipment. " + error.message;
        }
      } finally {
        if (!signal.aborted) this.loading = false;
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
  <div>
    <RouterLink class="back-link" :to="backToEquipment">← Back to equipment</RouterLink>
    <p v-if="loading" role="status">Loading equipment…</p>
    <p v-else-if="loadError" role="alert">{{ loadError }}</p>

    <template v-else-if="(isShowMode || isEditMode) && !currentEquipment">
      <div class="content-empty">
        <h1>Equipment not found</h1>
        <p>Return to the inventory to choose another item.</p>
      </div>
    </template>

    <template v-else-if="isShowMode">
      <div class="page-heading">
        <div>
          <h1>{{ formatText(currentEquipment.equipment_type) }}</h1>
          <p v-if="currentGym" class="page-subtitle">{{ currentGym.area_name }}</p>
        </div>
        <RouterLink v-if="canManage" :to="{ name: 'equipment-edit', params: { id: equipmentId } }" class="action-button action-button-outline">
          Edit equipment
        </RouterLink>
      </div>

      <div class="record-panel">
        <p v-if="actionError" role="alert">{{ actionError }}</p>
        <p class="record-status">
          <span class="status-label" :class="`status-${currentStatus.toLowerCase()}`">{{ currentStatus }}</span>
        </p>
        <EquipmentSpecs :item="currentEquipment" :gym="currentGym" :borrower="borrowerLabel" show-address />
        <div v-if="canManage" class="row-actions record-actions">
          <button type="button" class="danger-action" :disabled="busy" @click="deleteEquipment(currentEquipment)">Delete equipment</button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="page-heading">
        <div>
          <h1>{{ isEditMode ? "Edit equipment" : "Add equipment" }}</h1>
          <p class="page-subtitle">{{ isEditMode ? "Update the equipment details below." : "Register equipment at an indoor gym." }}</p>
        </div>
      </div>

      <form class="record-panel" @submit.prevent="saveEquipment">
        <p v-if="!areas.length" role="status">Add an indoor gym before saving equipment.</p>
        <div class="form-grid">
          <label>
            <span>Equipment type</span>
            <select v-model="form.equipment_type" required>
              <option value="climbing_shoes">Climbing shoes</option>
              <option value="harness">Harness</option>
              <option value="helmet">Helmet</option>
              <option value="belay_device">Belay device</option>
              <option value="rope">Rope</option>
              <option value="crash_pad">Crash pad</option>
              <option value="chalk_bag">Chalk bag</option>
            </select>
          </label>
          <label>
            <span>Indoor gym</span>
            <select v-model.number="form.area_id" required>
              <option v-for="gym in areas" :key="gym.area_id" :value="gym.area_id">{{ gym.area_name }} ({{ gym.city }})</option>
            </select>
          </label>
          <label>
            <span>Size</span>
            <input v-model="form.equipment_size" type="text" placeholder="e.g. EU 38, M, one_size, 60 m" required />
          </label>
          <label>
            <span>Weight (kg)</span>
            <input v-model.number="form.equipment_weight" type="number" step="0.005" min="0.01" required />
          </label>
          <label>
            <span>Condition</span>
            <select v-model="form.equipment_condition" required @change="onConditionChange">
              <option value="new">New</option>
              <option value="good">Good</option>
              <option value="needs_maintenance">Needs maintenance</option>
            </select>
          </label>
          <label>
            <span>Current borrower</span>
            <select v-model="form.user_id" :disabled="form.equipment_condition === 'needs_maintenance'">
              <option :value="null">None (Available in gym)</option>
              <option v-for="user in users" :key="user.user_id" :value="user.user_id">
                {{ user.first_name }} {{ user.last_name }} (Level {{ user.climbing_level }})
              </option>
            </select>
          </label>
        </div>
        <p v-if="actionError" role="alert">{{ actionError }}</p>
        <div class="record-actions button-group">
          <RouterLink :to="backToEquipment" class="action-button action-button-outline">Cancel</RouterLink>
          <button type="submit" class="action-button action-button-primary" :disabled="saving || !areas.length">
            {{ saving ? "Saving…" : isEditMode ? "Save changes" : "Create equipment" }}
          </button>
        </div>
      </form>
    </template>
  </div>
</template>

<style scoped>
.record-status { margin-bottom: 1rem; }
</style>
