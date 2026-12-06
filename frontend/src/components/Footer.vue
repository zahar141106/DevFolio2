<template>
  <footer class="footer">
    <div class="footer-container">
      <router-link to="/" class="footer-logo">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.26.82-.58 0-.287-.01-1.05-.015-2.06-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.082-.73.082-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.235-3.22-.123-.3-.535-1.52.117-3.16 0 0 1.008-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.29-1.552 3.297-1.23 3.297-1.23.653 1.64.24 2.86.118 3.16.768.84 1.233 1.91 1.233 3.22 0 4.61-2.804 5.62-5.476 5.92.43.37.824 1.102.824 2.22 0 1.602-.015 2.894-.015 3.287 0 .322.216.698.83.578C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" />
        </svg>
        GitHub Portfolio
      </router-link>

      <nav class="footer-links" aria-label="Footer">
        <router-link to="/">Главная</router-link>
        <router-link to="/dashboard">Портфолио</router-link>
        <router-link to="/profile">Профиль</router-link>
        <router-link to="/token-guide">Token guide</router-link>
      </nav>

      <p class="copyright">2026 DevFolio</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(5, 10, 22, 0.72);
  color: #94a3b8;
}

.footer-container {
  width: min(100%, 1180px);
  margin: 0 auto;
  padding: 22px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.footer-logo,
.footer-links a {
  color: #cbd5e1;
  text-decoration: none;
}

.footer-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
}

.footer-logo svg {
  width: 22px;
  height: 22px;
  fill: #67e8f9;
}

.footer-links {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

.footer-links a:hover {
  color: #67e8f9;
}

.copyright {
  margin: 0;
  font-size: 0.9rem;
}

@media (max-width: 720px) {
  .footer-container {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
