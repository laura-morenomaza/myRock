<script setup>
import { reactive, ref } from 'vue';
import { authBaseUrl } from '../api';

const profile = reactive({ firstName: '', lastName: '', email: '', password: '', climbingLevel: '' });
const creatingAccount = ref(false);
const accountCreated = ref(false);
const error = ref('');

async function signUp() {
  if (creatingAccount.value) return;

  creatingAccount.value = true;
  error.value = '';

  try {
    const response = await fetch(new URL('signup', authBaseUrl), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });

    if (!response.ok) {
      const data = await response.json();
      error.value = data.error;
      return;
    }

    profile.password = '';
    accountCreated.value = true;
  } catch {
    error.value = 'Could not create your account. Please try again.';
  } finally {
    creatingAccount.value = false;
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card" aria-labelledby="signup-title">
      <h1 id="signup-title" aria-live="polite">{{ accountCreated ? 'Account created' : 'Create an account' }}</h1>

      <form v-if="!accountCreated" class="auth-form signup-form" @submit.prevent="signUp">
        <label>
          First name
          <input v-model.trim="profile.firstName" type="text" autocomplete="given-name" maxlength="50" required>
        </label>
        <label>
          Last name
          <input v-model.trim="profile.lastName" type="text" autocomplete="family-name" maxlength="50" required>
        </label>
        <label>
          Email address
          <input v-model.trim="profile.email" type="email" autocomplete="email" maxlength="120" required>
        </label>
        <label>
          Climbing level
          <input v-model.trim="profile.climbingLevel" type="text" placeholder="e.g. Beginner or 6a (maximum level reached)" maxlength="20" required>
        </label>
        <label>
          Password (at least 8 characters)
          <input v-model="profile.password" type="password" autocomplete="new-password" minlength="8" required>
        </label>
        <button class="action-button action-button-primary" type="submit" :disabled="creatingAccount">
          {{ creatingAccount ? 'Creating account…' : 'Create account' }}
        </button>
      </form>

      <p v-if="error" class="auth-message auth-error" role="alert">{{ error }}</p>
      <p class="auth-switch"><RouterLink :to="{ name: 'login' }">Back to login</RouterLink></p>
    </section>
  </main>
</template>
