<template>
  <main class="launch-guide-page">
    <section class="launch-hero">
      <div class="launch-grid-bg"></div>
      <div class="launch-hero-icon"><AppIcon name="play" :size="34" /></div>
      <span class="launch-eyebrow">GitHub Pages / Demo links</span>
      <h1>Когда в портфолио появляется кнопка «Запустить»</h1>
      <p>
        DevFolio проверяет каждый репозиторий через GitHub API. Если проект опубликован
        через GitHub Pages или у репозитория есть рабочая Homepage-ссылка, работодатель увидит кнопку запуска.
        Если запуска нет, карточка показывает понятную причину.
      </p>
      <div class="launch-actions">
        <a href="https://docs.github.com/pages" target="_blank" rel="noopener" class="primary-action">
          Документация GitHub Pages
          <AppIcon name="external" :size="17" />
        </a>
        <router-link to="/profile" class="secondary-action">Вернуться в профиль</router-link>
      </div>
    </section>

    <section class="launch-status-board">
      <article class="status-card success">
        <span><AppIcon name="check" :size="23" /></span>
        <h2>Запуск будет</h2>
        <p>Кнопка появится, если API подтвердил опубликованный Pages-сайт или найдено отдельное демо.</p>
        <ul>
          <li>GitHub Pages включён и статус сборки — <code>built</code>.</li>
          <li>В репозитории заполнено поле <code>Homepage</code> с рабочей ссылкой.</li>
          <li>Проект — статический сайт: HTML/CSS/JS, Vue/Vite build, React build, документация, landing page.</li>
        </ul>
      </article>

      <article class="status-card warning">
        <span><AppIcon name="warning" :size="23" /></span>
        <h2>Запуска не будет</h2>
        <p>Вместо кнопки будет статус с подсказкой, почему проект нельзя открыть онлайн.</p>
        <ul>
          <li>GitHub Pages не включён в <code>Settings → Pages</code>.</li>
          <li>Pages включён, но сборка ещё идёт или стоит в очереди.</li>
          <li>Сборка GitHub Actions завершилась ошибкой.</li>
          <li>Проект требует backend, базу данных, .env или сервер Node.js.</li>
          <li>Токен не имеет доступа к приватному репозиторию или scope <code>repo</code>.</li>
        </ul>
      </article>
    </section>

    <section class="how-to-section">
      <div class="section-title">
        <span>Настройка</span>
        <h2>Как сделать, чтобы кнопка «Запустить» появилась</h2>
      </div>

      <div class="steps-grid">
        <article v-for="step in steps" :key="step.title" class="step-card">
          <b>{{ step.number }}</b>
          <div>
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="examples-section">
      <div class="section-title">
        <span>Примеры</span>
        <h2>Что подходит для GitHub Pages</h2>
      </div>

      <div class="examples-grid">
        <article class="example-card good">
          <strong>Подходит</strong>
          <p>Frontend-приложение, которое после <code>npm run build</code> создаёт статическую папку <code>dist</code>.</p>
        </article>
        <article class="example-card good">
          <strong>Подходит</strong>
          <p>Обычный сайт на HTML, CSS и JavaScript без серверной части.</p>
        </article>
        <article class="example-card bad">
          <strong>Не подходит напрямую</strong>
          <p>Express/Laravel/Django backend, база данных, авторизация на сервере, API и приватные ключи.</p>
        </article>
        <article class="example-card bad">
          <strong>Нужен другой хостинг</strong>
          <p>Fullstack-проект лучше публиковать на Render/Railway/Vercel + Supabase, а в Homepage указать демо-ссылку.</p>
        </article>
      </div>
    </section>
  </main>
</template>

<script setup>
import AppIcon from '@/components/ui/AppIcon.vue'

const steps = [
  {
    number: '01',
    title: 'Соберите проект',
    text: 'Для Vue/Vite проверьте, что команда npm run build создаёт папку dist без ошибок.'
  },
  {
    number: '02',
    title: 'Включите GitHub Pages',
    text: 'Откройте Settings → Pages и выберите источник публикации: branch или GitHub Actions workflow.'
  },
  {
    number: '03',
    title: 'Дождитесь статуса built',
    text: 'Если Pages собирается или упал, DevFolio покажет причину вместо кнопки запуска.'
  },
  {
    number: '04',
    title: 'Синхронизируйте DevFolio',
    text: 'После публикации нажмите синхронизацию GitHub-данных, чтобы обновить статусы репозиториев.'
  }
]
</script>

<style scoped>
.launch-guide-page {
  min-height: 100vh;
  padding: clamp(22px, 5vw, 58px);
  color: #edf3ff;
  background:
    radial-gradient(circle at 10% 0%, rgba(77,252,29,.12), transparent 30%),
    radial-gradient(circle at 92% 6%, rgba(124,92,255,.18), transparent 32%),
    linear-gradient(135deg, #050816, #0a0f1f 55%, #070914);
  font-family: var(--font-ui);
}

.launch-hero,
.status-card,
.how-to-section,
.examples-section {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(148,163,184,.16);
  border-radius: 34px;
  background: linear-gradient(180deg, rgba(15,23,42,.86), rgba(9,13,27,.94));
  box-shadow: 0 24px 80px rgba(0,0,0,.34);
}

.launch-hero {
  max-width: 1180px;
  margin: 0 auto 22px;
  padding: clamp(30px, 6vw, 66px);
}

.launch-grid-bg {
  position: absolute;
  inset: 0;
  opacity: .28;
  background-image:
    linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
  background-size: 42px 42px;
  mask-image: radial-gradient(circle at 38% 20%, #000, transparent 72%);
}

.launch-hero-icon,
.launch-eyebrow,
.launch-hero h1,
.launch-hero p,
.launch-actions {
  position: relative;
  z-index: 1;
}

.launch-hero-icon {
  width: 70px;
  height: 70px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(77,252,29,.28);
  border-radius: 23px;
  color: #4dfc1d;
  background: rgba(77,252,29,.1);
  box-shadow: 0 16px 40px rgba(77,252,29,.1);
}

.launch-eyebrow,
.section-title span {
  display: inline-flex;
  margin-top: 22px;
  border-radius: 999px;
  padding: 8px 12px;
  color: #a8ff9d;
  background: rgba(77,252,29,.1);
  font-size: .74rem;
  font-weight: 900;
  letter-spacing: .13em;
  text-transform: uppercase;
}

.launch-hero h1 {
  max-width: 940px;
  margin: 18px 0 14px;
  color: #fff;
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 6vw, 5.5rem);
  line-height: .92;
  letter-spacing: -.075em;
}

.launch-hero p {
  max-width: 850px;
  margin: 0;
  color: #b8c3e6;
  font-size: 1.04rem;
  line-height: 1.75;
}

.launch-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}

.primary-action,
.secondary-action {
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border-radius: 999px;
  padding: 0 18px;
  font-weight: 850;
  text-decoration: none;
}

.primary-action {
  color: #04111f;
  background: linear-gradient(135deg, #4dfc1d, #67e8f9);
}

.secondary-action {
  border: 1px solid rgba(255,255,255,.12);
  color: #e5e7eb;
  background: rgba(255,255,255,.055);
}

.launch-status-board,
.steps-grid,
.examples-grid {
  max-width: 1180px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap: 18px;
}

.status-card {
  padding: 24px;
}

.status-card > span {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  margin-bottom: 18px;
}

.status-card.success > span { color: #4dfc1d; background: rgba(77,252,29,.1); }
.status-card.warning > span { color: #fbbf24; background: rgba(251,191,36,.1); }

.status-card h2,
.section-title h2,
.step-card h3 {
  margin: 0;
  color: #fff;
  font-family: var(--font-display);
  letter-spacing: -.035em;
}

.status-card p {
  color: #aeb8d5;
  line-height: 1.65;
}

.status-card ul {
  display: grid;
  gap: 9px;
  margin: 16px 0 0;
  padding-left: 18px;
  color: #d7def4;
  line-height: 1.55;
}

code {
  border-radius: 6px;
  padding: 2px 6px;
  color: #a8ff9d;
  background: rgba(255,255,255,.07);
}

.how-to-section,
.examples-section {
  max-width: 1180px;
  margin: 22px auto 0;
  padding: 26px;
}

.section-title {
  margin-bottom: 18px;
}

.section-title span {
  margin-top: 0;
}

.section-title h2 {
  margin-top: 12px;
  font-size: clamp(1.8rem, 3vw, 3rem);
}

.step-card,
.example-card {
  border: 1px solid rgba(255,255,255,.09);
  border-radius: 22px;
  padding: 18px;
  background: rgba(255,255,255,.045);
}

.step-card {
  display: grid;
  grid-template-columns: auto minmax(0,1fr);
  gap: 14px;
}

.step-card b {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  color: #04111f;
  background: #4dfc1d;
}

.step-card p,
.example-card p {
  margin: 8px 0 0;
  color: #aeb8d5;
  line-height: 1.6;
}

.example-card strong {
  display: block;
  color: #fff;
  font-size: 1.02rem;
}

.example-card.good { border-color: rgba(77,252,29,.24); }
.example-card.bad { border-color: rgba(251,191,36,.24); }

@media (max-width: 820px) {
  .launch-status-board,
  .steps-grid,
  .examples-grid {
    grid-template-columns: 1fr;
  }

  .launch-guide-page {
    padding: 16px;
  }
}
</style>
