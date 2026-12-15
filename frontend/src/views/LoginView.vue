<script>
import AuthCard from '../components/AuthCard.vue';
import { authBaseUrl, currentUser, currentGuest } from '../api';

const loginUrl = new URL('login', authBaseUrl);

export default {
  name: 'LoginView',
  components: { AuthCard },

  data() {
    return {
      email: '',
      password: '',
      signingIn: false,
      error: '',
      confirmation: ''
    };
  },

  methods: {
    async logIn() {
      if (this.signingIn) return;

      this.signingIn = true;
      this.error = '';
      this.confirmation = '';

      try {
        const response = await fetch(loginUrl, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: this.email,
            password: this.password
          })
        });
        const data = await response.json();

        if (!response.ok) {
          this.error = response.status < 500 && data.error
            ? data.error
            : 'Could not log in. Please try again.';
          return;
        }

        this.password = '';
        currentUser.value = data.user;
        currentGuest.value = null; // Clears the Vue's guest state when someone signs in with a registered account
        this.confirmation = `Signed in as ${data.user.first_name}.`;
      } catch {
        this.error = 'Could not log in. Please try again.';
      } finally {
        this.signingIn = false;
      }
    },

    async continueAsGuest() {
      if (this.signingIn) return;

      this.signingIn = true;
      this.error = '';

      try {
        const response = await fetch(new URL('guest', authBaseUrl), {
        method: 'POST',
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        this.error = data.error || 'Could not start a guest session.';
        return;
      }

      currentGuest.value = data.guest;
      await this.$router.push('/');
      } catch {
          this.error = 'Could not start a guest session. Please try again.';
      } finally {
          this.signingIn = false;
      }
    }
  }
};
</script>

<template>
  <AuthCard title-id="login-title">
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

    <button type="button" class="action-button action-button-outline" :disabled="signingIn" @click="continueAsGuest">Continue as guest</button>

    <p v-if="error" class="auth-message auth-error" role="alert">{{ error }}</p>
    <p class="auth-message" role="status">{{ confirmation }}</p>
    <p class="auth-switch">New to myRock? <RouterLink :to="{ name: 'signup' }">Create an account</RouterLink></p>
  </AuthCard>
</template>
