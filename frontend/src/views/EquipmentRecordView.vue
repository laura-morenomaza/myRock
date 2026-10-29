<template>
  <div class="equipment-form-page">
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
              ? "Modify indoor-gym assignment, condition, size or borrower."
              : "Register a new piece of climbing equipment into an indoor gym."
          }}
        </p>
      </div>
      <button class="btn-outline" @click="goBack">← Back to equipment</button>
    </div>

    <div class="card form-card">
      <form @submit.prevent="submitForm" class="equipment-form">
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
            <select v-model.number="form.area_id" class="form-input" required>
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
          <button type="button" class="btn-outline" @click="goBack">
            Cancel
          </button>
          <button type="submit" class="btn-primary">
            {{ isEditMode ? "Save changes" : "Create equipment" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { equipmentStore } from "../../../web/src/store/equipmentStore";

export default {
  name: "EquipmentRecordView",
  data() {
    return {
      indoorGyms: [],
      users: [],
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
    isEditMode() {
      return Boolean(this.equipmentId);
    },
  },
  created() {
    this.indoorGyms = equipmentStore.getIndoorGyms();
    this.users = equipmentStore.getUsers();

    if (this.isEditMode) {
      const existing = equipmentStore.getEquipmentById(this.equipmentId);
      if (existing) {
        this.form = {
          equipment_type: existing.equipment_type,
          area_id: existing.area_id,
          equipment_size: existing.equipment_size,
          equipment_weight: existing.equipment_weight,
          equipment_condition: existing.equipment_condition,
          user_id: existing.user_id ?? null,
        };
      } else {
        this.$router.replace("/equipment");
      }
    } else if (this.indoorGyms.length > 0) {
      this.form.area_id = this.indoorGyms[0].area_id;
    }
  },
  methods: {
    onConditionChange() {
      if (this.form.equipment_condition === "needs_maintenance") {
        this.form.user_id = null;
      }
    },
    submitForm() {
      const isMaintenance =
        this.form.equipment_condition === "needs_maintenance";
      const hasBorrower = !isMaintenance && this.form.user_id !== null;
      const availability = !isMaintenance && !hasBorrower;

      const payload = {
        equipment_type: this.form.equipment_type,
        area_id: Number(this.form.area_id),
        equipment_size: this.form.equipment_size.trim(),
        equipment_weight: Number(this.form.equipment_weight),
        equipment_condition: this.form.equipment_condition,
        equipment_availability: availability,
        user_id: hasBorrower ? Number(this.form.user_id) : null,
      };

      let savedItem;
      if (this.isEditMode) {
        savedItem = equipmentStore.updateEquipment(this.equipmentId, payload);
      } else {
        savedItem = equipmentStore.addEquipment(payload);
      }

      this.$router.push({
        path: "/equipment",
        query: { selected: savedItem?.equipment_id },
      });
    },
    goBack() {
      this.$router.push({
        path: "/equipment",
        query: this.equipmentId ? { selected: this.equipmentId } : {},
      });
    },
  },
};
</script>

<style scoped>
.equipment-form-page {
  max-width: 820px;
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

.details-eyebrow {
  font-size: 12px;
  text-transform: uppercase;
  color: #777777;
  letter-spacing: 0.03em;
  margin-bottom: 6px;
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

.card {
  background: #ffffff;
  border: 1px solid #e2e2e2;
  border-radius: 14px;
  padding: 28px;
}

.equipment-form {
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

.btn-primary {
  background-color: #ea521f;
  color: #ffffff;
  border: none;
  border-radius: 999px;
  padding: 10px 28px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:hover {
  background-color: #d44415;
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
}

.btn-outline:hover {
  border-color: #bcbcbc;
  background-color: #fafafa;
}

@media (max-width: 680px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>