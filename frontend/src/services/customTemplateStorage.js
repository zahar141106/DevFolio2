export const CUSTOM_TEMPLATE_KEY = 'devfolio-custom-template-v3'
export const LEGACY_CUSTOM_TEMPLATE_KEY = 'github-portfolio-custom-template-v2'
export const OLDER_CUSTOM_TEMPLATE_KEY = 'github-portfolio-custom-template-v1'
export const CUSTOM_TEMPLATE_VERSIONS_KEY = 'devfolio-custom-template-versions-v1'
export const SELECTED_TEMPLATE_KEY = 'github-portfolio-selected-template-v1'

export const DEVICE_MODES = [
  { value: 'desktop', label: 'Desktop', width: 1180 },
  { value: 'tablet', label: 'Tablet', width: 820 },
  { value: 'mobile', label: 'Mobile', width: 390 }
]

export const CUSTOM_TEMPLATE_BLOCKS = [
  { type: 'hero', category: 'profile', icon: 'user', label: 'Обложка профиля', description: 'Аватар, имя, позиционирование и главная кнопка' },
  { type: 'about', category: 'profile', icon: 'text', label: 'Обо мне', description: 'Биография, специализация и короткое описание' },
  { type: 'summary', category: 'github', icon: 'chart', label: 'Статистика GitHub', description: 'Репозитории, звёзды, форки и основной язык' },
  { type: 'languages', category: 'github', icon: 'code', label: 'Языки программирования', description: 'Распределение языков по выбранным проектам' },
  { type: 'projects', category: 'github', icon: 'folder', label: 'Сетка проектов', description: 'Карточки репозиториев с метаданными и ссылками' },
  { type: 'featuredProject', category: 'github', icon: 'image', label: 'Большой проект', description: 'Акцентный проект с изображением и кнопкой' },
  { type: 'ai', category: 'github', icon: 'bot', label: 'ИИ-анализ', description: 'Оценка проектов и ключевые технологии' },
  { type: 'skills', category: 'resume', icon: 'spark', label: 'Навыки', description: 'Набор технологий, инструментов и компетенций' },
  { type: 'experience', category: 'resume', icon: 'briefcase', label: 'Опыт работы', description: 'Таймлайн опыта и достижений' },
  { type: 'education', category: 'resume', icon: 'education', label: 'Образование', description: 'Учебное заведение, программа и период' },
  { type: 'contacts', category: 'contact', icon: 'mail', label: 'Контакты', description: 'Призыв к связи, e-mail и GitHub' },
  { type: 'socials', category: 'contact', icon: 'social', label: 'Социальные сети', description: 'Ссылки на GitHub, Telegram, LinkedIn и сайт' },
  { type: 'text', category: 'basic', icon: 'text', label: 'Текст', description: 'Произвольный заголовок и абзац' },
  { type: 'image', category: 'basic', icon: 'image', label: 'Изображение', description: 'Изображение по ссылке или из файла' },
  { type: 'quote', category: 'basic', icon: 'quote', label: 'Цитата', description: 'Крупная цитата с подписью' },
  { type: 'divider', category: 'basic', icon: 'divider', label: 'Разделитель', description: 'Линия между смысловыми блоками' },
  { type: 'spacer', category: 'basic', icon: 'spacer', label: 'Отступ', description: 'Управляемое пустое пространство' },
  { type: 'columns', category: 'layout', icon: 'columns', label: 'Колонки', description: 'Вложенный контейнер с двумя или тремя колонками' }
]

export const BLOCK_CATEGORIES = [
  { value: 'all', label: 'Все' },
  { value: 'profile', label: 'Профиль' },
  { value: 'github', label: 'GitHub' },
  { value: 'resume', label: 'Резюме' },
  { value: 'contact', label: 'Контакты' },
  { value: 'basic', label: 'Базовые' },
  { value: 'layout', label: 'Сетка' }
]

export const THEME_OPTIONS = [
  { value: 'midnight', label: 'Midnight' },
  { value: 'aurora', label: 'Aurora' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'paper', label: 'Paper' }
]

export const FONT_OPTIONS = [
  { value: 'manrope', label: 'Manrope' },
  { value: 'space', label: 'Space Grotesk' },
  { value: 'inter', label: 'Inter' },
  { value: 'serif', label: 'Editorial Serif' }
]

export const SECTION_WIDTH_OPTIONS = [
  { value: 3, label: '25%' },
  { value: 4, label: '33%' },
  { value: 6, label: '50%' },
  { value: 8, label: '66%' },
  { value: 9, label: '75%' },
  { value: 12, label: '100%' }
]

export const SECTION_BACKGROUND_OPTIONS = [
  { value: 'transparent', label: 'Прозрачный' },
  { value: 'surface', label: 'Карточка' },
  { value: 'soft', label: 'Мягкий акцент' },
  { value: 'accent', label: 'Акцентный' },
  { value: 'outline', label: 'Только рамка' },
  { value: 'custom', label: 'Свой цвет' }
]

export const SECTION_ANIMATION_OPTIONS = [
  { value: 'none', label: 'Без анимации' },
  { value: 'fade-up', label: 'Появление снизу' },
  { value: 'fade', label: 'Плавное появление' },
  { value: 'scale', label: 'Масштабирование' }
]

export const CUSTOM_TEMPLATE_PRESETS = [
  {
    id: 'developer-start',
    label: 'Портфолио разработчика',
    description: 'Профиль, GitHub-статистика, навыки, проекты и контакты',
    icon: 'code',
    blockTypes: ['hero', 'about', 'summary', 'languages', 'skills', 'projects', 'contacts']
  },
  {
    id: 'project-showcase',
    label: 'Витрина проектов',
    description: 'Большой кейс, сетка репозиториев и ИИ-анализ',
    icon: 'folder',
    blockTypes: ['hero', 'featuredProject', 'projects', 'ai', 'contacts']
  },
  {
    id: 'resume',
    label: 'Резюме разработчика',
    description: 'Обо мне, навыки, опыт, образование и контакты',
    icon: 'briefcase',
    blockTypes: ['hero', 'about', 'skills', 'experience', 'education', 'contacts']
  },
  {
    id: 'minimal',
    label: 'Минималистичный профиль',
    description: 'Компактный профиль, проекты и социальные ссылки',
    icon: 'spark',
    blockTypes: ['hero', 'projects', 'socials']
  }
]

const DEFAULT_ACCENT = '#7c5cff'
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || min))
const deepClone = (value) => JSON.parse(JSON.stringify(value))
const createId = (type = 'block') => `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`

const defaultContent = (type) => {
  const values = {
    hero: {
      eyebrow: 'Frontend developer',
      headline: 'Создаю цифровые продукты, которыми приятно пользоваться.',
      description: 'Проектирую интерфейсы, подключаю API и превращаю идеи в аккуратные веб-приложения.',
      buttonLabel: 'Посмотреть проекты',
      buttonUrl: '#projects',
      secondaryButtonLabel: 'Связаться',
      secondaryButtonUrl: '#contacts'
    },
    about: {
      text: 'Разрабатываю современные интерфейсы, уделяю внимание архитектуре, типографике и пользовательскому опыту. Люблю понятный код и продукты с сильной визуальной системой.'
    },
    featuredProject: {
      projectName: 'Главный проект',
      description: 'Кратко расскажите о задаче, вашем решении и результате.',
      imageUrl: '',
      buttonLabel: 'Открыть проект',
      buttonUrl: ''
    },
    skills: {
      items: ['Vue 3', 'JavaScript', 'REST API', 'Node.js', 'Git', 'UI/UX']
    },
    experience: {
      items: [
        { role: 'Frontend-разработчик', company: 'Мой проект', period: '2025 — сейчас', description: 'Разработка интерфейса, интеграция GitHub API и визуального конструктора.' }
      ]
    },
    education: {
      items: [
        { title: 'Информационные технологии', place: 'Учебное заведение', period: '2022 — 2026', description: 'Разработка веб-приложений и проектирование информационных систем.' }
      ]
    },
    contacts: {
      text: 'Открыт к интересным проектам, стажировкам и сотрудничеству.',
      email: '',
      buttonLabel: 'Написать мне'
    },
    socials: {
      github: '', telegram: '', linkedin: '', website: ''
    },
    text: {
      heading: 'Новый текстовый блок',
      text: 'Добавьте здесь текст, описание проекта или важную информацию.'
    },
    image: {
      imageUrl: '', alt: 'Изображение портфолио', caption: ''
    },
    quote: {
      text: 'Хороший интерфейс объясняет себя без лишних слов.',
      author: 'Автор цитаты'
    },
    divider: { thickness: 1 },
    spacer: { height: 72 }
  }
  return deepClone(values[type] || {})
}

export const makeSection = (type, index = 0, overrides = {}) => {
  const block = CUSTOM_TEMPLATE_BLOCKS.find((item) => item.type === type)
  const isCompact = ['summary', 'languages', 'skills'].includes(type)
  const section = {
    id: createId(type),
    type,
    title: block?.label || 'Блок портфолио',
    visible: true,
    locked: false,
    hideDesktop: false,
    hideTablet: false,
    hideMobile: false,
    showTitle: !['hero', 'divider', 'spacer', 'image'].includes(type),
    span: type === 'hero' || type === 'projects' || type === 'contacts' || type === 'columns' ? 12 : 6,
    tabletSpan: 12,
    mobileSpan: 12,
    background: ['divider', 'spacer'].includes(type) ? 'transparent' : 'surface',
    customBackground: '#181a26',
    textColor: '',
    borderColor: '',
    radius: type === 'divider' || type === 'spacer' ? 0 : 24,
    padding: type === 'spacer' ? 0 : (isCompact ? 22 : 30),
    marginTop: 0,
    marginBottom: 0,
    align: type === 'hero' ? 'left' : 'left',
    animation: 'fade-up',
    dataSource: ['summary', 'languages', 'projects', 'featuredProject'].includes(type) ? 'github' : type === 'ai' ? 'ai' : 'manual',
    content: defaultContent(type),
    columns: []
  }

  if (type === 'columns') {
    section.showTitle = false
    section.background = 'transparent'
    section.padding = 0
    section.columns = [
      { id: createId('column'), span: 6, blocks: [makeSection('about', index)] },
      { id: createId('column'), span: 6, blocks: [makeSection('summary', index + 1)] }
    ]
  }

  return { ...section, ...deepClone(overrides) }
}

const makeDefaultSections = () => {
  const hero = makeSection('hero', 0)
  const columns = makeSection('columns', 1)
  const languages = makeSection('languages', 2)
  const skills = makeSection('skills', 3)
  const projects = makeSection('projects', 4)
  const ai = makeSection('ai', 5)
  const contacts = makeSection('contacts', 6)

  languages.span = 6
  skills.span = 6
  ai.background = 'soft'
  contacts.background = 'accent'
  contacts.align = 'center'
  return [hero, columns, languages, skills, projects, ai, contacts]
}

export const getDefaultCustomTemplate = () => ({
  version: 3,
  name: 'Мой кастомный шаблон',
  updatedAt: new Date().toISOString(),
  theme: 'midnight',
  fontFamily: 'manrope',
  accentColor: DEFAULT_ACCENT,
  surfaceColor: '#151722',
  textColor: '#f5f7ff',
  mutedColor: '#a4a9bb',
  density: 'comfortable',
  cornerRadius: 24,
  sectionGap: 18,
  canvasWidth: 1180,
  pageBackgroundType: 'gradient',
  pageBackgroundColor: '#090a11',
  pageGradientStart: '#090a11',
  pageGradientEnd: '#19122d',
  pageGradientAngle: 135,
  backgroundImage: '',
  backgroundOverlay: 42,
  coverBadge: 'PORTFOLIO / 2026',
  customHeadline: 'Frontend-разработчик и создатель цифровых продуктов',
  customNote: 'Портфолио собрано из выбранных GitHub-проектов и дополнено ИИ-анализом.',
  sections: makeDefaultSections()
})

const legacyWidthToSpan = (width) => ({ full: 12, half: 6, third: 4 }[width] || Number(width) || 12)
const knownTypes = () => new Set(CUSTOM_TEMPLATE_BLOCKS.map((item) => item.type))

const normalizeColumn = (column, index = 0) => ({
  id: column?.id || createId('column'),
  span: clamp(column?.span || (index < 2 ? 6 : 4), 3, 12),
  blocks: Array.isArray(column?.blocks)
    ? column.blocks.map((item, blockIndex) => normalizeSection(item, blockIndex)).filter(Boolean)
    : []
})

const normalizeSection = (section, index = 0) => {
  if (!section || !knownTypes().has(section.type)) return null
  const fallback = makeSection(section.type, index)
  const span = clamp(section.span || legacyWidthToSpan(section.width || fallback.span), 3, 12)
  const normalized = {
    ...fallback,
    ...deepClone(section),
    id: section.id || createId(section.type),
    title: section.title || fallback.title,
    visible: section.visible !== false,
    locked: Boolean(section.locked),
    hideDesktop: Boolean(section.hideDesktop),
    hideTablet: Boolean(section.hideTablet),
    hideMobile: Boolean(section.hideMobile),
    showTitle: section.showTitle !== false,
    span,
    tabletSpan: clamp(section.tabletSpan || Math.min(12, span), 3, 12),
    mobileSpan: clamp(section.mobileSpan || 12, 3, 12),
    background: SECTION_BACKGROUND_OPTIONS.some((item) => item.value === section.background) ? section.background : fallback.background,
    customBackground: section.customBackground || fallback.customBackground,
    textColor: section.textColor || '',
    borderColor: section.borderColor || '',
    radius: clamp(section.radius ?? fallback.radius, 0, 64),
    padding: clamp(section.padding ?? fallback.padding, 0, 96),
    marginTop: clamp(section.marginTop || 0, 0, 120),
    marginBottom: clamp(section.marginBottom || 0, 0, 120),
    align: ['left', 'center', 'right'].includes(section.align) ? section.align : fallback.align,
    animation: SECTION_ANIMATION_OPTIONS.some((item) => item.value === section.animation) ? section.animation : fallback.animation,
    dataSource: ['github', 'ai', 'manual'].includes(section.dataSource) ? section.dataSource : fallback.dataSource,
    content: { ...fallback.content, ...(section.content || {}) },
    columns: section.type === 'columns'
      ? (Array.isArray(section.columns) && section.columns.length
          ? section.columns.slice(0, 3).map(normalizeColumn)
          : fallback.columns)
      : []
  }
  return normalized
}

export const normalizeTemplate = (raw) => {
  const fallback = getDefaultCustomTemplate()
  if (!raw || typeof raw !== 'object') return fallback

  const sections = Array.isArray(raw.sections)
    ? raw.sections.map(normalizeSection).filter(Boolean)
    : fallback.sections

  const legacyThemeMap = { studio: 'aurora', dark: 'midnight', clean: 'minimal', neon: 'aurora', card: 'midnight' }
  const rawTheme = legacyThemeMap[raw.theme] || raw.theme

  return {
    ...fallback,
    ...deepClone(raw),
    version: 3,
    name: raw.name || fallback.name,
    updatedAt: raw.updatedAt || fallback.updatedAt,
    theme: THEME_OPTIONS.some((item) => item.value === rawTheme) ? rawTheme : fallback.theme,
    fontFamily: FONT_OPTIONS.some((item) => item.value === raw.fontFamily) ? raw.fontFamily : fallback.fontFamily,
    accentColor: raw.accentColor || fallback.accentColor,
    surfaceColor: raw.surfaceColor || fallback.surfaceColor,
    textColor: raw.textColor || fallback.textColor,
    mutedColor: raw.mutedColor || fallback.mutedColor,
    density: ['comfortable', 'compact'].includes(raw.density) ? raw.density : fallback.density,
    cornerRadius: clamp(raw.cornerRadius ?? fallback.cornerRadius, 0, 64),
    sectionGap: clamp(raw.sectionGap ?? fallback.sectionGap, 4, 48),
    canvasWidth: clamp(raw.canvasWidth ?? fallback.canvasWidth, 720, 1440),
    pageBackgroundType: ['solid', 'gradient', 'image'].includes(raw.pageBackgroundType) ? raw.pageBackgroundType : fallback.pageBackgroundType,
    pageBackgroundColor: raw.pageBackgroundColor || fallback.pageBackgroundColor,
    pageGradientStart: raw.pageGradientStart || fallback.pageGradientStart,
    pageGradientEnd: raw.pageGradientEnd || fallback.pageGradientEnd,
    pageGradientAngle: clamp(raw.pageGradientAngle ?? fallback.pageGradientAngle, 0, 360),
    backgroundImage: raw.backgroundImage || '',
    backgroundOverlay: clamp(raw.backgroundOverlay ?? fallback.backgroundOverlay, 0, 90),
    coverBadge: raw.coverBadge || fallback.coverBadge,
    customHeadline: raw.customHeadline || fallback.customHeadline,
    customNote: raw.customNote || fallback.customNote,
    sections: sections.length ? sections : fallback.sections
  }
}

export const loadCustomTemplate = () => {
  try {
    const saved = localStorage.getItem(CUSTOM_TEMPLATE_KEY)
      || localStorage.getItem(LEGACY_CUSTOM_TEMPLATE_KEY)
      || localStorage.getItem(OLDER_CUSTOM_TEMPLATE_KEY)
    if (!saved) return getDefaultCustomTemplate()
    return normalizeTemplate(JSON.parse(saved))
  } catch (_) {
    return getDefaultCustomTemplate()
  }
}

export const saveCustomTemplate = (template) => {
  const normalized = normalizeTemplate({ ...template, updatedAt: new Date().toISOString() })
  localStorage.setItem(CUSTOM_TEMPLATE_KEY, JSON.stringify(normalized))
  return normalized
}

export const saveCustomTemplateVersion = (template, label = '') => {
  const normalized = saveCustomTemplate(template)
  const versions = loadCustomTemplateVersions()
  const next = [{
    id: createId('version'),
    label: label || `Версия от ${new Date().toLocaleString('ru-RU')}`,
    createdAt: new Date().toISOString(),
    template: normalized
  }, ...versions].slice(0, 12)
  localStorage.setItem(CUSTOM_TEMPLATE_VERSIONS_KEY, JSON.stringify(next))
  return next
}

export const loadCustomTemplateVersions = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_TEMPLATE_VERSIONS_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch (_) {
    return []
  }
}

export const resetCustomTemplate = () => {
  const defaults = getDefaultCustomTemplate()
  localStorage.setItem(CUSTOM_TEMPLATE_KEY, JSON.stringify(defaults))
  return defaults
}

const renewIds = (section) => {
  const copy = deepClone(section)
  copy.id = createId(copy.type)
  if (copy.type === 'columns') {
    copy.columns = (copy.columns || []).map((column) => ({
      ...column,
      id: createId('column'),
      blocks: (column.blocks || []).map(renewIds)
    }))
  }
  return copy
}

export const duplicateSection = (section) => {
  const copy = renewIds(section)
  copy.title = `${section.title} — копия`
  return copy
}

export const makePresetSections = (presetId) => {
  const preset = CUSTOM_TEMPLATE_PRESETS.find((item) => item.id === presetId)
  if (!preset) return []
  return preset.blockTypes.map((type, index) => makeSection(type, index))
}

const flattenSections = (sections = []) => sections.flatMap((section) => {
  if (section.type !== 'columns') return [section]
  return [section, ...(section.columns || []).flatMap((column) => flattenSections(column.blocks || []))]
})

export const validateCustomTemplate = (template, githubData = {}) => {
  const normalized = normalizeTemplate(template)
  const all = flattenSections(normalized.sections).filter((section) => section.visible !== false)
  const issues = []

  if (!all.length) issues.push('В шаблоне нет видимых блоков.')
  if (!normalized.customHeadline?.trim()) issues.push('Не заполнен главный заголовок портфолио.')
  if (all.some((item) => item.type === 'projects') && !(githubData.repos || []).length) {
    issues.push('Блок проектов включён, но репозитории не выбраны или не загружены.')
  }
  if (all.some((item) => item.type === 'contacts')) {
    const contactBlocks = all.filter((item) => item.type === 'contacts')
    const hasContact = contactBlocks.some((item) => item.content?.email || githubData.github_username)
    if (!hasContact) issues.push('В контактном блоке нет e-mail или GitHub-профиля.')
  }
  if (all.some((item) => item.span < 3 || item.span > 12)) issues.push('Один из блоков имеет некорректную ширину.')
  return issues
}

export const loadSelectedTemplate = () => {
  try {
    const value = localStorage.getItem(SELECTED_TEMPLATE_KEY)
    return ['default', 'modern', 'custom'].includes(value) ? value : null
  } catch (_) {
    return null
  }
}

export const saveSelectedTemplate = (template) => {
  if (!['default', 'modern', 'custom'].includes(template)) return
  localStorage.setItem(SELECTED_TEMPLATE_KEY, template)
}

export const backendTemplateIdToName = (id) => {
  if (Number(id) === 2) return 'modern'
  if (Number(id) === 3) return 'custom'
  return 'default'
}

export const templateNameToBackendId = (name) => {
  if (name === 'modern') return 2
  if (name === 'custom') return 3
  return 1
}
