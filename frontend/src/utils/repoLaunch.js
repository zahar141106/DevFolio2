export const normalizeExternalUrl = (value = '') => {
  const url = String(value || '').trim()
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  return `https://${url.replace(/^\/+/, '')}`
}

export const isGithubPagesUrl = (value = '') => /(^https?:\/\/)?[a-z0-9-]+\.github\.io(\/|$)/i.test(String(value || '').trim())

export const getRepoPagesStatus = (repo = {}) => String(repo.pages_status || repo.github_pages_status || repo.pagesStatus || '').trim().toLowerCase()

export const getRepoPagesReason = (repo = {}) => String(repo.pages_reason || repo.github_pages_reason || repo.pagesReason || '').trim()

export const isRepoPagesReady = (repo = {}) => {
  const status = getRepoPagesStatus(repo)
  const hasPagesUrl = Boolean(repo.pages_url || repo.github_pages_url || repo.githubPagesUrl)

  if (!hasPagesUrl) return false
  if (!status) return repo.launch_status === 'github-pages' || repo.pages_available === true
  return status === 'built'
}

export const getRepoPagesUrl = (repo = {}) => {
  if (!isRepoPagesReady(repo)) return ''
  return normalizeExternalUrl(repo.pages_url || repo.github_pages_url || repo.githubPagesUrl || '')
}

export const getRepoHomepageUrl = (repo = {}) => {
  const homepage = normalizeExternalUrl(repo.homepage || repo.homepage_url || repo.homepageUrl || '')
  if (!homepage) return ''

  // Если в поле Homepage стоит предполагаемый username.github.io/repo,
  // но GitHub Pages не подтверждён как built, не показываем кнопку запуска.
  // Иначе пользователь попадёт на страницу "There isn't a GitHub Pages site here".
  if (isGithubPagesUrl(homepage) && !getRepoPagesUrl(repo)) return ''

  return homepage
}

export const getRepoLaunchUrl = (repo = {}) => {
  const explicitUrl = normalizeExternalUrl(repo.launch_url || '')
  if (explicitUrl && !(isGithubPagesUrl(explicitUrl) && !getRepoPagesUrl(repo))) {
    return explicitUrl
  }

  return getRepoPagesUrl(repo) || getRepoHomepageUrl(repo)
}

export const getRepoLaunchKind = (repo = {}) => {
  if (getRepoPagesUrl(repo)) return 'github-pages'
  if (getRepoHomepageUrl(repo)) return 'homepage'
  return 'none'
}

export const getRepoLaunchLabel = (repo = {}) => {
  const kind = getRepoLaunchKind(repo)
  if (kind === 'github-pages') return 'Запустить'
  if (kind === 'homepage') return 'Демо'
  return 'Нет запуска'
}

const statusLabels = {
  built: 'GitHub Pages опубликован и готов к просмотру.',
  building: 'GitHub Pages сейчас собирается. Обычно нужно подождать и синхронизировать данные позже.',
  queued: 'GitHub Pages стоит в очереди на сборку. Запуск появится после успешной публикации.',
  errored: 'GitHub Pages настроен, но последняя сборка завершилась ошибкой. Проверьте вкладку Actions или настройки Pages в репозитории.',
  not_found: 'GitHub Pages для этого репозитория не включён: в Settings → Pages не выбран источник публикации.',
  forbidden: 'GitHub API не дал проверить Pages. Обычно нужен token scope repo или доступ к приватному репозиторию.',
  disabled: 'GitHub Pages отключён для этого репозитория.',
  unknown: 'GitHub API не вернул рабочий адрес Pages.'
}

export const getRepoLaunchTitle = (repo = {}) => {
  const status = getRepoPagesStatus(repo)
  const reason = getRepoPagesReason(repo)
  const kind = getRepoLaunchKind(repo)

  if (kind === 'github-pages') {
    return 'Проект опубликован через GitHub Pages. Нажмите, чтобы открыть рабочую версию проекта.'
  }

  if (kind === 'homepage') {
    return 'У репозитория указана отдельная ссылка Homepage. Нажмите, чтобы открыть демо проекта.'
  }

  if (reason) return reason

  if (status && statusLabels[status]) return statusLabels[status]
  if (status && status !== 'built') return `GitHub Pages пока недоступен. Текущий статус: ${status}. Проверьте Settings → Pages или GitHub Actions.`

  if (repo.homepage && isGithubPagesUrl(repo.homepage)) {
    return 'В Homepage указана ссылка github.io, но GitHub API не подтвердил опубликованный Pages-сайт. Возможно, Pages не включён или сборка не завершена.'
  }

  return 'Для запуска нужен опубликованный GitHub Pages или рабочая ссылка в поле Homepage репозитория. Сейчас ни один вариант не найден.'
}

export const getRepoLaunchUnavailableText = (repo = {}) => {
  const status = getRepoPagesStatus(repo)

  if (status === 'building' || status === 'queued') return 'Pages собирается'
  if (status === 'errored') return 'Ошибка Pages'
  if (status === 'forbidden') return 'Нет доступа'
  if (status === 'not_found' || status === 'disabled') return 'Pages не настроен'
  if (status && status !== 'built') return 'Pages недоступен'

  return 'Нет запуска'
}
