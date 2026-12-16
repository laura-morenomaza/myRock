<script setup>
import { formatSize, formatText } from './equipment';

defineProps({
  item: { type: Object, required: true },
  gym: Object,
  borrower: String,
  showAddress: Boolean,
});
</script>

<template>
  <dl class="record-datasheet">
    <div><dt>Equipment ID</dt><dd>{{ item.equipment_id }}</dd></div>
    <div>
      <dt>Indoor gym</dt>
      <dd>{{ gym ? `${gym.area_name} (ID ${item.area_id})` : `Gym #${item.area_id}` }}</dd>
    </div>
    <div v-if="showAddress">
      <dt>Gym address</dt>
      <dd>{{ gym ? [gym.address, gym.city, gym.country].join(', ') : 'Unknown' }}</dd>
    </div>
    <div><dt>Size</dt><dd>{{ formatSize(item.equipment_size) }}</dd></div>
    <div><dt>Weight</dt><dd>{{ item.equipment_weight }} kg</dd></div>
    <div><dt>Condition</dt><dd>{{ formatText(item.equipment_condition) }}</dd></div>
    <div v-if="borrower"><dt>Current borrower</dt><dd>{{ borrower }}</dd></div>
  </dl>
</template>
