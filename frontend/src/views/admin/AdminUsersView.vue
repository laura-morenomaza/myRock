<script>
import { requestApi } from '../../api';

export default {
  name: 'AdminUsersView',

  data() {
    return {
      users: [],
      editingId: null,
      form: null,
      loading: true,
      busy: false,
      error: '',
      message: '',
    };
  },

  methods: {
    editUser(user) {
      this.error = '';
      this.message = '';
      this.editingId = user.user_id;
      this.form = {
        firstName: user.first_name,
        lastName: user.last_name,
        climbingLevel: user.climbing_level,
      };
    },

    closeEditor() {
      this.editingId = null;
      this.form = null;
    },

    async saveUser() {
      if (this.busy) return;
      this.busy = true;
      this.error = '';
      this.message = '';
      try {
        await requestApi(`/users/update/${this.editingId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.form),
        });
        const user = this.users.find(account => account.user_id === this.editingId);
        user.first_name = this.form.firstName.trim();
        user.last_name = this.form.lastName.trim();
        user.climbing_level = this.form.climbingLevel.trim();
        this.closeEditor();
        this.message = 'Climber profile saved.';
      } catch (error) {
        this.error = error.message;
      } finally {
        this.busy = false;
      }
    },

    async deleteUser(user) {
      if (this.busy || !window.confirm(`Delete the account for ${user.email}?`)) return;
      this.busy = true;
      this.error = '';
      this.message = '';
      try {
        await requestApi(`/users/delete/${user.user_id}`, { method: 'DELETE' });
        this.users = this.users.filter(account => account.user_id !== user.user_id);
        if (this.editingId === user.user_id) this.closeEditor();
        this.message = 'Climber account deleted.';
      } catch (error) {
        this.error = error.message;
      } finally {
        this.busy = false;
      }
    },
  },

  async mounted() {
    try {
      this.users = await requestApi('/users/list');
    } catch (error) {
      this.error = error.message;
    } finally {
      this.loading = false;
    }
  },
};
</script>

<template>
  <div>
    <RouterLink class="back-link" :to="{ name: 'admin' }">&larr; Back to administration</RouterLink>
    <div class="page-heading"><h1>Manage users</h1></div>
    <p v-if="loading" role="status">Loading accounts…</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="message" role="status">{{ message }}</p>

    <form v-if="form" class="record-panel" @submit.prevent="saveUser">
      <h2>Edit climber profile</h2>
      <div class="form-grid">
        <label><span>First name</span><input v-model="form.firstName" maxlength="50" required :disabled="busy"></label>
        <label><span>Last name</span><input v-model="form.lastName" maxlength="50" required :disabled="busy"></label>
        <label><span>Climbing level</span><input v-model="form.climbingLevel" maxlength="20" required :disabled="busy"></label>
      </div>
      <div class="record-actions button-group">
        <button type="button" class="action-button action-button-outline" :disabled="busy" @click="closeEditor">Cancel</button>
        <button type="submit" class="action-button action-button-primary" :disabled="busy">Save profile</button>
      </div>
    </form>

    <div v-if="users.length" class="data-table-container accounts-table">
      <table class="data-table" role="table">
        <caption class="sr-only">Registered accounts</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Name</th>
            <th scope="col" role="columnheader">Email</th>
            <th scope="col" role="columnheader">Level</th>
            <th scope="col" role="columnheader">Role</th>
            <th scope="col" role="columnheader">Actions</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr v-for="user in users" :key="user.user_id" role="row">
            <th scope="row" role="rowheader">{{ user.first_name }} {{ user.last_name }}</th>
            <td role="cell"><span class="mobile-label" aria-hidden="true">Email</span><span>{{ user.email }}</span></td>
            <td role="cell"><span class="mobile-label" aria-hidden="true">Level</span><span>{{ user.climbing_level }}</span></td>
            <td role="cell"><span class="mobile-label" aria-hidden="true">Role</span><span>{{ user.user_role }}</span></td>
            <td v-if="user.user_role === 'climber'" role="cell">
              <span class="mobile-label" aria-hidden="true">Actions</span>
              <div class="row-actions">
                <button type="button" :disabled="busy" :aria-label="`Edit ${user.email}`" @click="editUser(user)">Edit</button>
                <button type="button" class="danger-action" :disabled="busy" :aria-label="`Delete ${user.email}`" @click="deleteUser(user)">Delete</button>
              </div>
            </td>
            <td v-else role="cell" class="no-actions"></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else-if="!loading && !error">No accounts found.</p>
  </div>
</template>

<style scoped>
.record-panel + .accounts-table { margin-top: var(--section-gap); }
</style>
