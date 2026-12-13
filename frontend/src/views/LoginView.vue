<script setup>
import { ref } from 'vue';
import { authBaseUrl } from '../api';

const email = ref('');
const password = ref('');
const signingIn = ref(false);
const error = ref('');
const confirmation = ref('');

const loginUrl = new URL('login', authBaseUrl);

async function logIn() {
  if (signingIn.value) return;

  signingIn.value = true;
  error.value = '';
  confirmation.value = '';

  try {
    const response = await fetch(loginUrl, {
      method: 'POST',
      credentials: 'include', // Lets the browser keep the session cookie
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value })
    });
    const data = await response.json();

    if (!response.ok) {
      error.value = response.status < 500 && data.error
        ? data.error
        : 'Could not log in. Please try again.';
      return;
    }

    password.value = '';
    confirmation.value = `Signed in as ${data.user.first_name}.`;
  } catch {
    error.value = 'Could not log in. Please try again.';
  } finally {
    signingIn.value = false;
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card" aria-labelledby="login-title">
      <h1 id="login-title">Continue your ascent.</h1>
      <p class="auth-description">Access your routes and climbing attempts.</p>

      <form class="auth-form" @submit.prevent="logIn">
        <label>
          <span class="sr-only">Email address</span>
          <input v-model="email" name="email" type="email" placeholder="Email address" autocomplete="username" required>
        </label>
        <label>
          <span class="sr-only">Password</span>
          <input v-model="password" name="password" type="password" placeholder="Password" autocomplete="current-password" required>
        </label>
        <button class="action-button action-button-primary" type="submit" :disabled="signingIn">
          {{ signingIn ? 'Logging in…' : 'Login' }}
        </button>
      </form>

      <p v-if="error" class="auth-message auth-error" role="alert">{{ error }}</p>
      <p class="auth-message" role="status">{{ confirmation }}</p>
      <p class="auth-switch">New to myRock? <RouterLink :to="{ name: 'signup' }">Create an account</RouterLink></p>
    </section>
  </main>
</template>
