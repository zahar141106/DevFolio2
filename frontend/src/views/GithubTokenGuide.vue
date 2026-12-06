<template>
  <main class="token-guide-page">
    <section class="guide-hero">
      <div class="hero-noise"></div>
      <div class="hero-icon">
        <AppIcon name="github" :size="34" />
      </div>
      <span class="eyebrow">GitHub API access</span>
      <h1>Как получить GitHub Personal Access Token</h1>
      <p>
        Токен нужен, чтобы приложение могло прочитать профиль, репозитории,
        языки, README и проверить наличие GitHub Pages для кнопки запуска проекта.
      </p>
      <div class="hero-actions">
        <a href="https://github.com/settings/tokens" target="_blank" rel="noopener" class="primary-link">
          Открыть GitHub Tokens
          <AppIcon name="external" :size="17" />
        </a>
        <router-link to="/profile" class="secondary-link">Вернуться в профиль</router-link>
        <router-link to="/launch-guide" class="secondary-link">Когда работает запуск проекта</router-link>
      </div>
    </section>

    <section class="guide-layout">
      <aside class="guide-summary">
        <h2>Что выбрать</h2>
        <div class="summary-card success">
          <strong>Тип токена</strong>
          <span>Classic token</span>
        </div>
        <div class="summary-card">
          <strong>Права</strong>
          <span><code>repo</code> + <code>read:user</code></span>
        </div>
        <div class="summary-card">
          <strong>Срок</strong>
          <span>Лучше 90 дней или до защиты диплома</span>
        </div>
        <div class="warning-mini">
          <AppIcon name="warning" :size="18" />
          <span>Токен показывается только один раз. Сразу скопируйте его.</span>
        </div>
      </aside>

      <section class="steps-card">
        <header class="steps-header">
          <span>7 шагов</span>
          <h2>Пошаговая инструкция</h2>
        </header>

        <div class="steps-timeline">
          <article v-for="step in steps" :key="step.number" class="step-item">
            <div class="step-number">{{ step.number }}</div>
            <div class="step-content">
              <span>{{ step.kicker }}</span>
              <h3>{{ step.title }}</h3>
              <p v-html="step.text"></p>
              <div v-if="step.mock" class="mock-panel">{{ step.mock }}</div>
              <ul v-if="step.items?.length">
                <li v-for="item in step.items" :key="item" v-html="item"></li>
              </ul>
            </div>
          </article>
        </div>
      </section>
    </section>

    <section class="permission-section">
      <div class="permission-card good">
        <AppIcon name="check" :size="22" />
        <div>
          <h3>Минимальные права</h3>
          <p><code>repo</code> позволяет читать репозитории и проверять GitHub Pages, а <code>read:user</code> — получить данные профиля.</p>
        </div>
      </div>
      <div class="permission-card danger">
        <AppIcon name="warning" :size="22" />
        <div>
          <h3>Безопасность</h3>
          <p>Не отправляйте токен другим людям, не публикуйте его в GitHub и удалите старый токен после защиты проекта.</p>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import AppIcon from '@/components/ui/AppIcon.vue'

const steps = [
  {
    number: 1,
    kicker: 'Account settings',
    title: 'Откройте настройки GitHub',
    text: 'Нажмите на аватар в правом верхнем углу и выберите <strong>Settings</strong>.',
    mock: 'Avatar → Settings'
  },
  {
    number: 2,
    kicker: 'Developer settings',
    title: 'Перейдите в настройки разработчика',
    text: 'В левом меню внизу откройте раздел <strong>Developer settings</strong>.',
    mock: 'Settings → Developer settings'
  },
  {
    number: 3,
    kicker: 'Tokens classic',
    title: 'Выберите Personal access tokens',
    text: 'Откройте <strong>Personal access tokens</strong> → <strong>Tokens (classic)</strong>.',
    mock: 'Personal access tokens → Tokens (classic)'
  },
  {
    number: 4,
    kicker: 'New token',
    title: 'Создайте новый токен',
    text: 'Нажмите <strong>Generate new token</strong> → <strong>Generate new token (classic)</strong>.',
    mock: 'Generate new token (classic)'
  },
  {
    number: 5,
    kicker: 'Form',
    title: 'Заполните форму токена',
    text: 'Укажите понятное название и срок действия. Для диплома лучше выбрать ограниченный срок.',
    items: [
      '<strong>Note:</strong> <code>DevFolio Portfolio App</code>',
      '<strong>Expiration:</strong> <code>90 days</code> или дата защиты',
      '<strong>Scopes:</strong> отметьте <code>repo</code> и <code>read:user</code>'
    ]
  },
  {
    number: 6,
    kicker: 'Copy token',
    title: 'Сгенерируйте и скопируйте токен',
    text: 'Нажмите <strong>Generate token</strong>. Скопируйте значение сразу — GitHub больше не покажет его повторно.',
    mock: 'ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  },
  {
    number: 7,
    kicker: 'Connect app',
    title: 'Вставьте токен в приложение',
    text: 'Вернитесь в личный кабинет, вставьте токен в поле <strong>GitHub Token</strong> и нажмите <strong>Привязать GitHub</strong>.'
  }
]
</script>

<style scoped>
.token-guide-page {
  min-height: 100vh;
  padding: clamp(22px, 5vw, 58px);
  color: #e5e7eb;
  background:
    radial-gradient(circle at 8% 0%, rgba(34,211,238,.16), transparent 28%),
    radial-gradient(circle at 92% 0%, rgba(124,92,255,.18), transparent 30%),
    linear-gradient(135deg, #050816, #0b1020 52%, #090816);
  font-family: var(--font-ui);
}

.guide-hero,
.steps-card,
.guide-summary,
.permission-card {
  border: 1px solid rgba(148,163,184,.16);
  border-radius: 32px;
  background: linear-gradient(180deg, rgba(15,23,42,.84), rgba(9,13,27,.92));
  box-shadow: 0 24px 80px rgba(0,0,0,.34);
}

.guide-hero {
  position: relative;
  overflow: hidden;
  max-width: 1160px;
  margin: 0 auto 22px;
  padding: clamp(30px, 6vw, 64px);
}

.hero-noise {
  position: absolute;
  inset: 0;
  opacity: .32;
  background-image:
    linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at 38% 20%, #000, transparent 72%);
}

.hero-icon,
.eyebrow,
.guide-hero h1,
.guide-hero p,
.hero-actions {
  position: relative;
  z-index: 1;
}

.hero-icon {
  width: 68px;
  height: 68px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(103,232,249,.24);
  border-radius: 22px;
  color: #67e8f9;
  background: rgba(34,211,238,.1);
}

.eyebrow,
.steps-header span {
  display: inline-flex;
  margin-top: 22px;
  border-radius: 999px;
  padding: 8px 12px;
  color: #67e8f9;
  background: rgba(34,211,238,.1);
  font-size: .75rem;
  font-weight: 900;
  letter-spacing: .13em;
  text-transform: uppercase;
}

.guide-hero h1 {
  max-width: 880px;
  margin: 18px 0 14px;
  color: #fff;
  font-family: 'Space Grotesk', var(--font-ui);
  font-size: clamp(2.4rem, 6vw, 5.6rem);
  line-height: .9;
  letter-spacing: -.075em;
}

.guide-hero p {
  max-width: 820px;
  margin: 0;
  color: #aeb8e8;
  font-size: 1.05rem;
  line-height: 1.75;
}

.hero-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 28px;
}

.primary-link,
.secondary-link {
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border-radius: 999px;
  padding: 0 18px;
  font-weight: 800;
  text-decoration: none;
}

.primary-link {
  color: #04111f;
  background: linear-gradient(135deg, #67e8f9, #a78bfa);
}

.secondary-link {
  border: 1px solid rgba(148,163,184,.18);
  color: #e5e7eb;
  background: rgba(255,255,255,.05);
}

.guide-layout {
  display: grid;
  grid-template-columns: 320px minmax(0,1fr);
  gap: 22px;
  max-width: 1160px;
  margin: 0 auto;
}

.guide-summary,
.steps-card {
  padding: 24px;
}

.guide-summary {
  position: sticky;
  top: 22px;
  align-self: start;
}

.guide-summary h2,
.steps-header h2,
.permission-card h3 {
  margin: 0;
  color: #fff;
  font-family: 'Space Grotesk', var(--font-ui);
  letter-spacing: -.035em;
}

.summary-card {
  display: grid;
  gap: 7px;
  margin-top: 12px;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 18px;
  padding: 16px;
  background: rgba(255,255,255,.045);
}

.summary-card.success {
  border-color: rgba(103,232,249,.22);
  background: rgba(34,211,238,.08);
}

.summary-card strong {
  color: #cbd5e1;
  font-size: .82rem;
}

.summary-card span,
.warning-mini span {
  color: #94a3b8;
  line-height: 1.5;
}

code {
  border-radius: 8px;
  padding: .18rem .4rem;
  color: #cffafe;
  background: rgba(34,211,238,.11);
  font-family: 'JetBrains Mono', Consolas, monospace;
}

.warning-mini {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  margin-top: 16px;
  border: 1px solid rgba(251,191,36,.18);
  border-radius: 18px;
  padding: 14px;
  color: #fbbf24;
  background: rgba(251,191,36,.08);
}

.steps-header {
  margin-bottom: 18px;
}

.steps-header span {
  margin: 0 0 12px;
}

.steps-timeline {
  position: relative;
  display: grid;
  gap: 14px;
}

.step-item {
  display: grid;
  grid-template-columns: 46px minmax(0,1fr);
  gap: 14px;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 22px;
  padding: 16px;
  background: rgba(255,255,255,.045);
}

.step-number {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 15px;
  color: #04111f;
  background: linear-gradient(135deg, #67e8f9, #a78bfa);
  font-weight: 950;
}

.step-content > span {
  color: #67e8f9;
  font-size: .72rem;
  font-weight: 900;
  letter-spacing: .11em;
  text-transform: uppercase;
}

.step-content h3 {
  margin: 6px 0 8px;
  color: #fff;
  font-size: 1.08rem;
}

.step-content p,
.step-content li,
.permission-card p {
  color: #b7c0d5;
  line-height: 1.65;
}

.step-content p,
.permission-card p {
  margin: 0;
}

.step-content ul {
  display: grid;
  gap: 8px;
  margin: 12px 0 0;
  padding-left: 1.15rem;
}

.mock-panel {
  display: inline-flex;
  margin-top: 12px;
  border: 1px solid rgba(103,232,249,.14);
  border-radius: 14px;
  padding: 9px 12px;
  color: #cffafe;
  background: rgba(34,211,238,.075);
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: .84rem;
}

.permission-section {
  display: grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap: 18px;
  max-width: 1160px;
  margin: 22px auto 0;
}

.permission-card {
  display: grid;
  grid-template-columns: auto minmax(0,1fr);
  gap: 14px;
  padding: 20px;
}

.permission-card.good {
  color: #86efac;
}

.permission-card.danger {
  color: #fbbf24;
}

.permission-card h3 {
  margin-bottom: 7px;
}

@media (max-width: 920px) {
  .guide-layout,
  .permission-section {
    grid-template-columns: 1fr;
  }

  .guide-summary {
    position: static;
  }
}

@media (max-width: 560px) {
  .token-guide-page {
    padding: 14px;
  }

  .guide-hero,
  .steps-card,
  .guide-summary {
    border-radius: 24px;
  }

  .step-item {
    grid-template-columns: 1fr;
  }
}
</style>
