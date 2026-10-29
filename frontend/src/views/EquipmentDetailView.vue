<template>
  <div class="equipment-detail-page" v-if="item">
    <div class="page-header">
      <div class="header-text">
        <div class="details-eyebrow">
          EQUIPMENT RECORD · #{{ item.equipment_id }}
        </div>
        <h1>{{ formatEquipmentType(item.equipment_type) }}</h1>
        <p class="subtitle">{{ getGymName(item.area_id) }}</p>
      </div>
      <div class="header-actions">
        <button class="btn-outline" @click="goBack">← Back to equipment</button>
        <button class="btn-primary" @click="goToEdit">Edit equipment</button>
      </div>
    </div>

    <div class="card details-card">
      <div class="status-banner" :class="getStatusBannerClass(getStatus(item))">
        {{ getStatus(item) }} ·
        {{ formatCondition(item.equipment_condition) }} condition
      </div>

      <div class="specs-grid">
        <div class="spec-label">Equipment ID</div>
        <div class="spec-value">{{ item.equipment_id }}</div>

        <div class="spec-label">Indoor gym</div>
        <div class="spec-value">
          {{ getGymName(item.area_id) }} (ID {{ item.area_id }})
        </div>

        <div class="spec-label">Gym location</div>
        <div class="spec-value">{{ getGymAddress(item.area_id) }}</div>

        <div class="spec-label">Size</div>
        <div class="spec-value">{{ formatSize(item.equipment_size) }}</div>

        <div class="spec-label">Weight</div>
        <div class="spec-value">{{ item.equipment_weight }} kg</div>

        <div class="spec-label">Condition</div>
        <div class="spec-value">
          {{ formatCondition(item.equipment_condition) }}
        </div>

        <div class="spec-label">Current borrower</div>
        <div class="spec-value">{{ getBorrowerName(item.user_id) }}</div>
      </div>

      <div class="crud-links">
        <button class="crud-link" @click="goToEdit">Edit</button>
        <button class="crud-link crud-delete" @click="deleteItem">
          Delete
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { equipmentStore } from "../../../web/src/store/equipmentStore";

export default {
  name: "EquipmentDetailView",
  data() {
    return {
      item: null,
      areas: [],
      users: [],
    };
  },
  created() {
    this.areas = equipmentStore.getAreas();
    this.users = equipmentStore.getUsers();
    const id = Number(this.$route.params.id);
    this.item = equipmentStore.getEquipmentById(id);
    if (!this.item) {
      this.$router.replace("/equipment");
    }
  },
  methods: {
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
      return map[type] || type;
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
      if (item.equipment_condition === "needs_maintenance")
        return "Maintenance";
      if (!item.equipment_availability || item.user_id !== null)
        return "Borrowed";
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
    goBack() {
      this.$router.push({
        path: "/equipment",
        query: { selected: this.item.equipment_id },
      });
    },
    goToEdit() {
      this.$router.push(`/equipment/${this.item.equipment_id}/edit`);
    },
    deleteItem() {
      equipmentStore.deleteEquipment(this.item.equipment_id);
      this.$router.push("/equipment");
    },
  },
};
</script>

<style scoped>
.equipment-detail-page {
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

.header-actions {
  display: flex;
  gap: 12px;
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
  margin: 0 0 6px 0;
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
  font-size: 14px;
}

.spec-label {
  color: #6b6b6b;
}

.spec-value {
  font-weight: 600;
  color: #1f1f1f;
}

.crud-links {
  display: flex;
  gap: 28px;
}

.crud-link {
  background: none;
  border: none;
  padding: 0;
  font-size: 13px;
  font-weight: 600;
  color: #1f1f1f;
  text-decoration: underline;
  cursor: pointer;
}

.crud-delete {
  color: #b5543c;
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
</style>