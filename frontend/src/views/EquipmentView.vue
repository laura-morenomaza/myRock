<script setup>
/* The path is calculated relative to the folder containing the file where you are writing the import. */
import data from "../../../data/database.json";

const equipment = data.Equipment;

function areaName(areaId) {
  const area = data.ClimbingArea.find((area) => area.area_id === areaId);
  return area ? area.area_name : "Unknown area";
}
</script>

<template>
  <main class="catalogue">
    <h1>Equipment</h1>
    <p class="subtitle">Browse equipment at indoor gyms.</p>
    <p class="count">{{ equipment.length }} items</p>
    <div class="table-container" tabindex="0" aria-label="Equipment table">
      <table>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Equipment</th>
            <th scope="col">Indoor gym</th>
            <th scope="col">Size</th>
            <th scope="col">Weight</th>
            <th scope="col">Condition</th>
            <th scope="col">Availability</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in equipment" :key="item.equipment_id">
            <td>{{ item.equipment_id }}</td>
            <td>{{ item.equipment_type }}</td>
            <td>{{ areaName(item.area_id) }}</td>
            <td>{{ item.equipment_size }}</td>
            <td>{{ item.equipment_weight }} kg</td>
            <td>{{ item.equipment_condition }}</td>
            <td :class="{ available: item.equipment_availability }">
              {{ item.equipment_availability ? "Available" : "Unavailable" }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>

