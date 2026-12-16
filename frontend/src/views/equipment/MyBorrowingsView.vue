<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { isAdministrator, requestApi } from '../../api';
import EquipmentSpecs from './EquipmentSpecs.vue';
import { formatText } from './equipment';

const gyms = ref([]);
const loans = ref([]);
const loading = ref(true);
const loadError = ref('');
const actionError = ref('');
const message = ref('');
const returningId = ref(null);
const controller = new AbortController();

onBeforeUnmount(() => controller.abort());

onMounted(async () => {
  const { signal } = controller;
  try {
    const [gymList, loanList] = await Promise.all([
      requestApi('/equipment/gyms', { signal }),
      requestApi('/equipment/loans/me', { signal }),
    ]);
    if (!Array.isArray(gymList) || !Array.isArray(loanList)) {
      throw new Error('Unexpected equipment response from the backend.');
    }
    gyms.value = gymList;
    loans.value = loanList;
  } catch (error) {
    if (!signal.aborted) loadError.value = 'Could not load your borrowings. ' + error.message;
  } finally {
    if (!signal.aborted) loading.value = false;
  }
});

async function returnItem(item) {
  if (returningId.value !== null) return;
  returningId.value = item.equipment_id;
  actionError.value = '';
  message.value = '';
  try {
    await requestApi(`/equipment/return/${item.equipment_id}`, { method: 'POST' });
    loans.value = loans.value.filter(loan => loan.equipment_id !== item.equipment_id);
    message.value = `Returned ${formatText(item.equipment_type).toLowerCase()} #${item.equipment_id}.`;
  } catch (error) {
    actionError.value = error.message;
  } finally {
    returningId.value = null;
  }
}
</script>

<template>
  <div>
    <RouterLink class="back-link" :to="{ name: 'equipment' }">← Back to equipment</RouterLink>
    <div class="page-heading">
      <div>
        <h1>My borrowings</h1>
        <p v-if="!loading && !loadError" class="page-subtitle">
          {{ loans.length }} active {{ loans.length === 1 ? 'loan' : 'loans' }}
        </p>
      </div>
    </div>

    <p v-if="loading" role="status">Loading your borrowings…</p>
    <p v-else-if="loadError" role="alert">{{ loadError }}</p>
    <p v-if="actionError" role="alert">{{ actionError }}</p>
    <p role="status">{{ message }}</p>

    <template v-if="!loading && !loadError">
      <div v-if="!loans.length" class="content-empty">
        <p>You have no active equipment loans.</p>
      </div>
      <div v-else class="borrowings-list">
        <article v-for="item in loans" :key="item.equipment_id" class="record-panel">
          <h2>{{ formatText(item.equipment_type) }}</h2>
          <EquipmentSpecs :item="item" :gym="gyms.find(gym => gym.area_id === item.area_id)" />
          <div class="borrowing-actions">
            <div class="row-actions">
              <RouterLink :to="{ name: 'equipment-show', params: { id: item.equipment_id } }">Show</RouterLink>
              <RouterLink v-if="isAdministrator" :to="{ name: 'equipment-edit', params: { id: item.equipment_id } }">Edit</RouterLink>
            </div>
            <button type="button" class="action-button action-button-primary" :disabled="returningId !== null" @click="returnItem(item)">
              {{ returningId === item.equipment_id ? 'Returning…' : 'Return equipment' }}
            </button>
          </div>
        </article>
      </div>
    </template>
  </div>
</template>

<style scoped>
.borrowings-list { display: grid; gap: 1rem; }

.borrowing-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--gap);
  margin-top: 1rem;
}
</style>
