<template>
  <section class="visual-builder" @click.self="inspectorMode = 'page'">
    <header class="editor-topbar">
      <div class="editor-brand">
        <div class="brand-mark" aria-hidden="true">
          <span></span><span></span>
        </div>
        <div>
          <strong>DevFolio Builder</strong>
          <small>визуальный конструктор портфолио</small>
        </div>
      </div>

      <div class="history-controls" aria-label="История действий">
        <button class="icon-button" type="button" title="Отменить (Ctrl+Z)" :disabled="!canUndo" @click="undo">
          <AppIcon name="undo" />
        </button>
        <button class="icon-button" type="button" title="Повторить (Ctrl+Y)" :disabled="!canRedo" @click="redo">
          <AppIcon name="redo" />
        </button>
        <span class="history-caption">{{ historyIndex + 1 }} / {{ history.length }}</span>
      </div>

      <div class="device-switcher" aria-label="Режим адаптивности">
        <button
          v-for="device in devices"
          :key="device.value"
          type="button"
          :class="{ active: activeDevice === device.value }"
          :title="device.label"
          @click="activeDevice = device.value"
        >
          <AppIcon :name="device.value" />
          <span>{{ device.label }}</span>
        </button>
      </div>

      <div class="topbar-actions">
        <button class="toolbar-button subtle" type="button" @click="showValidation = true">
          <AppIcon :name="validationIssues.length ? 'warning' : 'check'" />
          <span>{{ validationIssues.length ? validationIssues.length : 'Готово' }}</span>
        </button>
        <button class="toolbar-button subtle" type="button" @click="togglePreview">
          <AppIcon :name="isPreviewMode ? 'settings' : 'eye'" />
          <span>{{ isPreviewMode ? 'Редактор' : 'Предпросмотр' }}</span>
        </button>
        <button class="icon-button" type="button" title="Импортировать JSON" @click="triggerImport">
          <AppIcon name="upload" />
        </button>
        <button class="icon-button" type="button" title="Экспортировать JSON" @click="exportLayout">
          <AppIcon name="download" />
        </button>
        <button class="toolbar-button primary" type="button" @click="saveLayoutVersion">
          <AppIcon name="save" />
          <span>Сохранить</span>
        </button>
      </div>
    </header>

    <div class="editor-workspace">
      <aside class="editor-sidebar library-sidebar">
        <div class="sidebar-tabs" role="tablist">
          <button type="button" :class="{ active: leftTab === 'blocks' }" @click="leftTab = 'blocks'">
            <AppIcon name="blocks" />
            <span>Блоки</span>
          </button>
          <button type="button" :class="{ active: leftTab === 'presets' }" @click="leftTab = 'presets'">
            <AppIcon name="template" />
            <span>Пресеты</span>
          </button>
          <button type="button" :class="{ active: leftTab === 'layers' }" @click="leftTab = 'layers'">
            <AppIcon name="layers" />
            <span>Слои</span>
          </button>
        </div>

        <div v-if="leftTab === 'blocks'" class="sidebar-content">
          <label class="search-field">
            <AppIcon name="search" :size="18" />
            <input v-model.trim="blockSearch" type="search" placeholder="Найти блок" />
          </label>

          <div class="category-chips">
            <button
              v-for="category in categories"
              :key="category.value"
              type="button"
              :class="{ active: activeCategory === category.value }"
              @click="activeCategory = category.value"
            >
              {{ category.label }}
            </button>
          </div>

          <div class="block-library">
            <article
              v-for="block in filteredBlocks"
              :key="block.type"
              class="library-card"
              draggable="true"
              @dragstart="startLibraryDrag(block.type, $event)"
              @dragend="finishDrag"
              @click="addSection(block.type)"
            >
              <span class="library-icon"><AppIcon :name="block.icon" /></span>
              <div class="library-copy">
                <strong>{{ block.label }}</strong>
                <p>{{ block.description }}</p>
              </div>
              <span class="library-add"><AppIcon name="plus" :size="16" /></span>
            </article>
          </div>
        </div>

        <div v-else-if="leftTab === 'presets'" class="sidebar-content preset-list">
          <div class="sidebar-intro">
            <strong>Готовые композиции</strong>
            <p>Добавляйте сразу несколько согласованных секций.</p>
          </div>
          <article v-for="preset in presets" :key="preset.id" class="preset-card">
            <div class="preset-preview">
              <span><AppIcon :name="preset.icon" :size="22" /></span>
              <i></i><i></i><i></i>
            </div>
            <strong>{{ preset.label }}</strong>
            <p>{{ preset.description }}</p>
            <div class="preset-actions">
              <button type="button" @click="applyPreset(preset.id, false)">Добавить</button>
              <button type="button" class="ghost" @click="applyPreset(preset.id, true)">Заменить всё</button>
            </div>
          </article>
        </div>

        <div v-else class="sidebar-content layers-list">
          <div class="sidebar-intro">
            <strong>Структура страницы</strong>
            <p>Выбирайте, скрывайте и блокируйте секции.</p>
          </div>

          <template v-for="(section, index) in layout.sections" :key="section.id">
            <button
              type="button"
              class="layer-row"
              :class="{ active: selectedId === section.id, muted: section.visible === false }"
              @click="selectSection(section.id)"
            >
              <AppIcon name="grip" :size="16" />
              <AppIcon :name="blockMeta(section.type).icon" :size="17" />
              <span>{{ section.title }}</span>
              <small>{{ index + 1 }}</small>
            </button>
            <div v-if="section.type === 'columns'" class="nested-layers">
              <template v-for="(column, columnIndex) in section.columns" :key="column.id">
                <div class="column-layer-title">Колонка {{ columnIndex + 1 }}</div>
                <button
                  v-for="child in column.blocks"
                  :key="child.id"
                  type="button"
                  class="layer-row child"
                  :class="{ active: selectedId === child.id, muted: child.visible === false }"
                  @click="selectSection(child.id)"
                >
                  <AppIcon :name="blockMeta(child.type).icon" :size="16" />
                  <span>{{ child.title }}</span>
                </button>
              </template>
            </div>
          </template>
        </div>
      </aside>

      <main class="editor-stage">
        <div class="stage-toolbar">
          <div>
            <span class="status-dot" :class="saveStatus"></span>
            <strong>{{ saveStatusText }}</strong>
            <small>{{ layout.name }}</small>
          </div>
          <div class="stage-toolbar-actions">
            <button type="button" title="Настройки страницы" @click="inspectorMode = 'page'">
              <AppIcon name="palette" />
            </button>
            <button type="button" title="Сбросить масштаб" @click="stageScale = 100">{{ stageScale }}%</button>
            <input v-model.number="stageScale" type="range" min="55" max="110" step="5" aria-label="Масштаб холста" />
          </div>
        </div>

        <div class="stage-scroll" :class="`device-${activeDevice}`">
          <div
            class="device-frame"
            :class="{ previewing: isPreviewMode }"
            :style="deviceFrameStyle"
          >
            <TemplateCustom
              v-if="isPreviewMode"
              :github-data="githubData"
              :ai-analysis="aiAnalysis"
              :layout="layout"
            />

            <div v-else class="editor-page" :style="editorPageStyle" @click.self="inspectorMode = 'page'">
              <div class="page-ambient one"></div>
              <div class="page-ambient two"></div>

              <header class="canvas-cover">
                <div class="cover-copy">
                  <span>{{ layout.coverBadge }}</span>
                  <h1
                    contenteditable="true"
                    spellcheck="false"
                    @blur="updateEditable($event, 'customHeadline')"
                    @keydown.enter.prevent="$event.currentTarget.blur()"
                  >{{ layout.customHeadline }}</h1>
                  <p>Нажмите на заголовок, чтобы изменить его прямо на холсте.</p>
                </div>
                <div class="cover-orbit"><AppIcon name="spark" :size="28" /></div>
              </header>

              <div class="canvas-grid" :style="canvasGridStyle">
                <DropSlot
                  container-key="root"
                  :index="0"
                  :active-key="dropTargetKey"
                  @drag-enter="setDropTarget"
                  @drop-block="dropToContainer"
                />

                <template v-for="(section, index) in layout.sections" :key="section.id">
                  <article
                    class="canvas-block"
                    :class="blockCardClasses(section)"
                    :style="blockCardStyle(section)"
                    :draggable="!section.locked"
                    @dragstart="startBlockDrag('root', index, section, $event)"
                    @dragend="finishDrag"
                    @click.stop="selectSection(section.id)"
                    @dblclick.stop="inspectorMode = 'block'"
                  >
                    <div class="block-selection-bar">
                      <button type="button" class="drag-trigger" title="Перетащить" :disabled="section.locked">
                        <AppIcon name="grip" />
                      </button>
                      <span>{{ blockMeta(section.type).label }}</span>
                      <small>{{ spanLabel(getDeviceSpan(section)) }}</small>
                      <div class="block-quick-actions">
                        <button type="button" :title="section.locked ? 'Разблокировать' : 'Заблокировать'" @click.stop="toggleLock(section)">
                          <AppIcon :name="section.locked ? 'lock' : 'unlock'" :size="16" />
                        </button>
                        <button type="button" title="Дублировать" @click.stop="copyBlock(section.id)">
                          <AppIcon name="copy" :size="16" />
                        </button>
                        <button type="button" title="Скрыть" @click.stop="section.visible = !section.visible">
                          <AppIcon :name="section.visible ? 'eye' : 'eyeOff'" :size="16" />
                        </button>
                        <button type="button" title="Удалить" @click.stop="removeBlock(section.id)">
                          <AppIcon name="trash" :size="16" />
                        </button>
                      </div>
                    </div>

                    <div v-if="section.type !== 'columns'" class="block-preview" :class="`preview-${section.type}`">
                      <div class="preview-icon"><AppIcon :name="blockMeta(section.type).icon" /></div>
                      <div class="preview-content">
                        <span class="preview-kicker">{{ blockMeta(section.type).categoryLabel }}</span>
                        <h3
                          contenteditable="true"
                          spellcheck="false"
                          @blur="updateBlockTitle(section, $event)"
                          @keydown.enter.prevent="$event.currentTarget.blur()"
                        >{{ section.title }}</h3>
                        <p>{{ previewText(section) }}</p>
                        <div v-if="['summary', 'languages', 'skills'].includes(section.type)" class="preview-metrics">
                          <i></i><i></i><i></i>
                        </div>
                        <div v-if="section.type === 'projects'" class="preview-projects">
                          <i v-for="n in 3" :key="n"></i>
                        </div>
                      </div>
                    </div>

                    <div v-else class="columns-builder">
                      <div class="columns-heading">
                        <div>
                          <span>Вложенный контейнер</span>
                          <strong>{{ section.columns.length }} колонки</strong>
                        </div>
                        <button type="button" @click.stop="setColumnsLayout(section, section.columns.length === 2 ? 'three' : 'equal')">
                          <AppIcon name="columns" :size="17" /> Изменить сетку
                        </button>
                      </div>

                      <div class="columns-grid">
                        <div
                          v-for="(column, columnIndex) in section.columns"
                          :key="column.id"
                          class="builder-column"
                          :style="{ '--column-span': column.span }"
                          @click.stop="selectSection(section.id)"
                        >
                          <div class="column-caption">
                            <span>Колонка {{ columnIndex + 1 }}</span>
                            <small>{{ spanLabel(column.span) }}</small>
                          </div>

                          <DropSlot
                            :container-key="columnContainerKey(section.id, column.id)"
                            :index="0"
                            :active-key="dropTargetKey"
                            compact
                            @drag-enter="setDropTarget"
                            @drop-block="dropToContainer"
                          />

                          <template v-for="(child, childIndex) in column.blocks" :key="child.id">
                            <div
                              class="nested-block"
                              :class="{ selected: selectedId === child.id, hidden: child.visible === false, locked: child.locked }"
                              :draggable="!child.locked"
                              @dragstart.stop="startBlockDrag(columnContainerKey(section.id, column.id), childIndex, child, $event)"
                              @dragend="finishDrag"
                              @click.stop="selectSection(child.id)"
                            >
                              <span><AppIcon :name="blockMeta(child.type).icon" :size="17" /></span>
                              <div>
                                <strong>{{ child.title }}</strong>
                                <small>{{ previewText(child) }}</small>
                              </div>
                              <button type="button" title="Удалить" @click.stop="removeBlock(child.id)">
                                <AppIcon name="close" :size="15" />
                              </button>
                            </div>

                            <DropSlot
                              :container-key="columnContainerKey(section.id, column.id)"
                              :index="childIndex + 1"
                              :active-key="dropTargetKey"
                              compact
                              @drag-enter="setDropTarget"
                              @drop-block="dropToContainer"
                            />
                          </template>

                          <button type="button" class="column-add" @click.stop="addSection('text', columnContainerKey(section.id, column.id))">
                            <AppIcon name="plus" :size="16" /> Добавить блок
                          </button>
                        </div>
                      </div>
                    </div>

                    <div v-if="selectedId === section.id && !section.locked" class="resize-rail" aria-label="Быстрое изменение ширины">
                      <button
                        v-for="option in widthOptions"
                        :key="option.value"
                        type="button"
                        :class="{ active: getDeviceSpan(section) === option.value }"
                        :title="option.label"
                        @click.stop="setDeviceSpan(section, option.value)"
                      ></button>
                    </div>
                  </article>

                  <DropSlot
                    container-key="root"
                    :index="index + 1"
                    :active-key="dropTargetKey"
                    @drag-enter="setDropTarget"
                    @drop-block="dropToContainer"
                  />
                </template>
              </div>

              <button type="button" class="canvas-add-section" @click="leftTab = 'blocks'">
                <span><AppIcon name="plus" /></span>
                Добавить новый блок
              </button>
            </div>
          </div>
        </div>

        <footer class="stage-footer">
          <span><kbd>Ctrl</kbd> + <kbd>Z</kbd> отмена</span>
          <span><kbd>Alt</kbd> + <kbd>↑</kbd> переместить</span>
          <span><kbd>Alt</kbd> + <kbd>→</kbd> изменить ширину</span>
          <span class="autosave-note"><AppIcon name="check" :size="15" /> Автосохранение включено</span>
        </footer>
      </main>

      <aside class="editor-sidebar inspector-sidebar">
        <div class="inspector-heading">
          <div>
            <span>{{ inspectorMode === 'page' ? 'Страница' : 'Выбранный блок' }}</span>
            <strong>{{ inspectorMode === 'page' ? 'Дизайн портфолио' : (selectedSection?.title || 'Блок не выбран') }}</strong>
          </div>
          <button v-if="selectedSection" type="button" @click="inspectorMode = inspectorMode === 'page' ? 'block' : 'page'">
            <AppIcon :name="inspectorMode === 'page' ? 'blocks' : 'palette'" />
          </button>
        </div>

        <div v-if="inspectorMode === 'page'" class="inspector-scroll page-design-scroll">
          <div class="page-design-hero">
            <div class="page-design-orb"><AppIcon name="palette" :size="24" /></div>
            <div class="page-design-copy">
              <span>Страница</span>
              <strong>Дизайн портфолио</strong>
              <small>Глобальный стиль: тема, типографика, фон, сетка и форма всего drag-and-drop шаблона.</small>
            </div>
            <div class="page-live-preview" :style="{ '--preview-accent': layout.accentColor, '--preview-surface': layout.surfaceColor, '--preview-text': layout.textColor, background: pageBackground }">
              <i></i>
              <b></b>
              <span></span>
            </div>
          </div>

          <InspectorGroup title="Основное" icon="settings" :open="openGroups.main" @toggle="openGroups.main = !openGroups.main">
            <label class="control-field highlight-field">
              <span>Название шаблона</span>
              <input v-model.trim="layout.name" type="text" />
            </label>

            <div class="two-controls modern-two-controls">
              <label class="control-field select-card">
                <span>Тема</span>
                <select v-model="layout.theme">
                  <option v-for="option in themeOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                </select>
              </label>
              <label class="control-field select-card">
                <span>Шрифт</span>
                <select v-model="layout.fontFamily">
                  <option v-for="option in fontOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                </select>
              </label>
            </div>

            <div class="page-copy-card">
              <label class="control-field">
                <span>Метка над заголовком</span>
                <input v-model.trim="layout.coverBadge" type="text" />
              </label>
              <label class="control-field">
                <span>Главный заголовок</span>
                <textarea v-model.trim="layout.customHeadline" rows="3"></textarea>
              </label>
            </div>
          </InspectorGroup>

          <InspectorGroup title="Цвета" icon="palette" :open="openGroups.colors" @toggle="openGroups.colors = !openGroups.colors">
            <div class="page-color-dashboard">
              <ColorControl v-model="layout.accentColor" label="Акцент" />
              <ColorControl v-model="layout.surfaceColor" label="Карточки" />
              <ColorControl v-model="layout.textColor" label="Текст" />
              <ColorControl v-model="layout.mutedColor" label="Вторичный" />
            </div>
            <p class="page-helper-note">Акцент используется в кнопках, активных состояниях, линии прогресса и свечении карточек.</p>
          </InspectorGroup>

          <InspectorGroup title="Фон страницы" icon="image" :open="openGroups.background" @toggle="openGroups.background = !openGroups.background">
            <div class="background-mode-switch">
              <button type="button" :class="{ active: layout.pageBackgroundType === 'solid' }" @click="layout.pageBackgroundType = 'solid'">
                <span></span>
                Цвет
              </button>
              <button type="button" :class="{ active: layout.pageBackgroundType === 'gradient' }" @click="layout.pageBackgroundType = 'gradient'">
                <span class="gradient"></span>
                Градиент
              </button>
              <button type="button" :class="{ active: layout.pageBackgroundType === 'image' }" @click="layout.pageBackgroundType = 'image'">
                <span class="photo"></span>
                Фото
              </button>
            </div>

            <div class="background-settings-card">
              <ColorControl v-if="layout.pageBackgroundType === 'solid'" v-model="layout.pageBackgroundColor" label="Цвет фона" wide />

              <template v-else-if="layout.pageBackgroundType === 'gradient'">
                <div class="page-color-dashboard two-col">
                  <ColorControl v-model="layout.pageGradientStart" label="Начало" />
                  <ColorControl v-model="layout.pageGradientEnd" label="Конец" />
                </div>
                <RangeControl v-model="layout.pageGradientAngle" label="Угол градиента" :min="0" :max="360" suffix="°" />
              </template>

              <template v-else>
                <label class="control-field">
                  <span>Ссылка на изображение</span>
                  <input v-model.trim="layout.backgroundImage" type="url" placeholder="https://..." />
                </label>
                <button type="button" class="upload-button modern-upload" @click="triggerBackgroundUpload">
                  <AppIcon name="upload" :size="17" /> Загрузить фон
                </button>
                <div v-if="layout.backgroundImage" class="background-thumb" :style="{ backgroundImage: `url(${layout.backgroundImage})` }">
                  <button type="button" @click="layout.backgroundImage = ''"><AppIcon name="close" :size="15" /></button>
                </div>
                <RangeControl v-model="layout.backgroundOverlay" label="Затемнение" :min="0" :max="90" suffix="%" />
              </template>
            </div>
          </InspectorGroup>

          <InspectorGroup title="Сетка и форма" icon="columns" :open="openGroups.grid" @toggle="openGroups.grid = !openGroups.grid">
            <div class="shape-control-stack">
              <RangeControl v-model="layout.cornerRadius" label="Скругление" :min="0" :max="48" suffix="px" />
              <RangeControl v-model="layout.sectionGap" label="Расстояние между блоками" :min="6" :max="48" suffix="px" />
              <RangeControl v-model="layout.canvasWidth" label="Ширина контента" :min="820" :max="1360" :step="20" suffix="px" />
            </div>

            <label class="control-field density-card">
              <span>Плотность</span>
              <select v-model="layout.density">
                <option value="comfortable">Комфортная</option>
                <option value="compact">Компактная</option>
              </select>
            </label>
          </InspectorGroup>

          <div class="danger-zone page-danger-zone">
            <button type="button" @click="resetLayout"><AppIcon name="reset" :size="17" /> Сбросить шаблон</button>
          </div>
        </div>

        <div v-else-if="selectedSection" class="inspector-scroll">
          <div class="inspector-tabs inspector-tabs-modern">
            <button type="button" :class="{ active: inspectorTab === 'content' }" @click="inspectorTab = 'content'">
              <span class="tab-icon"><AppIcon name="settings" :size="15" /></span>
              <span>Инструменты</span>
            </button>
            <button type="button" :class="{ active: inspectorTab === 'design' }" @click="inspectorTab = 'design'">
              <span class="tab-icon"><AppIcon name="palette" :size="15" /></span>
              <span>Дизайн</span>
            </button>
            <button type="button" :class="{ active: inspectorTab === 'responsive' }" @click="inspectorTab = 'responsive'">
              <span class="tab-icon"><AppIcon name="desktop" :size="15" /></span>
              <span>Адаптив</span>
            </button>
          </div>

          <div v-if="inspectorTab === 'content'" class="inspector-section tools-panel">
            <label class="control-field">
              <span>Название секции</span>
              <input v-model.trim="selectedSection.title" type="text" />
            </label>

            <label v-if="dynamicBlockTypes.includes(selectedSection.type)" class="control-field">
              <span>Источник данных</span>
              <select v-model="selectedSection.dataSource">
                <option value="github">GitHub</option>
                <option value="ai">ИИ-анализ</option>
                <option value="manual">Ручное заполнение</option>
              </select>
            </label>

            <template v-if="selectedSection.type === 'hero'">
              <label class="control-field"><span>Надзаголовок</span><input v-model.trim="selectedSection.content.eyebrow" type="text" /></label>
              <label class="control-field"><span>Заголовок</span><textarea v-model.trim="selectedSection.content.headline" rows="3"></textarea></label>
              <label class="control-field"><span>Описание</span><textarea v-model.trim="selectedSection.content.description" rows="4"></textarea></label>
              <div class="two-controls">
                <label class="control-field"><span>Кнопка</span><input v-model.trim="selectedSection.content.buttonLabel" type="text" /></label>
                <label class="control-field"><span>Ссылка</span><input v-model.trim="selectedSection.content.buttonUrl" type="text" /></label>
              </div>
            </template>

            <template v-else-if="selectedSection.type === 'about' || selectedSection.type === 'text'">
              <label v-if="selectedSection.type === 'text'" class="control-field"><span>Заголовок текста</span><input v-model.trim="selectedSection.content.heading" type="text" /></label>
              <label class="control-field"><span>Текст</span><textarea v-model.trim="selectedSection.content.text" rows="7"></textarea></label>
            </template>

            <template v-else-if="selectedSection.type === 'featuredProject'">
              <label class="control-field"><span>Название проекта</span><input v-model.trim="selectedSection.content.projectName" type="text" /></label>
              <label class="control-field"><span>Описание</span><textarea v-model.trim="selectedSection.content.description" rows="5"></textarea></label>
              <label class="control-field"><span>Изображение</span><input v-model.trim="selectedSection.content.imageUrl" type="url" placeholder="https://..." /></label>
              <button type="button" class="upload-button" @click="triggerBlockImageUpload"><AppIcon name="upload" :size="17" /> Загрузить изображение</button>
              <div class="two-controls">
                <label class="control-field"><span>Кнопка</span><input v-model.trim="selectedSection.content.buttonLabel" type="text" /></label>
                <label class="control-field"><span>Ссылка</span><input v-model.trim="selectedSection.content.buttonUrl" type="text" /></label>
              </div>
            </template>

            <template v-else-if="selectedSection.type === 'skills'">
              <label class="control-field">
                <span>Навыки через запятую</span>
                <textarea :value="(selectedSection.content.items || []).join(', ')" rows="5" @change="updateSkills($event)"></textarea>
              </label>
            </template>

            <template v-else-if="selectedSection.type === 'experience'">
              <label class="control-field"><span>Должность</span><input v-model.trim="selectedSection.content.items[0].role" type="text" /></label>
              <label class="control-field"><span>Компания</span><input v-model.trim="selectedSection.content.items[0].company" type="text" /></label>
              <label class="control-field"><span>Период</span><input v-model.trim="selectedSection.content.items[0].period" type="text" /></label>
              <label class="control-field"><span>Описание</span><textarea v-model.trim="selectedSection.content.items[0].description" rows="5"></textarea></label>
            </template>

            <template v-else-if="selectedSection.type === 'education'">
              <label class="control-field"><span>Программа</span><input v-model.trim="selectedSection.content.items[0].title" type="text" /></label>
              <label class="control-field"><span>Учебное заведение</span><input v-model.trim="selectedSection.content.items[0].place" type="text" /></label>
              <label class="control-field"><span>Период</span><input v-model.trim="selectedSection.content.items[0].period" type="text" /></label>
              <label class="control-field"><span>Описание</span><textarea v-model.trim="selectedSection.content.items[0].description" rows="5"></textarea></label>
            </template>

            <template v-else-if="selectedSection.type === 'contacts'">
              <label class="control-field"><span>Текст</span><textarea v-model.trim="selectedSection.content.text" rows="5"></textarea></label>
              <label class="control-field"><span>E-mail</span><input v-model.trim="selectedSection.content.email" type="email" placeholder="hello@example.com" /></label>
              <label class="control-field"><span>Текст кнопки</span><input v-model.trim="selectedSection.content.buttonLabel" type="text" /></label>
            </template>

            <template v-else-if="selectedSection.type === 'socials'">
              <label class="control-field"><span>GitHub</span><input v-model.trim="selectedSection.content.github" type="url" /></label>
              <label class="control-field"><span>Telegram</span><input v-model.trim="selectedSection.content.telegram" type="url" /></label>
              <label class="control-field"><span>LinkedIn</span><input v-model.trim="selectedSection.content.linkedin" type="url" /></label>
              <label class="control-field"><span>Сайт</span><input v-model.trim="selectedSection.content.website" type="url" /></label>
            </template>

            <template v-else-if="selectedSection.type === 'image'">
              <label class="control-field"><span>Ссылка на изображение</span><input v-model.trim="selectedSection.content.imageUrl" type="url" placeholder="https://..." /></label>
              <button type="button" class="upload-button" @click="triggerBlockImageUpload"><AppIcon name="upload" :size="17" /> Загрузить изображение</button>
              <label class="control-field"><span>Подпись</span><input v-model.trim="selectedSection.content.caption" type="text" /></label>
              <label class="control-field"><span>Alt-текст</span><input v-model.trim="selectedSection.content.alt" type="text" /></label>
            </template>

            <template v-else-if="selectedSection.type === 'quote'">
              <label class="control-field"><span>Цитата</span><textarea v-model.trim="selectedSection.content.text" rows="6"></textarea></label>
              <label class="control-field"><span>Автор</span><input v-model.trim="selectedSection.content.author" type="text" /></label>
            </template>

            <template v-else-if="selectedSection.type === 'spacer'">
              <RangeControl v-model="selectedSection.content.height" label="Высота отступа" :min="16" :max="240" suffix="px" />
            </template>

            <template v-else-if="selectedSection.type === 'divider'">
              <RangeControl v-model="selectedSection.content.thickness" label="Толщина линии" :min="1" :max="8" suffix="px" />
            </template>

            <template v-else-if="selectedSection.type === 'columns'">
              <div class="layout-preset-grid">
                <button type="button" @click="setColumnsLayout(selectedSection, 'equal')"><span><i></i><i></i></span> 6 / 6</button>
                <button type="button" @click="setColumnsLayout(selectedSection, 'four-eight')"><span class="four-eight"><i></i><i></i></span> 4 / 8</button>
                <button type="button" @click="setColumnsLayout(selectedSection, 'eight-four')"><span class="eight-four"><i></i><i></i></span> 8 / 4</button>
                <button type="button" @click="setColumnsLayout(selectedSection, 'three')"><span class="three"><i></i><i></i><i></i></span> 4 / 4 / 4</button>
              </div>
            </template>

            <p v-else class="inspector-hint">Этот блок автоматически получает данные из выбранного источника.</p>
          </div>

          <div v-else-if="inspectorTab === 'design'" class="inspector-section design-panel">
            <div class="panel-intro-card">
              <span><AppIcon name="palette" :size="22" /></span>
              <div>
                <strong>Визуальный стиль</strong>
                <small>Фон, цвета, форма, анимация и состояние выбранного блока.</small>
              </div>
            </div>

            <section class="design-card">
              <header class="design-card-header">
                <span><AppIcon name="layers" :size="17" /></span>
                <div><strong>Фон блока</strong><small>Готовые безопасные варианты, чтобы не ломать дизайн</small></div>
              </header>
              <div class="background-choice-grid">
                <button
                  v-for="option in backgroundOptions"
                  :key="option.value"
                  type="button"
                  class="background-choice"
                  :class="[`is-${option.value}`, { active: selectedSection.background === option.value }]"
                  @click="selectedSection.background = option.value"
                >
                  <span
                    class="background-choice-preview"
                    :style="option.value === 'custom' ? { background: selectedSection.customBackground || '#7c5cff' } : null"
                  ></span>
                  <span>{{ option.label }}</span>
                  <i><AppIcon name="check" :size="11" /></i>
                </button>
              </div>
              <ColorControl v-if="selectedSection.background === 'custom'" v-model="selectedSection.customBackground" label="Свой фон" wide />
            </section>

            <section class="design-card">
              <header class="design-card-header">
                <span><AppIcon name="palette" :size="17" /></span>
                <div><strong>Цвета</strong><small>Можно оставить пустым, тогда сработает тема шаблона</small></div>
              </header>
              <div class="color-grid">
                <ColorControl v-model="selectedSection.textColor" label="Текст" allow-empty />
                <ColorControl v-model="selectedSection.borderColor" label="Рамка" allow-empty />
              </div>
            </section>

            <section class="design-card">
              <header class="design-card-header">
                <span><AppIcon name="settings" :size="17" /></span>
                <div><strong>Форма и расстояния</strong><small>Скругление, внутренние и внешние отступы</small></div>
              </header>
              <RangeControl v-model="selectedSection.radius" label="Скругление" :min="0" :max="48" suffix="px" />
              <RangeControl v-model="selectedSection.padding" label="Внутренний отступ" :min="0" :max="72" suffix="px" />
              <div class="two-controls">
                <RangeControl v-model="selectedSection.marginTop" label="Сверху" :min="0" :max="80" suffix="px" compact />
                <RangeControl v-model="selectedSection.marginBottom" label="Снизу" :min="0" :max="80" suffix="px" compact />
              </div>
            </section>

            <section class="design-card">
              <header class="design-card-header">
                <span><AppIcon name="alignLeft" :size="17" /></span>
                <div><strong>Композиция</strong><small>Выравнивание и анимация появления</small></div>
              </header>
              <div class="alignment-selector">
                <button type="button" :class="{ active: selectedSection.align === 'left' }" @click="selectedSection.align = 'left'"><AppIcon name="alignLeft" /><span>Слева</span></button>
                <button type="button" :class="{ active: selectedSection.align === 'center' }" @click="selectedSection.align = 'center'"><AppIcon name="alignCenter" /><span>Центр</span></button>
                <button type="button" :class="{ active: selectedSection.align === 'right' }" @click="selectedSection.align = 'right'"><AppIcon name="alignRight" /><span>Справа</span></button>
              </div>
              <label class="control-field design-select-field">
                <span>Анимация появления</span>
                <select v-model="selectedSection.animation">
                  <option v-for="option in animationOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                </select>
              </label>
            </section>

            <section class="design-card">
              <header class="design-card-header">
                <span><AppIcon name="eye" :size="17" /></span>
                <div><strong>Состояние</strong><small>Видимость и защита от случайного редактирования</small></div>
              </header>
              <label class="toggle-row modern-toggle"><span><strong>Показывать заголовок</strong><small>Название секции внутри портфолио</small></span><input v-model="selectedSection.showTitle" type="checkbox" /></label>
              <label class="toggle-row modern-toggle"><span><strong>Видимый блок</strong><small>Скрытые блоки не попадают в PDF</small></span><input v-model="selectedSection.visible" type="checkbox" /></label>
              <label class="toggle-row modern-toggle"><span><strong>Заблокировать</strong><small>Нельзя случайно перетащить</small></span><input v-model="selectedSection.locked" type="checkbox" /></label>
            </section>
          </div>

          <div v-else class="inspector-section responsive-panel">
            <div class="panel-intro-card responsive-intro">
              <span><AppIcon name="desktop" :size="22" /></span>
              <div>
                <strong>Адаптивность блока</strong>
                <small>Отдельная ширина и видимость для Desktop, Tablet и Mobile.</small>
              </div>
            </div>

            <section v-for="device in devices" :key="device.value" class="responsive-card responsive-card-modern">
              <div class="responsive-title">
                <span><AppIcon :name="device.value" :size="18" /></span>
                <div>
                  <strong>{{ device.label }}</strong>
                  <small>{{ device.width }}px preview</small>
                </div>
              </div>
              <div class="responsive-width-grid">
                <button
                  v-for="option in widthOptions"
                  :key="option.value"
                  type="button"
                  :class="{ active: getSpanForDevice(selectedSection, device.value) === option.value }"
                  @click="setSpanForDevice(selectedSection, device.value, option.value)"
                >
                  <span class="width-preview"><i :style="{ width: option.label }"></i></span>
                  <b>{{ option.label }}</b>
                </button>
              </div>
              <label class="toggle-row modern-toggle compact-toggle">
                <span><strong>Скрыть на {{ device.label.toLowerCase() }}</strong><small>Блок будет отсутствовать в этом режиме</small></span>
                <input v-model="selectedSection[hideKey(device.value)]" type="checkbox" />
              </label>
            </section>
          </div>

          <div class="inspector-bottom-actions">
            <button type="button" @click="copyBlock(selectedSection.id)"><AppIcon name="copy" :size="17" /> Дублировать</button>
            <button type="button" class="danger" @click="removeBlock(selectedSection.id)"><AppIcon name="trash" :size="17" /> Удалить</button>
          </div>
        </div>

        <div v-else class="empty-inspector">
          <span><AppIcon name="blocks" :size="26" /></span>
          <strong>Выберите блок</strong>
          <p>Нажмите на секцию на холсте, чтобы изменить её контент и оформление.</p>
          <button type="button" @click="inspectorMode = 'page'">Настройки страницы</button>
        </div>
      </aside>
    </div>

    <input ref="importInput" class="hidden-input" type="file" accept="application/json,.json" @change="importLayout" />
    <input ref="backgroundInput" class="hidden-input" type="file" accept="image/*" @change="uploadBackground" />
    <input ref="blockImageInput" class="hidden-input" type="file" accept="image/*" @change="uploadBlockImage" />

    <Transition name="fade">
      <div v-if="showValidation" class="modal-backdrop" @click.self="showValidation = false">
        <section class="validation-modal" role="dialog" aria-modal="true" aria-labelledby="validation-title">
          <header>
            <span :class="{ success: !validationIssues.length }"><AppIcon :name="validationIssues.length ? 'warning' : 'check'" :size="24" /></span>
            <div>
              <h3 id="validation-title">Проверка шаблона</h3>
              <p>{{ validationIssues.length ? 'Перед экспортом стоит исправить несколько моментов.' : 'Шаблон готов к предпросмотру и экспорту.' }}</p>
            </div>
            <button type="button" @click="showValidation = false"><AppIcon name="close" /></button>
          </header>
          <ul v-if="validationIssues.length">
            <li v-for="issue in validationIssues" :key="issue"><AppIcon name="warning" :size="17" /> {{ issue }}</li>
          </ul>
          <div v-else class="validation-success">
            <AppIcon name="spark" :size="30" />
            <strong>Всё выглядит отлично</strong>
            <span>Все обязательные элементы заполнены.</span>
          </div>
          <footer>
            <button type="button" class="ghost" @click="showValidation = false">Закрыть</button>
            <button type="button" class="primary" @click="showValidation = false; isPreviewMode = true">Открыть предпросмотр</button>
          </footer>
        </section>
      </div>
    </Transition>

    <Transition name="toast">
      <div v-if="toastMessage" class="editor-toast"><AppIcon name="check" :size="17" /> {{ toastMessage }}</div>
    </Transition>
  </section>
</template>

<script setup>
import { computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import TemplateCustom from '@/components/PortfolioTemplates/TemplateCustom.vue'
import {
  BLOCK_CATEGORIES,
  CUSTOM_TEMPLATE_BLOCKS,
  CUSTOM_TEMPLATE_PRESETS,
  DEVICE_MODES,
  FONT_OPTIONS,
  SECTION_ANIMATION_OPTIONS,
  SECTION_BACKGROUND_OPTIONS,
  SECTION_WIDTH_OPTIONS,
  THEME_OPTIONS,
  duplicateSection,
  getDefaultCustomTemplate,
  loadCustomTemplate,
  loadCustomTemplateVersions,
  makePresetSections,
  makeSection,
  normalizeTemplate,
  saveCustomTemplate,
  saveCustomTemplateVersion,
  validateCustomTemplate
} from '@/services/customTemplateStorage'

const DropSlot = defineComponent({
  props: {
    containerKey: { type: String, required: true },
    index: { type: Number, required: true },
    activeKey: { type: String, default: '' },
    compact: { type: Boolean, default: false }
  },
  emits: ['drag-enter', 'drop-block'],
  setup(props, { emit }) {
    const key = computed(() => `${props.containerKey}::${props.index}`)
    return () => h('div', {
      class: ['drop-slot', { active: props.activeKey === key.value, compact: props.compact }],
      onDragover: (event) => event.preventDefault(),
      onDragenter: (event) => {
        event.preventDefault()
        emit('drag-enter', props.containerKey, props.index)
      },
      onDrop: (event) => {
        event.preventDefault()
        event.stopPropagation()
        emit('drop-block', props.containerKey, props.index)
      }
    }, [h('span', [h(AppIcon, { name: 'plus', size: 14 }), 'Вставить сюда'])])
  }
})

const InspectorGroup = defineComponent({
  props: {
    title: { type: String, required: true },
    icon: { type: String, default: 'settings' },
    open: { type: Boolean, default: true }
  },
  emits: ['toggle'],
  setup(props, { emit, slots }) {
    return () => h('section', { class: 'inspector-group' }, [
      h('button', { class: 'inspector-group-title', type: 'button', onClick: () => emit('toggle') }, [
        h('span', [h(AppIcon, { name: props.icon, size: 18 }), props.title]),
        h(AppIcon, { name: 'chevronDown', size: 17, class: props.open ? 'rotated' : '' })
      ]),
      props.open ? h('div', { class: 'inspector-group-body' }, slots.default?.()) : null
    ])
  }
})

const ColorControl = defineComponent({
  props: {
    modelValue: { type: String, default: '' },
    label: { type: String, required: true },
    wide: { type: Boolean, default: false },
    allowEmpty: { type: Boolean, default: false }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const fallback = computed(() => props.modelValue || '#7c5cff')
    return () => h('label', { class: ['color-control', { wide: props.wide }] }, [
      h('span', props.label),
      h('div', [
        h('input', {
          type: 'color',
          value: fallback.value,
          onInput: (event) => emit('update:modelValue', event.target.value)
        }),
        h('input', {
          type: 'text',
          value: props.modelValue,
          placeholder: props.allowEmpty ? 'Авто' : '#000000',
          onInput: (event) => emit('update:modelValue', event.target.value)
        }),
        props.allowEmpty && props.modelValue
          ? h('button', { type: 'button', title: 'Сбросить', onClick: () => emit('update:modelValue', '') }, [h(AppIcon, { name: 'close', size: 13 })])
          : null
      ])
    ])
  }
})

const RangeControl = defineComponent({
  props: {
    modelValue: { type: Number, default: 0 },
    label: { type: String, required: true },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    suffix: { type: String, default: '' },
    compact: { type: Boolean, default: false }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => h('label', { class: ['range-control', { compact: props.compact }] }, [
      h('span', [h('span', props.label), h('strong', `${props.modelValue}${props.suffix}`)]),
      h('input', {
        type: 'range', min: props.min, max: props.max, step: props.step, value: props.modelValue,
        onInput: (event) => emit('update:modelValue', Number(event.target.value))
      })
    ])
  }
})

const props = defineProps({
  githubData: { type: Object, default: () => ({}) },
  aiAnalysis: { type: Array, default: () => [] },
  initialLayout: { type: Object, default: null }
})

const emit = defineEmits(['update:layout'])

const devices = DEVICE_MODES
const blocksLibrary = CUSTOM_TEMPLATE_BLOCKS
const categories = BLOCK_CATEGORIES
const presets = CUSTOM_TEMPLATE_PRESETS
const widthOptions = SECTION_WIDTH_OPTIONS
const themeOptions = THEME_OPTIONS
const fontOptions = FONT_OPTIONS
const backgroundOptions = SECTION_BACKGROUND_OPTIONS
const animationOptions = SECTION_ANIMATION_OPTIONS

const layout = reactive(normalizeTemplate(props.initialLayout || loadCustomTemplate()))
const selectedId = ref(layout.sections?.[0]?.id || null)
const activeDevice = ref('desktop')
const leftTab = ref('blocks')
const activeCategory = ref('all')
const blockSearch = ref('')
const inspectorMode = ref('block')
const inspectorTab = ref('content')
const isPreviewMode = ref(false)
const stageScale = ref(85)
const dragPayload = ref(null)
const dropTargetKey = ref('')
const saveStatus = ref('saved')
const toastMessage = ref('')
const showValidation = ref(false)
const importInput = ref(null)
const backgroundInput = ref(null)
const blockImageInput = ref(null)
const templateVersions = ref(loadCustomTemplateVersions())
const clipboardBlock = ref(null)
const history = ref([])
const historyIndex = ref(-1)
const restoringHistory = ref(false)
const openGroups = reactive({ main: true, colors: true, background: true, grid: true })
let saveTimer = null
let historyTimer = null
let toastTimer = null

const categoryNames = {
  profile: 'Профиль', github: 'GitHub', resume: 'Резюме', contact: 'Контакты', basic: 'Базовый блок', layout: 'Сетка'
}

const dynamicBlockTypes = ['summary', 'languages', 'projects', 'featuredProject', 'ai']

const blockMeta = (type) => {
  const block = blocksLibrary.find((item) => item.type === type)
  return { ...(block || { type, icon: 'blocks', label: 'Блок', category: 'basic' }), categoryLabel: categoryNames[block?.category] || 'Блок' }
}

const filteredBlocks = computed(() => {
  const query = blockSearch.value.toLocaleLowerCase('ru-RU')
  return blocksLibrary.filter((block) => {
    const matchesCategory = activeCategory.value === 'all' || block.category === activeCategory.value
    const matchesQuery = !query || `${block.label} ${block.description}`.toLocaleLowerCase('ru-RU').includes(query)
    return matchesCategory && matchesQuery
  })
})

const findSection = (id) => {
  for (let index = 0; index < layout.sections.length; index += 1) {
    const section = layout.sections[index]
    if (section.id === id) return { section, containerKey: 'root', index, parent: null }
    if (section.type === 'columns') {
      for (const column of section.columns || []) {
        const childIndex = (column.blocks || []).findIndex((child) => child.id === id)
        if (childIndex !== -1) {
          return {
            section: column.blocks[childIndex],
            containerKey: columnContainerKey(section.id, column.id),
            index: childIndex,
            parent: section,
            column
          }
        }
      }
    }
  }
  return null
}

const selectedRecord = computed(() => findSection(selectedId.value))
const selectedSection = computed(() => selectedRecord.value?.section || null)
const validationIssues = computed(() => validateCustomTemplate(layout, props.githubData))
const canUndo = computed(() => historyIndex.value > 0)
const canRedo = computed(() => historyIndex.value >= 0 && historyIndex.value < history.value.length - 1)

const saveStatusText = computed(() => ({ saving: 'Сохраняем изменения…', saved: 'Все изменения сохранены', error: 'Ошибка сохранения' }[saveStatus.value]))

const deviceWidth = computed(() => devices.find((item) => item.value === activeDevice.value)?.width || 1180)
const deviceFrameStyle = computed(() => ({
  width: `${deviceWidth.value}px`,
  transform: `scale(${stageScale.value / 100})`,
  transformOrigin: 'top center',
  marginBottom: `${Math.max(0, deviceWidth.value * (1 - stageScale.value / 100) * 0.15)}px`
}))

const fontMap = {
  manrope: "'Manrope', 'Inter', sans-serif",
  space: "'Space Grotesk', 'Manrope', sans-serif",
  inter: "'Inter', 'Manrope', sans-serif",
  serif: "'Cormorant Garamond', Georgia, serif"
}

const pageBackground = computed(() => {
  if (layout.pageBackgroundType === 'solid') return layout.pageBackgroundColor
  if (layout.pageBackgroundType === 'image' && layout.backgroundImage) {
    return `linear-gradient(rgba(4,5,10,${layout.backgroundOverlay / 100}), rgba(4,5,10,${layout.backgroundOverlay / 100})), url("${layout.backgroundImage}") center / cover fixed`
  }
  return `linear-gradient(${layout.pageGradientAngle}deg, ${layout.pageGradientStart}, ${layout.pageGradientEnd})`
})

const editorPageStyle = computed(() => ({
  '--builder-accent': layout.accentColor,
  '--builder-surface': layout.surfaceColor,
  '--builder-text': layout.textColor,
  '--builder-muted': layout.mutedColor,
  '--builder-radius': `${layout.cornerRadius}px`,
  '--builder-font': fontMap[layout.fontFamily] || fontMap.manrope,
  background: pageBackground.value,
  fontFamily: fontMap[layout.fontFamily] || fontMap.manrope
}))

const canvasGridStyle = computed(() => ({ '--grid-gap': `${layout.sectionGap}px` }))

const serializeLayout = () => {
  const copy = JSON.parse(JSON.stringify(layout))
  delete copy.updatedAt
  return JSON.stringify(copy)
}

const syncLayoutObject = (source) => {
  Object.keys(layout).forEach((key) => delete layout[key])
  Object.assign(layout, normalizeTemplate(source))
  if (!findSection(selectedId.value)) selectedId.value = layout.sections?.[0]?.id || null
}

const pushHistory = () => {
  if (restoringHistory.value) return
  const snapshot = serializeLayout()
  if (snapshot === history.value[historyIndex.value]) return
  history.value = history.value.slice(0, historyIndex.value + 1)
  history.value.push(snapshot)
  if (history.value.length > 80) history.value.shift()
  historyIndex.value = history.value.length - 1
}

const flushHistory = () => {
  if (historyTimer) clearTimeout(historyTimer)
  historyTimer = null
  pushHistory()
}

const scheduleSave = () => {
  saveStatus.value = 'saving'
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      const saved = saveCustomTemplate(JSON.parse(JSON.stringify(layout)))
      emit('update:layout', saved)
      saveStatus.value = 'saved'
    } catch (_) {
      saveStatus.value = 'error'
    }
  }, 240)
}

const showToast = (message) => {
  toastMessage.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastMessage.value = '' }, 2400)
}

watch(layout, () => {
  scheduleSave()
  if (historyTimer) clearTimeout(historyTimer)
  historyTimer = setTimeout(pushHistory, 320)
}, { deep: true })


watch(
  () => props.initialLayout,
  async (incoming) => {
    if (!incoming) return
    const normalized = normalizeTemplate(incoming)
    const incomingCopy = JSON.parse(JSON.stringify(normalized))
    delete incomingCopy.updatedAt
    if (JSON.stringify(incomingCopy) === serializeLayout()) return

    restoringHistory.value = true
    syncLayoutObject(normalized)
    history.value = [serializeLayout()]
    historyIndex.value = 0
    await nextTick()
    restoringHistory.value = false
  },
  { deep: true }
)

const undo = async () => {
  flushHistory()
  if (!canUndo.value) return
  restoringHistory.value = true
  historyIndex.value -= 1
  syncLayoutObject(JSON.parse(history.value[historyIndex.value]))
  await nextTick()
  restoringHistory.value = false
  scheduleSave()
}

const redo = async () => {
  flushHistory()
  if (!canRedo.value) return
  restoringHistory.value = true
  historyIndex.value += 1
  syncLayoutObject(JSON.parse(history.value[historyIndex.value]))
  await nextTick()
  restoringHistory.value = false
  scheduleSave()
}

const columnContainerKey = (sectionId, columnId) => `column:${sectionId}:${columnId}`

const resolveContainer = (key) => {
  if (key === 'root') return layout.sections
  const [, sectionId, columnId] = key.split(':')
  const parent = layout.sections.find((item) => item.id === sectionId && item.type === 'columns')
  const column = parent?.columns?.find((item) => item.id === columnId)
  return column?.blocks || null
}

const selectSection = (id) => {
  selectedId.value = id
  inspectorMode.value = 'block'
}

const addSection = (type, containerKey = 'root', index = null) => {
  const container = resolveContainer(containerKey)
  if (!container) return
  const section = makeSection(type, container.length)
  const targetIndex = index === null ? container.length : Math.max(0, Math.min(index, container.length))
  container.splice(targetIndex, 0, section)
  selectedId.value = section.id
  inspectorMode.value = 'block'
  inspectorTab.value = 'content'
  showToast('Блок добавлен')
}

const startLibraryDrag = (type, event) => {
  dragPayload.value = { source: 'library', type }
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('text/plain', type)
}

const startBlockDrag = (containerKey, index, section, event) => {
  if (section.locked) {
    event.preventDefault()
    return
  }
  dragPayload.value = { source: 'canvas', containerKey, index, id: section.id }
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', section.id)
  selectedId.value = section.id
}

const setDropTarget = (containerKey, index) => {
  dropTargetKey.value = `${containerKey}::${index}`
}

const dropToContainer = (containerKey, index) => {
  const payload = dragPayload.value
  const target = resolveContainer(containerKey)
  if (!payload || !target) return

  if (payload.source === 'library') {
    addSection(payload.type, containerKey, index)
    finishDrag()
    return
  }

  const source = resolveContainer(payload.containerKey)
  if (!source) return
  const sourceIndex = source.findIndex((item) => item.id === payload.id)
  if (sourceIndex < 0) return
  const [section] = source.splice(sourceIndex, 1)
  let targetIndex = index
  if (source === target && sourceIndex < targetIndex) targetIndex -= 1
  target.splice(Math.max(0, Math.min(targetIndex, target.length)), 0, section)
  selectedId.value = section.id
  finishDrag()
  showToast('Блок перемещён')
}

const finishDrag = () => {
  dragPayload.value = null
  dropTargetKey.value = ''
}

const removeBlock = (id) => {
  const record = findSection(id)
  if (!record || record.section.locked) {
    if (record?.section.locked) showToast('Сначала разблокируйте блок')
    return
  }
  const container = resolveContainer(record.containerKey)
  container.splice(record.index, 1)
  selectedId.value = layout.sections[0]?.id || null
  showToast('Блок удалён')
}

const copyBlock = (id) => {
  const record = findSection(id)
  if (!record) return
  const container = resolveContainer(record.containerKey)
  const copy = duplicateSection(record.section)
  container.splice(record.index + 1, 0, copy)
  selectedId.value = copy.id
  clipboardBlock.value = duplicateSection(record.section)
  showToast('Блок продублирован')
}

const toggleLock = (section) => {
  section.locked = !section.locked
  showToast(section.locked ? 'Блок заблокирован' : 'Блок разблокирован')
}

const moveSelected = (direction) => {
  const record = selectedRecord.value
  if (!record || record.section.locked) return
  const container = resolveContainer(record.containerKey)
  const targetIndex = record.index + direction
  if (targetIndex < 0 || targetIndex >= container.length) return
  const [section] = container.splice(record.index, 1)
  container.splice(targetIndex, 0, section)
}

const getSpanForDevice = (section, device) => {
  if (device === 'tablet') return section.tabletSpan
  if (device === 'mobile') return section.mobileSpan
  return section.span
}
const setSpanForDevice = (section, device, value) => {
  if (device === 'tablet') section.tabletSpan = value
  else if (device === 'mobile') section.mobileSpan = value
  else section.span = value
}
const getDeviceSpan = (section) => getSpanForDevice(section, activeDevice.value)
const setDeviceSpan = (section, value) => setSpanForDevice(section, activeDevice.value, value)
const hideKey = (device) => ({ desktop: 'hideDesktop', tablet: 'hideTablet', mobile: 'hideMobile' }[device])

const resizeSelected = (direction) => {
  const section = selectedSection.value
  if (!section || section.locked) return
  const current = getDeviceSpan(section)
  const values = widthOptions.map((item) => item.value)
  const index = values.indexOf(current)
  const next = values[Math.max(0, Math.min(values.length - 1, index + direction))]
  setDeviceSpan(section, next)
}

const spanLabel = (span) => widthOptions.find((item) => item.value === Number(span))?.label || `${Math.round((Number(span) / 12) * 100)}%`

const blockCardClasses = (section) => ({
  selected: selectedId.value === section.id,
  hidden: section.visible === false,
  locked: section.locked,
  [`background-${section.background}`]: true,
  [`align-${section.align}`]: true,
  [`type-${section.type}`]: true
})

const blockCardStyle = (section) => ({
  '--block-span': getDeviceSpan(section),
  '--block-radius': `${section.radius}px`,
  '--block-padding': `${Math.max(12, section.padding * 0.62)}px`,
  '--block-margin-top': `${section.marginTop}px`,
  '--block-margin-bottom': `${section.marginBottom}px`,
  '--block-custom-bg': section.customBackground,
  '--block-text': section.textColor || layout.textColor,
  '--block-border': section.borderColor || 'transparent'
})

const previewText = (section) => {
  const content = section.content || {}
  const values = {
    hero: content.headline,
    about: content.text,
    summary: 'Репозитории, звёзды, форки и активность профиля',
    languages: 'JavaScript · Vue · CSS · Node.js',
    projects: `${props.githubData?.repos?.length || 3} проекта из GitHub`,
    featuredProject: content.description,
    ai: `${props.aiAnalysis?.length || 0} результатов автоматического анализа`,
    skills: (content.items || []).join(' · '),
    experience: content.items?.[0]?.description,
    education: content.items?.[0]?.description,
    contacts: content.text,
    socials: 'GitHub · Telegram · LinkedIn · Website',
    text: content.text,
    image: content.caption || 'Изображение с адаптивным кадрированием',
    quote: content.text,
    divider: 'Визуальное разделение секций',
    spacer: `${content.height || 72}px свободного пространства`
  }
  return values[section.type] || blockMeta(section.type).description
}

const updateEditable = (event, field) => {
  const value = event.currentTarget.textContent.trim()
  if (value) layout[field] = value
  else event.currentTarget.textContent = layout[field]
}

const updateBlockTitle = (section, event) => {
  const value = event.currentTarget.textContent.trim()
  if (value) section.title = value
  else event.currentTarget.textContent = section.title
}

const updateSkills = (event) => {
  selectedSection.value.content.items = event.target.value.split(',').map((item) => item.trim()).filter(Boolean)
}

const setColumnsLayout = (section, preset) => {
  if (!section || section.type !== 'columns') return
  const existingBlocks = (section.columns || []).flatMap((column) => column.blocks || [])
  const configs = {
    equal: [6, 6],
    'four-eight': [4, 8],
    'eight-four': [8, 4],
    three: [4, 4, 4]
  }
  const spans = configs[preset] || [6, 6]
  const nextColumns = spans.map((span, index) => ({
    id: section.columns?.[index]?.id || `column-${Date.now()}-${index}`,
    span,
    blocks: section.columns?.[index]?.blocks || []
  }))
  if (existingBlocks.length && nextColumns.every((column) => !column.blocks.length)) {
    existingBlocks.forEach((block, index) => nextColumns[index % nextColumns.length].blocks.push(block))
  } else if (section.columns?.length > nextColumns.length) {
    section.columns.slice(nextColumns.length).flatMap((column) => column.blocks || []).forEach((block) => nextColumns[nextColumns.length - 1].blocks.push(block))
  }
  section.columns = nextColumns
}

const applyPreset = (presetId, replace) => {
  const sections = makePresetSections(presetId)
  if (replace) layout.sections.splice(0, layout.sections.length, ...sections)
  else layout.sections.push(...sections)
  selectedId.value = sections[0]?.id || null
  showToast(replace ? 'Шаблон заменён пресетом' : 'Пресет добавлен')
}

const togglePreview = () => {
  isPreviewMode.value = !isPreviewMode.value
  if (isPreviewMode.value) inspectorMode.value = 'page'
}

const saveLayoutVersion = () => {
  flushHistory()
  templateVersions.value = saveCustomTemplateVersion(JSON.parse(JSON.stringify(layout)))
  emit('update:layout', saveCustomTemplate(JSON.parse(JSON.stringify(layout))))
  showToast('Версия шаблона сохранена')
}

const resetLayout = () => {
  if (!window.confirm('Сбросить кастомный шаблон и вернуть стартовую композицию?')) return
  syncLayoutObject(getDefaultCustomTemplate())
  selectedId.value = layout.sections[0]?.id || null
  showToast('Шаблон сброшен')
}

const triggerImport = () => importInput.value?.click()
const triggerBackgroundUpload = () => backgroundInput.value?.click()
const triggerBlockImageUpload = () => blockImageInput.value?.click()

const exportLayout = () => {
  const blob = new Blob([JSON.stringify(normalizeTemplate(layout), null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${(layout.name || 'devfolio-template').replace(/[^a-zа-я0-9_-]+/gi, '-').toLowerCase()}.json`
  link.click()
  URL.revokeObjectURL(url)
  showToast('JSON-шаблон экспортирован')
}

const importLayout = async (event) => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  try {
    const text = await file.text()
    syncLayoutObject(JSON.parse(text))
    selectedId.value = layout.sections[0]?.id || null
    showToast('Шаблон импортирован')
  } catch (_) {
    window.alert('Не удалось импортировать файл. Проверьте формат JSON.')
  }
}

const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  if (file.size > 3 * 1024 * 1024) {
    reject(new Error('too-large'))
    return
  }
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(file)
})

const uploadBackground = async (event) => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  try {
    layout.backgroundImage = await fileToDataUrl(file)
    layout.pageBackgroundType = 'image'
    showToast('Фон загружен')
  } catch (_) {
    window.alert('Изображение должно быть меньше 3 МБ.')
  }
}

const uploadBlockImage = async (event) => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file || !selectedSection.value) return
  try {
    selectedSection.value.content.imageUrl = await fileToDataUrl(file)
    showToast('Изображение добавлено')
  } catch (_) {
    window.alert('Изображение должно быть меньше 3 МБ.')
  }
}

const isEditableTarget = (target) => target?.matches?.('input, textarea, select, [contenteditable="true"]')

const handleKeyboard = (event) => {
  const modifier = event.ctrlKey || event.metaKey
  const editable = isEditableTarget(event.target)

  if (modifier && !editable && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    event.shiftKey ? redo() : undo()
    return
  }
  if (modifier && !editable && event.key.toLowerCase() === 'y') {
    event.preventDefault()
    redo()
    return
  }
  if (modifier && !editable && event.key.toLowerCase() === 'c' && selectedSection.value) {
    event.preventDefault()
    clipboardBlock.value = duplicateSection(selectedSection.value)
    showToast('Блок скопирован')
    return
  }
  if (modifier && !editable && event.key.toLowerCase() === 'v' && clipboardBlock.value) {
    event.preventDefault()
    const record = selectedRecord.value
    const container = resolveContainer(record?.containerKey || 'root')
    const copy = duplicateSection(clipboardBlock.value)
    container.splice((record?.index ?? container.length - 1) + 1, 0, copy)
    selectedId.value = copy.id
    showToast('Блок вставлен')
    return
  }
  if (!editable && (event.key === 'Delete' || event.key === 'Backspace') && selectedSection.value) {
    event.preventDefault()
    removeBlock(selectedSection.value.id)
    return
  }
  if (!editable && event.altKey && event.key === 'ArrowUp') {
    event.preventDefault(); moveSelected(-1); return
  }
  if (!editable && event.altKey && event.key === 'ArrowDown') {
    event.preventDefault(); moveSelected(1); return
  }
  if (!editable && event.altKey && event.key === 'ArrowLeft') {
    event.preventDefault(); resizeSelected(-1); return
  }
  if (!editable && event.altKey && event.key === 'ArrowRight') {
    event.preventDefault(); resizeSelected(1)
  }
}

onMounted(() => {
  history.value = [serializeLayout()]
  historyIndex.value = 0
  emit('update:layout', saveCustomTemplate(JSON.parse(JSON.stringify(layout))))
  document.addEventListener('keydown', handleKeyboard)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyboard)
  if (saveTimer) clearTimeout(saveTimer)
  if (historyTimer) clearTimeout(historyTimer)
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<style scoped>
.visual-builder {
  --editor-bg: #090a10;
  --editor-panel: #11131b;
  --editor-panel-2: #171a24;
  --editor-border: rgba(255, 255, 255, 0.09);
  --editor-muted: #8e94a8;
  --editor-text: #f7f8fc;
  --editor-accent: #7c5cff;
  position: relative;
  z-index: 3;
  width: 100%;
  min-height: 820px;
  margin-bottom: 28px;
  border: 1px solid var(--editor-border);
  border-radius: 24px;
  overflow: hidden;
  color: var(--editor-text);
  background: var(--editor-bg);
  box-shadow: 0 34px 90px rgba(0, 0, 0, 0.42);
  font-family: var(--font-ui, 'Manrope', sans-serif);
  text-align: left;
}

button,
input,
textarea,
select {
  font: inherit;
}

button {
  color: inherit;
}

.editor-topbar {
  min-height: 70px;
  display: grid;
  grid-template-columns: minmax(220px, 1fr) auto auto minmax(300px, 1fr);
  align-items: center;
  gap: 18px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--editor-border);
  background: rgba(13, 15, 22, 0.96);
  backdrop-filter: blur(20px);
}

.editor-brand,
.history-controls,
.device-switcher,
.topbar-actions,
.stage-toolbar > div,
.stage-toolbar-actions,
.editor-brand > div:last-child {
  display: flex;
  align-items: center;
}

.editor-brand {
  gap: 11px;
}

.brand-mark {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(145deg, #8d70ff, #5e3de7);
  box-shadow: 0 10px 28px rgba(124, 92, 255, 0.35);
}

.brand-mark span {
  position: absolute;
  width: 15px;
  height: 11px;
  border: 1.8px solid rgba(255, 255, 255, 0.95);
  border-radius: 3px;
}

.brand-mark span:first-child { top: 10px; left: 9px; }
.brand-mark span:last-child { right: 8px; bottom: 9px; background: rgba(255,255,255,.14); }

.editor-brand > div:last-child {
  align-items: flex-start;
  flex-direction: column;
  line-height: 1.1;
}

.editor-brand strong { font-family: var(--font-display, 'Space Grotesk', sans-serif); font-size: .95rem; letter-spacing: -.02em; }
.editor-brand small { margin-top: 4px; color: var(--editor-muted); font-size: .68rem; }

.history-controls { justify-content: center; gap: 5px; }
.history-caption { min-width: 40px; color: #73798c; font-size: .68rem; text-align: center; }

.icon-button,
.stage-toolbar-actions button,
.inspector-heading > button,
.validation-modal header > button {
  display: inline-grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid transparent;
  border-radius: 10px;
  color: #b9becd;
  background: transparent;
  cursor: pointer;
  transition: .18s ease;
}

.icon-button:hover:not(:disabled),
.stage-toolbar-actions button:hover,
.inspector-heading > button:hover {
  border-color: var(--editor-border);
  color: #fff;
  background: rgba(255,255,255,.06);
}

.icon-button:disabled { opacity: .28; cursor: not-allowed; }

.device-switcher {
  justify-self: center;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--editor-border);
  border-radius: 12px;
  background: rgba(255,255,255,.025);
}

.device-switcher button {
  height: 34px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 0;
  border-radius: 8px;
  padding: 0 10px;
  color: #83899c;
  background: transparent;
  cursor: pointer;
}

.device-switcher button span { font-size: .72rem; }
.device-switcher button.active { color: #fff; background: #262936; box-shadow: inset 0 0 0 1px rgba(255,255,255,.06); }
.device-switcher button.active :deep(svg) { color: #a994ff; }

.topbar-actions { justify-content: flex-end; gap: 6px; }

.toolbar-button {
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 0 13px;
  color: #c8ccda;
  background: transparent;
  cursor: pointer;
  transition: .18s ease;
}

.toolbar-button span { font-size: .74rem; font-weight: 750; }
.toolbar-button.subtle { border-color: var(--editor-border); background: rgba(255,255,255,.025); }
.toolbar-button.subtle:hover { background: rgba(255,255,255,.07); }
.toolbar-button.primary { color: #fff; background: linear-gradient(135deg, #825fff, #6844ef); box-shadow: 0 10px 25px rgba(106, 70, 239, .3); }
.toolbar-button.primary:hover { transform: translateY(-1px); box-shadow: 0 13px 30px rgba(106,70,239,.42); }

.editor-workspace {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr) 290px;
  min-height: 750px;
}

.editor-sidebar {
  min-width: 0;
  background: var(--editor-panel);
}

.library-sidebar { border-right: 1px solid var(--editor-border); }
.inspector-sidebar { border-left: 1px solid var(--editor-border); }

.sidebar-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 10px;
  border-bottom: 1px solid var(--editor-border);
}

.sidebar-tabs button {
  min-width: 0;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 0;
  border-radius: 9px;
  color: #7f8598;
  background: transparent;
  cursor: pointer;
}

.sidebar-tabs button span { font-size: .66rem; }
.sidebar-tabs button.active { color: #fff; background: #20232e; }
.sidebar-tabs button.active :deep(svg) { color: #9c85ff; }

.sidebar-content {
  height: 688px;
  overflow: auto;
  padding: 14px;
  scrollbar-width: thin;
  scrollbar-color: #343746 transparent;
}

.search-field {
  height: 40px;
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--editor-border);
  border-radius: 10px;
  padding: 0 11px;
  color: #71778a;
  background: #0d0f16;
}

.search-field:focus-within { border-color: rgba(124,92,255,.65); box-shadow: 0 0 0 3px rgba(124,92,255,.1); }
.search-field input { width: 100%; min-width: 0; border: 0; outline: 0; color: #e7e9f1; background: transparent; font-size: .74rem; }
.search-field input::placeholder { color: #62687a; }

.category-chips {
  display: flex;
  gap: 6px;
  margin: 12px 0;
  overflow-x: auto;
  padding-bottom: 3px;
  scrollbar-width: none;
}

.category-chips button {
  flex: 0 0 auto;
  border: 1px solid var(--editor-border);
  border-radius: 999px;
  padding: 5px 9px;
  color: #858b9e;
  background: transparent;
  font-size: .63rem;
  cursor: pointer;
}

.category-chips button.active { border-color: rgba(124,92,255,.45); color: #c8bbff; background: rgba(124,92,255,.12); }

.block-library { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }

.library-card {
  position: relative;
  min-height: 110px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  border: 1px solid var(--editor-border);
  border-radius: 13px;
  padding: 11px;
  background: linear-gradient(145deg, #181b25, #14161f);
  cursor: grab;
  transition: .18s ease;
}

.library-card:hover { border-color: rgba(124,92,255,.48); transform: translateY(-2px); box-shadow: 0 12px 24px rgba(0,0,0,.2); }
.library-card:active { cursor: grabbing; }

.library-icon {
  width: 31px;
  height: 31px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: #a995ff;
  background: rgba(124,92,255,.13);
}

.library-copy strong { display: block; color: #f1f2f7; font-size: .69rem; line-height: 1.2; }
.library-copy p { display: -webkit-box; margin: 5px 0 0; overflow: hidden; color: #747a8d; font-size: .57rem; line-height: 1.4; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.library-add { position: absolute; top: 10px; right: 10px; color: #5f6577; opacity: 0; transition: .18s ease; }
.library-card:hover .library-add { opacity: 1; color: #b7a8ff; }

.sidebar-intro { margin-bottom: 13px; padding: 3px 2px 9px; }
.sidebar-intro strong { color: #f0f2f8; font-size: .8rem; }
.sidebar-intro p { margin: 5px 0 0; color: #747a8d; font-size: .64rem; line-height: 1.5; }

.preset-list { display: grid; align-content: start; gap: 11px; }
.preset-card { border: 1px solid var(--editor-border); border-radius: 14px; padding: 12px; background: #161923; }
.preset-preview { height: 82px; display: grid; grid-template-columns: 44px 1fr; grid-template-rows: repeat(3, 1fr); gap: 6px; margin-bottom: 11px; border-radius: 10px; padding: 10px; background: radial-gradient(circle at 80% 20%, rgba(124,92,255,.22), transparent 42%), #0e1017; }
.preset-preview span { grid-row: 1 / 4; display: grid; place-items: center; border-radius: 9px; color: #a994ff; background: rgba(124,92,255,.14); }
.preset-preview i { border-radius: 5px; background: rgba(255,255,255,.08); }
.preset-card > strong { font-size: .75rem; }
.preset-card > p { margin: 5px 0 11px; color: #777d90; font-size: .62rem; line-height: 1.45; }
.preset-actions { display: flex; gap: 6px; }
.preset-actions button { flex: 1; border: 0; border-radius: 8px; padding: 7px 8px; color: #fff; background: #6f4cf2; font-size: .6rem; cursor: pointer; }
.preset-actions button.ghost { color: #989eb0; background: #20232e; }

.layers-list { padding-left: 10px; padding-right: 10px; }
.layer-row { width: 100%; min-height: 38px; display: grid; grid-template-columns: auto auto minmax(0,1fr) auto; align-items: center; gap: 8px; border: 0; border-radius: 9px; padding: 0 9px; color: #9ca2b4; background: transparent; cursor: pointer; text-align: left; }
.layer-row:hover { background: rgba(255,255,255,.04); }
.layer-row.active { color: #fff; background: rgba(124,92,255,.14); }
.layer-row.muted { opacity: .45; }
.layer-row span { overflow: hidden; font-size: .68rem; text-overflow: ellipsis; white-space: nowrap; }
.layer-row small { color: #5f6577; font-size: .58rem; }
.nested-layers { margin: 2px 0 6px 22px; border-left: 1px solid rgba(255,255,255,.08); padding-left: 7px; }
.column-layer-title { margin: 7px 0 3px 9px; color: #5f6577; font-size: .56rem; text-transform: uppercase; letter-spacing: .08em; }
.layer-row.child { grid-template-columns: auto minmax(0,1fr); min-height: 32px; }

.editor-stage { min-width: 0; display: flex; flex-direction: column; background: #080910; overflow: hidden; }

.stage-toolbar {
  min-height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 0 16px;
  border-bottom: 1px solid var(--editor-border);
  background: #0d0f16;
}

.stage-toolbar > div:first-child { min-width: 0; gap: 7px; }
.status-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 10px rgba(74,222,128,.5); }
.status-dot.saving { background: #fbbf24; box-shadow: 0 0 10px rgba(251,191,36,.5); }
.status-dot.error { background: #fb7185; }
.stage-toolbar strong { font-size: .66rem; color: #c2c6d2; }
.stage-toolbar small { max-width: 180px; overflow: hidden; color: #676d7f; font-size: .6rem; text-overflow: ellipsis; white-space: nowrap; }
.stage-toolbar-actions { gap: 7px; }
.stage-toolbar-actions button { width: auto; min-width: 34px; height: 32px; padding: 0 8px; font-size: .62rem; }
.stage-toolbar-actions input { width: 74px; accent-color: var(--editor-accent); }

.stage-scroll {
  flex: 1;
  height: 650px;
  overflow: auto;
  padding: 34px 32px 80px;
  background:
    radial-gradient(circle at 50% 5%, rgba(124,92,255,.1), transparent 28%),
    linear-gradient(rgba(255,255,255,.022) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.022) 1px, transparent 1px),
    #0a0b12;
  background-size: auto, 24px 24px, 24px 24px, auto;
  scrollbar-width: thin;
  scrollbar-color: #353846 transparent;
}

.device-frame {
  min-height: 620px;
  margin: 0 auto;
  border: 1px solid rgba(255,255,255,.1);
  border-radius: 12px;
  overflow: hidden;
  background: #0f1119;
  box-shadow: 0 28px 70px rgba(0,0,0,.45), 0 0 0 6px rgba(255,255,255,.018);
  transition: width .25s ease, transform .2s ease;
}

.device-mobile .device-frame { border-radius: 28px; box-shadow: 0 28px 70px rgba(0,0,0,.48), 0 0 0 8px #151720; }
.device-tablet .device-frame { border-radius: 20px; box-shadow: 0 28px 70px rgba(0,0,0,.48), 0 0 0 7px #151720; }
.device-frame.previewing { background: transparent; }

.editor-page {
  position: relative;
  min-height: 760px;
  overflow: hidden;
  padding: 28px;
  color: var(--builder-text);
}

.page-ambient { position: absolute; border-radius: 50%; filter: blur(70px); pointer-events: none; opacity: .3; }
.page-ambient.one { width: 320px; height: 320px; top: -160px; right: -90px; background: var(--builder-accent); }
.page-ambient.two { width: 220px; height: 220px; left: -100px; bottom: 10%; background: #2d8cff; opacity: .16; }

.canvas-cover {
  position: relative;
  z-index: 1;
  min-height: 190px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  margin-bottom: 18px;
  border: 1px solid rgba(255,255,255,.11);
  border-radius: var(--builder-radius);
  padding: 28px 32px;
  overflow: hidden;
  background: linear-gradient(125deg, color-mix(in srgb, var(--builder-accent) 75%, #111 25%), rgba(16,17,27,.9));
  box-shadow: 0 22px 55px rgba(0,0,0,.24);
}

.canvas-cover::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 80% 25%, rgba(255,255,255,.18), transparent 30%); pointer-events: none; }
.cover-copy { position: relative; z-index: 1; max-width: 70%; }
.cover-copy > span { display: inline-block; margin-bottom: 14px; color: rgba(255,255,255,.68); font-size: .62rem; font-weight: 800; letter-spacing: .15em; }
.cover-copy h1 { margin: 0; outline: 0; color: #fff; font-family: var(--font-display, 'Space Grotesk', sans-serif); font-size: clamp(1.55rem, 3vw, 2.8rem); line-height: 1.05; letter-spacing: -.045em; }
.cover-copy h1:focus { border-radius: 5px; box-shadow: 0 0 0 2px rgba(255,255,255,.28); }
.cover-copy p { margin: 12px 0 0; color: rgba(255,255,255,.55); font-size: .66rem; }
.cover-orbit { position: relative; z-index: 1; width: 86px; height: 86px; display: grid; place-items: center; flex: 0 0 auto; border: 1px solid rgba(255,255,255,.24); border-radius: 50%; color: #fff; background: rgba(255,255,255,.08); box-shadow: inset 0 0 30px rgba(255,255,255,.08); }
.cover-orbit::before, .cover-orbit::after { content: ''; position: absolute; border: 1px solid rgba(255,255,255,.14); border-radius: 50%; }
.cover-orbit::before { inset: -13px; }
.cover-orbit::after { inset: -28px; }

.canvas-grid { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(12, minmax(0,1fr)); gap: var(--grid-gap); align-items: start; }

.drop-slot {
  grid-column: 1 / -1;
  height: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: calc(var(--grid-gap) * -.5) 0;
  border-radius: 999px;
  transition: .16s ease;
}
.drop-slot span { display: none; align-items: center; gap: 5px; border-radius: 999px; padding: 4px 9px; color: #d6ceff; background: #7250ef; font-size: .56rem; }
.drop-slot.active { height: 30px; margin: -5px 0; border: 1px dashed rgba(153,132,255,.65); background: rgba(124,92,255,.12); }
.drop-slot.active span { display: inline-flex; }
.drop-slot.compact { height: 4px; margin: 1px 0; }
.drop-slot.compact.active { height: 24px; }

.canvas-block {
  position: relative;
  grid-column: span var(--block-span);
  margin-top: var(--block-margin-top);
  margin-bottom: var(--block-margin-bottom);
  border: 1px solid rgba(255,255,255,.11);
  border-radius: var(--block-radius);
  padding: var(--block-padding);
  color: var(--block-text);
  background: color-mix(in srgb, var(--builder-surface) 92%, transparent);
  box-shadow: 0 14px 35px rgba(0,0,0,.18);
  cursor: pointer;
  transition: border-color .18s ease, box-shadow .18s ease, opacity .18s ease, transform .18s ease;
}
.canvas-block:hover { border-color: rgba(153,132,255,.42); }
.canvas-block.selected { border-color: #8e72ff; box-shadow: 0 0 0 2px rgba(124,92,255,.22), 0 18px 42px rgba(0,0,0,.28); }
.canvas-block.hidden { opacity: .42; filter: grayscale(.45); }
.canvas-block.locked { cursor: default; }
.canvas-block.background-transparent { border-color: transparent; background: transparent; box-shadow: none; }
.canvas-block.background-soft { background: color-mix(in srgb, var(--builder-accent) 13%, var(--builder-surface)); }
.canvas-block.background-accent { color: #fff; background: linear-gradient(135deg, var(--builder-accent), color-mix(in srgb, var(--builder-accent) 58%, #05050a)); }
.canvas-block.background-outline { border-color: var(--builder-accent); background: transparent; box-shadow: none; }
.canvas-block.background-custom { background: var(--block-custom-bg); }
.canvas-block[style*="--block-border: #"] { border-color: var(--block-border); }
.canvas-block.align-center { text-align: center; }
.canvas-block.align-right { text-align: right; }

.block-selection-bar {
  position: absolute;
  left: 10px;
  right: 10px;
  top: -19px;
  min-height: 30px;
  display: flex;
  align-items: center;
  gap: 7px;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 9px;
  padding: 3px 5px;
  opacity: 0;
  pointer-events: none;
  color: #d7daE5;
  background: #1e2130;
  box-shadow: 0 8px 20px rgba(0,0,0,.28);
  transform: translateY(5px);
  transition: .16s ease;
}
.canvas-block:hover .block-selection-bar,
.canvas-block.selected .block-selection-bar { opacity: 1; pointer-events: auto; transform: translateY(0); }
.block-selection-bar > span { font-size: .56rem; font-weight: 750; }
.block-selection-bar > small { border-radius: 999px; padding: 2px 6px; color: #ad9dff; background: rgba(124,92,255,.15); font-size: .52rem; }
.drag-trigger { width: 25px; height: 23px; display: grid; place-items: center; border: 0; border-radius: 6px; color: #9298aa; background: transparent; cursor: grab; }
.drag-trigger:disabled { cursor: not-allowed; opacity: .45; }
.block-quick-actions { display: flex; gap: 2px; margin-left: auto; }
.block-quick-actions button { width: 25px; height: 23px; display: grid; place-items: center; border: 0; border-radius: 6px; color: #8f95a8; background: transparent; cursor: pointer; }
.block-quick-actions button:hover { color: #fff; background: rgba(255,255,255,.08); }
.block-quick-actions button:last-child:hover { color: #ff9dac; background: rgba(255,90,115,.1); }

.block-preview { min-height: 96px; display: grid; grid-template-columns: auto minmax(0,1fr); gap: 16px; align-items: center; }
.preview-icon { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 14px; color: #b6a7ff; background: color-mix(in srgb, var(--builder-accent) 15%, transparent); }
.background-accent .preview-icon { color: #fff; background: rgba(255,255,255,.14); }
.preview-content { min-width: 0; }
.preview-kicker { display: block; margin-bottom: 5px; color: var(--builder-accent); font-size: .53rem; font-weight: 850; letter-spacing: .12em; text-transform: uppercase; }
.background-accent .preview-kicker { color: rgba(255,255,255,.65); }
.preview-content h3 { margin: 0; outline: 0; color: inherit; font-family: var(--font-display, 'Space Grotesk', sans-serif); font-size: .95rem; letter-spacing: -.025em; }
.preview-content h3:focus { border-radius: 4px; box-shadow: 0 0 0 2px color-mix(in srgb, var(--builder-accent) 50%, transparent); }
.preview-content p { display: -webkit-box; margin: 7px 0 0; overflow: hidden; color: inherit; opacity: .62; font-size: .62rem; line-height: 1.5; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.preview-metrics { display: grid; grid-template-columns: repeat(3,1fr); gap: 5px; margin-top: 11px; }
.preview-metrics i { height: 5px; border-radius: 999px; background: color-mix(in srgb, var(--builder-accent) 45%, transparent); }
.preview-metrics i:nth-child(2) { width: 72%; }
.preview-metrics i:nth-child(3) { width: 45%; }
.preview-projects { display: grid; grid-template-columns: repeat(3,1fr); gap: 6px; margin-top: 11px; }
.preview-projects i { height: 34px; border: 1px solid rgba(255,255,255,.06); border-radius: 8px; background: rgba(255,255,255,.035); }
.type-divider { min-height: 40px; }
.type-spacer { min-height: 70px; border-style: dashed; background: transparent; box-shadow: none; }

.resize-rail { position: absolute; left: 50%; bottom: -5px; width: 72px; height: 10px; display: flex; align-items: center; justify-content: center; gap: 3px; border-radius: 999px; opacity: 0; background: #262a37; transform: translateX(-50%); transition: .16s ease; }
.canvas-block.selected .resize-rail { opacity: 1; }
.resize-rail button { width: 6px; height: 6px; border: 0; border-radius: 50%; padding: 0; background: #565c6e; cursor: pointer; }
.resize-rail button.active { width: 13px; border-radius: 99px; background: #9b84ff; }

.columns-builder { min-height: 160px; }
.columns-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.columns-heading span { display: block; color: var(--builder-accent); font-size: .52rem; text-transform: uppercase; letter-spacing: .1em; }
.columns-heading strong { display: block; margin-top: 2px; font-size: .78rem; }
.columns-heading button { display: inline-flex; align-items: center; gap: 6px; border: 1px solid rgba(255,255,255,.1); border-radius: 8px; padding: 6px 8px; color: #a9aebe; background: rgba(255,255,255,.035); font-size: .54rem; cursor: pointer; }
.columns-grid { display: grid; grid-template-columns: repeat(12,minmax(0,1fr)); gap: 10px; }
.builder-column { grid-column: span var(--column-span); min-height: 115px; border: 1px dashed rgba(255,255,255,.15); border-radius: 13px; padding: 9px; background: rgba(0,0,0,.12); }
.column-caption { display: flex; align-items: center; justify-content: space-between; margin-bottom: 7px; color: #707689; font-size: .51rem; }
.nested-block { min-height: 50px; display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 8px; border: 1px solid rgba(255,255,255,.08); border-radius: 9px; padding: 7px; background: rgba(255,255,255,.04); cursor: grab; }
.nested-block.selected { border-color: #8064f7; background: rgba(124,92,255,.12); }
.nested-block.hidden { opacity: .42; }
.nested-block > span { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 8px; color: #a995ff; background: rgba(124,92,255,.12); }
.nested-block strong { display: block; overflow: hidden; font-size: .58rem; text-overflow: ellipsis; white-space: nowrap; }
.nested-block small { display: block; max-width: 150px; margin-top: 2px; overflow: hidden; color: #71778a; font-size: .48rem; text-overflow: ellipsis; white-space: nowrap; }
.nested-block > button { width: 24px; height: 24px; display: grid; place-items: center; border: 0; border-radius: 6px; color: #767c8f; background: transparent; cursor: pointer; }
.column-add { width: 100%; display: flex; align-items: center; justify-content: center; gap: 5px; margin-top: 7px; border: 1px dashed rgba(255,255,255,.12); border-radius: 8px; padding: 6px; color: #707689; background: transparent; font-size: .52rem; cursor: pointer; }
.column-add:hover { border-color: rgba(124,92,255,.45); color: #b3a5f9; }

.canvas-add-section { position: relative; z-index: 1; width: 100%; min-height: 58px; display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 18px; border: 1px dashed rgba(255,255,255,.16); border-radius: var(--builder-radius); color: #8f95a7; background: rgba(255,255,255,.025); font-size: .66rem; cursor: pointer; }
.canvas-add-section span { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; color: #fff; background: var(--builder-accent); }
.canvas-add-section:hover { border-color: rgba(124,92,255,.5); color: #c3b9f7; background: rgba(124,92,255,.06); }

.stage-footer { min-height: 36px; display: flex; align-items: center; gap: 18px; padding: 0 14px; border-top: 1px solid var(--editor-border); color: #63697a; background: #0d0f16; font-size: .55rem; }
kbd { border: 1px solid rgba(255,255,255,.12); border-bottom-width: 2px; border-radius: 4px; padding: 1px 4px; color: #9197a9; background: #1a1d26; font-family: inherit; font-size: .5rem; }
.autosave-note { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; color: #65c990; }

.inspector-heading { min-height: 62px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 1px solid var(--editor-border); padding: 10px 13px; }
.inspector-heading > div { min-width: 0; }
.inspector-heading span { display: block; color: #6e7487; font-size: .57rem; text-transform: uppercase; letter-spacing: .1em; }
.inspector-heading strong { display: block; margin-top: 3px; overflow: hidden; color: #eef0f6; font-size: .78rem; text-overflow: ellipsis; white-space: nowrap; }
.inspector-heading > button { width: 34px; height: 34px; flex: 0 0 auto; }
.inspector-scroll { height: 676px; overflow: auto; scrollbar-width: thin; scrollbar-color: #343746 transparent; }

.inspector-group { border-bottom: 1px solid var(--editor-border); }
.inspector-group-title { width: 100%; min-height: 46px; display: flex; align-items: center; justify-content: space-between; border: 0; padding: 0 14px; color: #c7cad5; background: transparent; cursor: pointer; }
.inspector-group-title > span { display: flex; align-items: center; gap: 8px; font-size: .68rem; font-weight: 750; }
.inspector-group-title :deep(.rotated) { transform: rotate(180deg); }
.inspector-group-body { display: grid; gap: 12px; padding: 3px 14px 16px; }

.control-field { display: grid; gap: 6px; min-width: 0; }
.control-field > span, .range-control > span > span, .color-control > span { color: #8d93a5; font-size: .59rem; font-weight: 650; }
.control-field input, .control-field select, .control-field textarea, .color-control input[type='text'] { width: 100%; min-width: 0; border: 1px solid rgba(255,255,255,.1); border-radius: 8px; outline: 0; color: #edf0f7; background: #0d0f16; font-size: .65rem; }
.control-field input, .control-field select { height: 37px; padding: 0 9px; }
.control-field textarea { min-height: 68px; resize: vertical; padding: 9px; line-height: 1.45; }
.control-field input:focus, .control-field select:focus, .control-field textarea:focus, .color-control input[type='text']:focus { border-color: rgba(124,92,255,.62); box-shadow: 0 0 0 3px rgba(124,92,255,.1); }
.control-field select { appearance: auto; }
.two-controls { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }

.color-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }
.color-control { display: grid; gap: 6px; min-width: 0; }
.color-control.wide { grid-column: 1 / -1; }
.color-control > div { display: grid; grid-template-columns: 32px minmax(0,1fr) auto; align-items: center; gap: 6px; }
.color-control input[type='color'] { width: 32px; height: 32px; border: 1px solid rgba(255,255,255,.12); border-radius: 8px; padding: 2px; background: #0d0f16; cursor: pointer; }
.color-control input[type='text'] { height: 32px; padding: 0 7px; text-transform: uppercase; }
.color-control button { width: 25px; height: 25px; display: grid; place-items: center; border: 0; border-radius: 6px; color: #777d90; background: rgba(255,255,255,.05); cursor: pointer; }

.range-control { display: grid; gap: 7px; min-width: 0; }
.range-control > span { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.range-control > span strong { color: #cbcfd9; font-size: .57rem; font-weight: 700; }
.range-control input { width: 100%; accent-color: var(--editor-accent); }
.range-control.compact > span { display: grid; }

.segmented-control { display: grid; gap: 4px; border: 1px solid rgba(255,255,255,.08); border-radius: 9px; padding: 3px; background: #0d0f16; }
.segmented-control.three { grid-template-columns: repeat(3,1fr); }
.segmented-control button { border: 0; border-radius: 6px; padding: 7px 5px; color: #72788b; background: transparent; font-size: .57rem; cursor: pointer; }
.segmented-control button.active { color: #fff; background: #292c38; }

.upload-button { min-height: 36px; display: flex; align-items: center; justify-content: center; gap: 7px; border: 1px dashed rgba(124,92,255,.42); border-radius: 9px; color: #b4a7f2; background: rgba(124,92,255,.07); font-size: .61rem; cursor: pointer; }
.upload-button:hover { background: rgba(124,92,255,.13); }
.background-thumb { position: relative; height: 92px; border: 1px solid rgba(255,255,255,.1); border-radius: 10px; background-position: center; background-size: cover; }
.background-thumb button { position: absolute; top: 6px; right: 6px; width: 25px; height: 25px; display: grid; place-items: center; border: 0; border-radius: 50%; color: #fff; background: rgba(0,0,0,.62); cursor: pointer; }

.danger-zone { padding: 16px 14px; }
.danger-zone button { width: 100%; min-height: 38px; display: flex; align-items: center; justify-content: center; gap: 7px; border: 1px solid rgba(255,107,129,.2); border-radius: 9px; color: #f49aaa; background: rgba(255,83,111,.06); font-size: .62rem; cursor: pointer; }

.inspector-tabs { position: sticky; top: 0; z-index: 2; display: grid; grid-template-columns: repeat(3,1fr); gap: 3px; padding: 8px 10px; border-bottom: 1px solid var(--editor-border); background: rgba(17,19,27,.96); backdrop-filter: blur(12px); }
.inspector-tabs button { height: 32px; border: 0; border-radius: 7px; color: #73798c; background: transparent; font-size: .59rem; cursor: pointer; }
.inspector-tabs button.active { color: #fff; background: #252834; }
.inspector-section { display: grid; gap: 13px; padding: 14px; }
.inspector-hint { border: 1px solid rgba(124,92,255,.17); border-radius: 9px; padding: 10px; color: #858b9e; background: rgba(124,92,255,.06); font-size: .6rem; line-height: 1.5; }

.icon-segmented { display: grid; grid-template-columns: repeat(3,1fr); gap: 3px; border: 1px solid rgba(255,255,255,.08); border-radius: 9px; padding: 3px; background: #0d0f16; }
.icon-segmented button { height: 32px; display: grid; place-items: center; border: 0; border-radius: 6px; color: #777d90; background: transparent; cursor: pointer; }
.icon-segmented button.active { color: #b7a8ff; background: rgba(124,92,255,.15); }

.toggle-row { min-height: 45px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border-top: 1px solid rgba(255,255,255,.06); padding-top: 10px; }
.toggle-row > span { min-width: 0; }
.toggle-row strong { display: block; color: #c9cdd8; font-size: .62rem; }
.toggle-row small { display: block; margin-top: 3px; color: #696f81; font-size: .53rem; }
.toggle-row input { width: 34px; height: 19px; appearance: none; flex: 0 0 auto; border-radius: 999px; background: #313541; cursor: pointer; transition: .18s ease; }
.toggle-row input::before { content: ''; display: block; width: 15px; height: 15px; margin: 2px; border-radius: 50%; background: #9298aa; transition: .18s ease; }
.toggle-row input:checked { background: #7453ee; }
.toggle-row input:checked::before { background: #fff; transform: translateX(15px); }

.layout-preset-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 8px; }
.layout-preset-grid button { display: grid; gap: 7px; border: 1px solid rgba(255,255,255,.09); border-radius: 9px; padding: 9px; color: #9298aa; background: #0d0f16; font-size: .56rem; cursor: pointer; }
.layout-preset-grid button:hover { border-color: rgba(124,92,255,.45); color: #c0b5f7; }
.layout-preset-grid button > span { height: 28px; display: grid; grid-template-columns: repeat(2,1fr); gap: 3px; }
.layout-preset-grid button > span.four-eight { grid-template-columns: 1fr 2fr; }
.layout-preset-grid button > span.eight-four { grid-template-columns: 2fr 1fr; }
.layout-preset-grid button > span.three { grid-template-columns: repeat(3,1fr); }
.layout-preset-grid i { border-radius: 4px; background: rgba(124,92,255,.18); }

.responsive-card { display: grid; gap: 10px; border: 1px solid rgba(255,255,255,.08); border-radius: 11px; padding: 11px; background: #0d0f16; }
.responsive-title { display: flex; align-items: center; gap: 8px; color: #d7dae4; }
.responsive-title strong { font-size: .66rem; }
.width-buttons { display: grid; grid-template-columns: repeat(3,1fr); gap: 4px; }
.width-buttons button { border: 1px solid rgba(255,255,255,.07); border-radius: 6px; padding: 6px 3px; color: #73798c; background: #171a23; font-size: .52rem; cursor: pointer; }
.width-buttons button.active { border-color: rgba(124,92,255,.45); color: #c2b6ff; background: rgba(124,92,255,.14); }
.compact-toggle { min-height: 35px; padding-top: 7px; }

.inspector-bottom-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; padding: 12px 14px 18px; border-top: 1px solid var(--editor-border); }
.inspector-bottom-actions button { min-height: 36px; display: flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid rgba(255,255,255,.09); border-radius: 8px; color: #a7adbd; background: #1b1e28; font-size: .58rem; cursor: pointer; }
.inspector-bottom-actions button.danger { color: #f19baa; background: rgba(255,83,111,.06); }

.empty-inspector { height: 620px; display: flex; align-items: center; justify-content: center; flex-direction: column; padding: 26px; text-align: center; }
.empty-inspector > span { width: 52px; height: 52px; display: grid; place-items: center; border-radius: 16px; color: #9b84ff; background: rgba(124,92,255,.12); }
.empty-inspector strong { margin-top: 14px; font-size: .8rem; }
.empty-inspector p { margin: 7px 0 14px; color: #767c8f; font-size: .62rem; line-height: 1.5; }
.empty-inspector button { border: 1px solid rgba(124,92,255,.3); border-radius: 8px; padding: 8px 10px; color: #b9adf5; background: rgba(124,92,255,.08); font-size: .6rem; cursor: pointer; }

.hidden-input { display: none; }

.modal-backdrop { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 20px; background: rgba(2,3,8,.72); backdrop-filter: blur(8px); }
.validation-modal { width: min(480px,100%); border: 1px solid rgba(255,255,255,.12); border-radius: 20px; overflow: hidden; background: #141721; box-shadow: 0 32px 90px rgba(0,0,0,.5); }
.validation-modal header { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 12px; padding: 18px; border-bottom: 1px solid rgba(255,255,255,.08); }
.validation-modal header > span { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 12px; color: #fbbf24; background: rgba(251,191,36,.1); }
.validation-modal header > span.success { color: #52d68a; background: rgba(82,214,138,.1); }
.validation-modal h3 { margin: 0; color: #fff; font-size: .95rem; }
.validation-modal header p { margin: 4px 0 0; color: #858b9d; font-size: .63rem; }
.validation-modal header > button { width: 32px; height: 32px; }
.validation-modal ul { display: grid; gap: 8px; margin: 0; padding: 16px 18px; list-style: none; }
.validation-modal li { display: flex; align-items: flex-start; gap: 8px; border: 1px solid rgba(251,191,36,.12); border-radius: 9px; padding: 9px; color: #c7cad5; background: rgba(251,191,36,.045); font-size: .65rem; line-height: 1.45; }
.validation-modal li :deep(svg) { flex: 0 0 auto; color: #fbbf24; }
.validation-success { display: flex; align-items: center; flex-direction: column; padding: 30px 20px; color: #68db99; text-align: center; }
.validation-success strong { margin-top: 8px; color: #edf0f6; }
.validation-success span { margin-top: 4px; color: #858b9d; font-size: .64rem; }
.validation-modal footer { display: flex; justify-content: flex-end; gap: 8px; padding: 13px 18px; border-top: 1px solid rgba(255,255,255,.08); }
.validation-modal footer button { border: 0; border-radius: 9px; padding: 9px 13px; font-size: .64rem; cursor: pointer; }
.validation-modal footer .ghost { color: #9ca2b4; background: #222530; }
.validation-modal footer .primary { color: #fff; background: #7453ee; }

.editor-toast { position: fixed; z-index: 1100; right: 24px; bottom: 24px; display: flex; align-items: center; gap: 8px; border: 1px solid rgba(95,219,143,.22); border-radius: 11px; padding: 11px 14px; color: #dffbea; background: rgba(18,44,30,.94); box-shadow: 0 16px 45px rgba(0,0,0,.35); font-size: .7rem; }
.editor-toast :deep(svg) { color: #65db95; }

.fade-enter-active, .fade-leave-active, .toast-enter-active, .toast-leave-active { transition: .2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(10px); }

@media (max-width: 1380px) {
  .editor-topbar { grid-template-columns: minmax(180px,1fr) auto auto minmax(240px,1fr); gap: 8px; }
  .device-switcher button span, .toolbar-button.subtle span { display: none; }
  .editor-workspace { grid-template-columns: 230px minmax(0,1fr) 270px; }
  .block-library { grid-template-columns: 1fr; }
}

@media (max-width: 1080px) {
  .editor-topbar { grid-template-columns: 1fr auto auto; }
  .history-controls { display: none; }
  .editor-workspace { grid-template-columns: 210px minmax(0,1fr); }
  .inspector-sidebar { grid-column: 1 / -1; border-top: 1px solid var(--editor-border); border-left: 0; }
  .inspector-scroll { height: auto; max-height: 620px; }
  .stage-footer span:not(.autosave-note) { display: none; }
}

@media (max-width: 760px) {
  .visual-builder { border-radius: 16px; }
  .editor-topbar { grid-template-columns: 1fr auto; }
  .device-switcher { order: 3; grid-column: 1 / -1; width: 100%; }
  .device-switcher button { flex: 1; justify-content: center; }
  .topbar-actions .subtle, .topbar-actions > .icon-button { display: none; }
  .editor-workspace { grid-template-columns: 1fr; }
  .library-sidebar { border-right: 0; border-bottom: 1px solid var(--editor-border); }
  .sidebar-content { height: 360px; }
  .block-library { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .stage-scroll { height: 520px; padding: 26px 18px 70px; }
  .inspector-sidebar { grid-column: auto; }
  .editor-page { padding: 18px; }
  .canvas-cover { min-height: 160px; padding: 22px; }
  .cover-copy { max-width: 100%; }
  .cover-orbit { display: none; }
  .canvas-block { grid-column: 1 / -1 !important; }
  .builder-column { grid-column: 1 / -1 !important; }
}
/* Modern inspector tabs and panels */
.inspector-tabs-modern {
  gap: 7px;
  padding: 10px;
  border-bottom: 1px solid rgba(255,255,255,.08);
  background:
    radial-gradient(circle at 20% 0%, rgba(124,92,255,.16), transparent 42%),
    rgba(12,14,21,.98);
}

.inspector-tabs-modern button {
  position: relative;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 4px;
  border: 1px solid rgba(255,255,255,.06);
  border-radius: 12px;
  color: #747b90;
  background: rgba(255,255,255,.025);
  font-size: .56rem;
  font-weight: 800;
  letter-spacing: .01em;
  transition: .2s ease;
}

.inspector-tabs-modern button:hover {
  color: #c7cad6;
  border-color: rgba(124,92,255,.22);
  transform: translateY(-1px);
}

.inspector-tabs-modern button.active {
  color: #fff;
  border-color: rgba(124,92,255,.38);
  background: linear-gradient(135deg, rgba(124,92,255,.23), rgba(44,50,74,.64));
  box-shadow: 0 10px 26px rgba(0,0,0,.22), inset 0 1px 0 rgba(255,255,255,.07);
}

.inspector-tabs-modern button.active::after {
  content: '';
  position: absolute;
  right: 12px;
  bottom: -11px;
  left: 12px;
  height: 2px;
  border-radius: 99px;
  background: var(--editor-accent);
  box-shadow: 0 0 12px rgba(124,92,255,.75);
}

.inspector-tabs-modern .tab-icon {
  width: 24px;
  height: 20px;
  display: grid;
  place-items: center;
  color: inherit;
}

.tools-panel,
.design-panel,
.responsive-panel {
  gap: 12px;
  padding: 12px;
  background:
    radial-gradient(circle at 100% 0%, rgba(124,92,255,.06), transparent 220px),
    #10121a;
}

.panel-intro-card {
  display: grid;
  grid-template-columns: auto minmax(0,1fr);
  align-items: center;
  gap: 11px;
  border: 1px solid rgba(124,92,255,.22);
  border-radius: 15px;
  padding: 13px;
  background: linear-gradient(135deg, rgba(124,92,255,.14), rgba(124,92,255,.035));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 14px 32px rgba(0,0,0,.14);
}

.panel-intro-card > span {
  width: 41px;
  height: 41px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(162,140,255,.25);
  border-radius: 13px;
  color: #b9aaff;
  background: rgba(124,92,255,.15);
}

.panel-intro-card strong {
  display: block;
  color: #f5f3ff;
  font-size: .74rem;
}

.panel-intro-card small {
  display: block;
  margin-top: 4px;
  color: #858ba0;
  font-size: .56rem;
  line-height: 1.45;
}

.tools-panel > .control-field,
.tools-panel > .two-controls,
.tools-panel > .layout-preset-grid,
.tools-panel > .inspector-hint,
.tools-panel > template + .control-field {
  border: 1px solid rgba(255,255,255,.07);
  border-radius: 13px;
  padding: 11px;
  background: rgba(8,10,15,.48);
}

.tools-panel .control-field input,
.tools-panel .control-field select,
.tools-panel .control-field textarea,
.design-panel .control-field input,
.design-panel .control-field select,
.design-panel .control-field textarea,
.responsive-panel .control-field input,
.responsive-panel .control-field select,
.responsive-panel .control-field textarea {
  border-radius: 10px;
  background: #0b0d14;
}

.design-card,
.responsive-card-modern {
  overflow: hidden;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 15px;
  padding: 13px;
  background: linear-gradient(180deg, rgba(28,31,43,.82), rgba(20,22,31,.92));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.035), 0 10px 26px rgba(0,0,0,.13);
}

.design-card-header {
  display: grid;
  grid-template-columns: auto minmax(0,1fr);
  align-items: center;
  gap: 9px;
  margin-bottom: 13px;
}

.design-card-header > span,
.responsive-title > span {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(124,92,255,.2);
  border-radius: 10px;
  color: #a995ff;
  background: rgba(124,92,255,.1);
}

.design-card-header strong,
.responsive-title strong {
  display: block;
  color: #e7e9f1;
  font-size: .68rem;
  font-weight: 850;
}

.design-card-header small,
.responsive-title small {
  display: block;
  margin-top: 2px;
  color: #696f82;
  font-size: .52rem;
  line-height: 1.4;
}

.background-choice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap: 7px;
  margin-bottom: 10px;
}

.background-choice {
  min-width: 0;
  display: grid;
  grid-template-columns: 32px minmax(0,1fr) 18px;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 11px;
  padding: 7px;
  color: #969caf;
  background: rgba(8,10,15,.55);
  cursor: pointer;
  text-align: left;
  transition: .18s ease;
}

.background-choice:hover {
  border-color: rgba(124,92,255,.32);
  color: #d8d2f8;
  background: rgba(124,92,255,.055);
  transform: translateY(-1px);
}

.background-choice.active {
  border-color: rgba(124,92,255,.6);
  color: #fff;
  background: rgba(124,92,255,.12);
}

.background-choice-preview {
  width: 32px;
  height: 28px;
  display: block;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 8px;
  background: #252936;
}

.background-choice.is-transparent .background-choice-preview {
  background-color: #12141c;
  background-image: linear-gradient(45deg, rgba(255,255,255,.08) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,.08) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,.08) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,.08) 75%);
  background-position: 0 0, 0 5px, 5px -5px, -5px 0;
  background-size: 10px 10px;
}
.background-choice.is-surface .background-choice-preview { background: linear-gradient(145deg, #343846, #20232d); }
.background-choice.is-soft .background-choice-preview { background: linear-gradient(145deg, rgba(124,92,255,.4), rgba(124,92,255,.1)); }
.background-choice.is-accent .background-choice-preview { background: linear-gradient(145deg, var(--editor-accent), #4e35bc); }
.background-choice.is-outline .background-choice-preview { border: 2px solid rgba(160,140,255,.65); background: transparent; }
.background-choice.is-custom .background-choice-preview { background: linear-gradient(135deg, #ff6b9c, #7c5cff, #44c9e9); }

.background-choice > span:not(.background-choice-preview) {
  overflow: hidden;
  font-size: .56rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.background-choice i {
  width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: transparent;
  background: rgba(255,255,255,.035);
}

.background-choice.active i {
  color: #fff;
  background: var(--editor-accent);
}

.design-panel .range-control {
  margin-top: 12px;
}

.design-panel .two-controls {
  margin-top: 12px;
}

.design-panel .range-control > span strong {
  min-width: 45px;
  border: 1px solid rgba(255,255,255,.07);
  border-radius: 8px;
  padding: 4px 6px;
  color: #c8bfff;
  background: rgba(124,92,255,.08);
  text-align: center;
}

.alignment-selector {
  display: grid;
  grid-template-columns: repeat(3, minmax(0,1fr));
  gap: 6px;
  border: 1px solid rgba(255,255,255,.07);
  border-radius: 12px;
  padding: 4px;
  background: rgba(8,10,15,.58);
}

.alignment-selector button {
  min-width: 0;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 5px;
  border: 1px solid transparent;
  border-radius: 9px;
  color: #73798c;
  background: transparent;
  cursor: pointer;
  transition: .18s ease;
}

.alignment-selector button span {
  font-size: .52rem;
  font-weight: 800;
}

.alignment-selector button.active {
  border-color: rgba(124,92,255,.3);
  color: #c6bbff;
  background: rgba(124,92,255,.14);
}

.design-select-field {
  margin-top: 12px;
}

.modern-toggle {
  min-height: 58px;
  border: 1px solid rgba(255,255,255,.065);
  border-radius: 12px;
  padding: 10px;
  background: rgba(8,10,15,.48);
}

.responsive-card-modern {
  display: grid;
  gap: 12px;
}

.responsive-title {
  display: grid;
  grid-template-columns: auto minmax(0,1fr);
  align-items: center;
  gap: 9px;
}

.responsive-width-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0,1fr));
  gap: 7px;
}

.responsive-width-grid button {
  min-height: 56px;
  display: grid;
  gap: 6px;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 11px;
  padding: 7px;
  color: #83899b;
  background: rgba(8,10,15,.5);
  cursor: pointer;
  transition: .18s ease;
}

.responsive-width-grid button:hover {
  border-color: rgba(124,92,255,.28);
  color: #c6bbff;
}

.responsive-width-grid button.active {
  border-color: rgba(124,92,255,.55);
  color: #fff;
  background: rgba(124,92,255,.13);
}

.width-preview {
  height: 10px;
  display: flex;
  align-items: center;
  border-radius: 999px;
  background: rgba(255,255,255,.07);
  overflow: hidden;
}

.width-preview i {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--editor-accent), #65d9ff);
}

.responsive-width-grid b {
  font-size: .56rem;
  font-weight: 850;
}

@media (max-width: 1250px) {
  .background-choice-grid,
  .responsive-width-grid {
    grid-template-columns: 1fr;
  }
}

/* Premium page inspector for global drag-and-drop template settings */
.editor-workspace {
  grid-template-columns: 260px minmax(0, 1fr) 340px;
}

.page-design-scroll {
  display: grid;
  gap: 12px;
  padding: 12px;
  background:
    radial-gradient(circle at 110% 0%, rgba(77, 252, 29, .08), transparent 220px),
    radial-gradient(circle at 0% 26%, rgba(124, 92, 255, .08), transparent 260px),
    #0d0f16;
}

.page-design-hero {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) 78px;
  align-items: center;
  gap: 12px;
  border: 1px solid rgba(255,255,255,.09);
  border-radius: 18px;
  padding: 14px;
  background:
    linear-gradient(135deg, rgba(124,92,255,.18), rgba(77,252,29,.07)),
    linear-gradient(180deg, rgba(29,32,44,.94), rgba(16,18,27,.98));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 18px 42px rgba(0,0,0,.22);
}

.page-design-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  opacity: .34;
  background-image:
    linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
  background-size: 24px 24px;
  mask-image: radial-gradient(circle at 78% 20%, #000, transparent 65%);
}

.page-design-orb,
.page-design-copy,
.page-live-preview {
  position: relative;
  z-index: 1;
}

.page-design-orb {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 15px;
  color: #d9ffcf;
  background: linear-gradient(145deg, rgba(77,252,29,.18), rgba(124,92,255,.16));
  box-shadow: 0 12px 28px rgba(77,252,29,.08);
}

.page-design-copy span {
  display: block;
  color: #96ff85;
  font-size: .54rem;
  font-weight: 900;
  letter-spacing: .15em;
  text-transform: uppercase;
}

.page-design-copy strong {
  display: block;
  margin-top: 3px;
  color: #fff;
  font-family: var(--font-display, 'Space Grotesk', sans-serif);
  font-size: .92rem;
  letter-spacing: -.035em;
}

.page-design-copy small {
  display: block;
  margin-top: 5px;
  color: #9aa2ba;
  font-size: .58rem;
  line-height: 1.45;
}

.page-live-preview {
  height: 64px;
  border: 1px solid rgba(255,255,255,.18);
  border-radius: 14px;
  padding: 9px;
  background: #c4c9ee;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 10px 22px rgba(0,0,0,.22);
}

.page-live-preview i,
.page-live-preview b,
.page-live-preview span {
  display: block;
  border-radius: 999px;
}

.page-live-preview i {
  width: 24px;
  height: 8px;
  background: var(--preview-accent);
}

.page-live-preview b {
  width: 48px;
  height: 18px;
  margin-top: 8px;
  background: var(--preview-text);
}

.page-live-preview span {
  width: 58px;
  height: 7px;
  margin-top: 8px;
  background: var(--preview-surface);
}

.page-design-scroll .inspector-group {
  overflow: hidden;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 17px;
  background: linear-gradient(180deg, rgba(25,28,39,.86), rgba(17,19,28,.96));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.035), 0 12px 28px rgba(0,0,0,.13);
}

.page-design-scroll .inspector-group-title {
  min-height: 52px;
  padding: 0 13px;
  background:
    linear-gradient(90deg, rgba(255,255,255,.035), transparent),
    rgba(255,255,255,.01);
}

.page-design-scroll .inspector-group-title > span {
  gap: 9px;
  color: #eef1fa;
  font-size: .72rem;
}

.page-design-scroll .inspector-group-title > span :deep(svg) {
  width: 30px;
  height: 30px;
  border: 1px solid rgba(124,92,255,.22);
  border-radius: 10px;
  padding: 6px;
  color: #b9aaff;
  background: rgba(124,92,255,.1);
}

.page-design-scroll .inspector-group-body {
  gap: 11px;
  padding: 12px;
}

.page-design-scroll .control-field,
.page-design-scroll .color-control,
.page-design-scroll .range-control,
.page-design-scroll .background-settings-card,
.page-copy-card,
.shape-control-stack {
  border: 1px solid rgba(255,255,255,.065);
  border-radius: 14px;
  padding: 11px;
  background: rgba(7,9,15,.48);
}

.page-design-scroll .control-field > span,
.page-design-scroll .color-control > span,
.page-design-scroll .range-control > span > span {
  color: #aeb5c8;
  font-size: .62rem;
  font-weight: 850;
  letter-spacing: .015em;
}

.page-design-scroll input,
.page-design-scroll textarea,
.page-design-scroll select {
  border-radius: 11px;
  border-color: rgba(255,255,255,.09);
  color: #f5f7ff;
  background: #0a0c12;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.025);
}

.page-design-scroll input:focus,
.page-design-scroll textarea:focus,
.page-design-scroll select:focus {
  border-color: rgba(77,252,29,.46);
  box-shadow: 0 0 0 3px rgba(77,252,29,.09);
}

.highlight-field {
  background:
    radial-gradient(circle at 100% 0%, rgba(77,252,29,.12), transparent 60%),
    rgba(7,9,15,.55) !important;
}

.modern-two-controls {
  gap: 9px;
}

.select-card select,
.density-card select {
  min-height: 40px;
}

.page-copy-card {
  display: grid;
  gap: 10px;
  background:
    linear-gradient(180deg, rgba(124,92,255,.07), rgba(8,10,15,.44)) !important;
}

.page-color-dashboard {
  display: grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap: 9px;
}

.page-color-dashboard.two-col {
  margin-bottom: 10px;
}

.page-design-scroll .color-control {
  min-width: 0;
}

.page-design-scroll .color-control > div {
  grid-template-columns: 36px minmax(0, 1fr) auto;
}

.page-design-scroll .color-control input[type='color'] {
  width: 36px;
  height: 36px;
  border-radius: 11px;
}

.page-design-scroll .color-control input[type='text'] {
  height: 36px;
  font-size: .64rem;
}

.page-helper-note {
  margin: 0;
  border-left: 2px solid var(--editor-accent);
  padding: 0 0 0 9px;
  color: #71798f;
  font-size: .58rem;
  line-height: 1.5;
}

.background-mode-switch {
  display: grid;
  grid-template-columns: repeat(3, minmax(0,1fr));
  gap: 7px;
}

.background-mode-switch button {
  min-width: 0;
  min-height: 74px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: 1px solid rgba(255,255,255,.075);
  border-radius: 13px;
  color: #8d94a8;
  background: rgba(7,9,15,.52);
  cursor: pointer;
  font-size: .6rem;
  font-weight: 900;
  transition: .2s ease;
}

.background-mode-switch button:hover,
.background-mode-switch button.active {
  border-color: rgba(77,252,29,.34);
  color: #efffed;
  background: rgba(77,252,29,.07);
  transform: translateY(-1px);
}

.background-mode-switch button > span {
  width: 38px;
  height: 26px;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 9px;
  background: #c4c9ee;
}

.background-mode-switch button > span.gradient {
  background: linear-gradient(135deg, #4dfc1d, #617fea 54%, #683c3c);
}

.background-mode-switch button > span.photo {
  background:
    radial-gradient(circle at 35% 35%, #fff 0 8%, transparent 9%),
    linear-gradient(135deg, #101827, #4b5563);
}

.background-settings-card {
  display: grid;
  gap: 10px;
  margin-top: 10px;
}

.shape-control-stack {
  display: grid;
  gap: 14px;
}

.shape-control-stack .range-control,
.background-settings-card .range-control {
  border: 0;
  padding: 0;
  background: transparent;
}

.page-design-scroll .range-control > span strong {
  min-width: 52px;
  border: 1px solid rgba(77,252,29,.18);
  border-radius: 9px;
  padding: 4px 7px;
  color: #b7ffa9;
  background: rgba(77,252,29,.08);
  font-size: .6rem;
  text-align: center;
}

.page-design-scroll .range-control input[type='range'] {
  accent-color: #4dfc1d;
}

.modern-upload {
  border-radius: 12px !important;
  background: linear-gradient(135deg, rgba(124,92,255,.18), rgba(77,252,29,.1)) !important;
}

.page-danger-zone {
  padding-top: 0;
}

.page-danger-zone button {
  width: 100%;
  border: 1px solid rgba(255,92,118,.18);
  border-radius: 14px;
  color: #ff9dac;
  background: rgba(255,92,118,.07);
}

/* More polished block inspector tabs */
.inspector-tabs-modern {
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 0;
  padding: 11px;
  background:
    linear-gradient(180deg, rgba(15,17,25,.99), rgba(11,13,20,.99));
}

.inspector-tabs-modern button {
  min-width: 0;
  height: 56px;
  border-radius: 15px;
  background: rgba(255,255,255,.028);
}

.inspector-tabs-modern button.active {
  background:
    radial-gradient(circle at 50% 0%, rgba(77,252,29,.22), transparent 60%),
    linear-gradient(135deg, rgba(124,92,255,.26), rgba(32,35,49,.72));
  border-color: rgba(77,252,29,.26);
}

.inspector-tabs-modern button.active::after {
  background: #4dfc1d;
  box-shadow: 0 0 14px rgba(77,252,29,.68);
}

.design-card,
.responsive-card-modern,
.panel-intro-card {
  border-radius: 17px;
}

.modern-toggle {
  display: grid;
  grid-template-columns: minmax(0,1fr) auto;
  gap: 10px;
}

.modern-toggle input {
  width: 40px;
  height: 22px;
  appearance: none;
  border: 1px solid rgba(255,255,255,.1);
  border-radius: 999px;
  background: #303542;
  cursor: pointer;
}

.modern-toggle input::before {
  content: '';
  display: block;
  width: 16px;
  height: 16px;
  margin: 2px;
  border-radius: 50%;
  background: #9aa2b5;
  transition: .2s ease;
}

.modern-toggle input:checked {
  background: #4dfc1d;
  border-color: rgba(77,252,29,.55);
}

.modern-toggle input:checked::before {
  background: #071007;
  transform: translateX(18px);
}

@media (max-width: 1250px) {
  .editor-workspace { grid-template-columns: 1fr; }
  .page-color-dashboard,
  .background-mode-switch {
    grid-template-columns: 1fr;
  }
}


/* Final dark polish: no pure-white blocks/lines in the builder inspector and drag zones */
.editor-sidebar,
.inspector-sidebar,
.library-sidebar {
  color-scheme: dark;
}

.drop-slot {
  height: 8px;
  border: 1px dashed rgba(124,92,255,.16);
  background: linear-gradient(90deg, transparent, rgba(124,92,255,.08), transparent);
}

.drop-slot span {
  border: 1px solid rgba(154,134,255,.35);
  color: #efeaff;
  background: linear-gradient(135deg, rgba(124,92,255,.92), rgba(61,72,128,.92));
  box-shadow: 0 10px 24px rgba(0,0,0,.28);
}

.drop-slot.active {
  border-color: rgba(124,92,255,.72);
  background:
    linear-gradient(90deg, rgba(124,92,255,.18), rgba(77,252,29,.08), rgba(124,92,255,.18)),
    rgba(11,13,22,.78);
  box-shadow: inset 0 0 0 1px rgba(124,92,255,.12), 0 12px 26px rgba(0,0,0,.18);
}

.canvas-block,
.nested-block,
.builder-column,
.canvas-add-section,
.column-add,
.library-card,
.preset-card,
.responsive-width-grid button,
.background-choice,
.design-card,
.responsive-card-modern,
.panel-intro-card,
.modern-toggle,
.page-design-scroll .inspector-group,
.page-design-scroll .control-field,
.page-design-scroll .color-control,
.page-design-scroll .range-control,
.page-design-scroll .background-settings-card,
.page-copy-card,
.shape-control-stack {
  border-color: rgba(124,92,255,.16);
  background-color: rgba(10,12,19,.72);
}

.canvas-block {
  background:
    radial-gradient(circle at 100% 0%, rgba(124,92,255,.075), transparent 44%),
    color-mix(in srgb, var(--builder-surface) 90%, #090b12 10%);
}

.builder-column {
  border-color: rgba(124,92,255,.27);
  background:
    linear-gradient(180deg, rgba(124,92,255,.06), rgba(8,10,16,.42));
}

.block-selection-bar {
  border-color: rgba(124,92,255,.24);
  color: #eef0fb;
  background: linear-gradient(180deg, rgba(31,34,48,.98), rgba(19,21,31,.98));
}

.preview-projects i,
.preview-metrics i,
.width-preview,
.background-mode-switch button > span,
.page-live-preview {
  border-color: rgba(124,92,255,.18);
  background-color: #151823;
}

.page-live-preview {
  background:
    radial-gradient(circle at 88% 12%, rgba(124,92,255,.24), transparent 48%),
    linear-gradient(180deg, #151823, #0b0d14);
}

.page-live-preview b { background: color-mix(in srgb, var(--preview-text) 62%, #171a24); }
.page-live-preview span { background: color-mix(in srgb, var(--preview-surface) 58%, #11141d); }

.background-mode-switch button > span:not(.gradient):not(.photo) {
  background: linear-gradient(135deg, #171b28, #242b3b);
}

.background-mode-switch button > span.photo {
  background:
    radial-gradient(circle at 35% 35%, rgba(124,92,255,.8) 0 8%, transparent 9%),
    linear-gradient(135deg, #0f172a, #273348);
}

.control-field input,
.control-field select,
.control-field textarea,
.color-control input[type='text'],
.page-design-scroll input,
.page-design-scroll textarea,
.page-design-scroll select {
  border-color: rgba(124,92,255,.18);
  color: #f4f6ff;
  background: linear-gradient(180deg, rgba(13,15,23,.96), rgba(8,10,16,.96));
}

.control-field input::placeholder,
.control-field textarea::placeholder,
.color-control input[type='text']::placeholder {
  color: #6f768b;
}

.color-control input[type='color'] {
  border-color: rgba(124,92,255,.25);
  background: #121520;
}

.color-control input[type='color']::-webkit-color-swatch-wrapper { padding: 3px; }
.color-control input[type='color']::-webkit-color-swatch { border: 0; border-radius: 7px; }
.color-control input[type='color']::-moz-color-swatch { border: 0; border-radius: 7px; }

.range-control input[type='range'],
.stage-toolbar-actions input[type='range'] {
  appearance: none;
  height: 18px;
  border: 1px solid rgba(124,92,255,.16);
  border-radius: 999px;
  padding: 0 3px;
  background: linear-gradient(90deg, rgba(124,92,255,.32), rgba(77,252,29,.14));
}

.range-control input[type='range']::-webkit-slider-runnable-track,
.stage-toolbar-actions input[type='range']::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  background: rgba(26,30,44,.95);
}

.range-control input[type='range']::-webkit-slider-thumb,
.stage-toolbar-actions input[type='range']::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  margin-top: -5px;
  border: 2px solid #151823;
  border-radius: 50%;
  background: var(--editor-accent);
  box-shadow: 0 0 0 4px rgba(124,92,255,.14), 0 6px 14px rgba(0,0,0,.28);
}

.range-control input[type='range']::-moz-range-track,
.stage-toolbar-actions input[type='range']::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  background: rgba(26,30,44,.95);
}

.range-control input[type='range']::-moz-range-thumb,
.stage-toolbar-actions input[type='range']::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: 2px solid #151823;
  border-radius: 50%;
  background: var(--editor-accent);
  box-shadow: 0 0 0 4px rgba(124,92,255,.14), 0 6px 14px rgba(0,0,0,.28);
}

.tools-panel,
.design-panel,
.responsive-panel {
  color: #eef1fa;
}

.tools-panel .control-field,
.design-card,
.responsive-card-modern,
.panel-intro-card {
  box-shadow: inset 0 1px 0 rgba(255,255,255,.025), 0 12px 26px rgba(0,0,0,.13);
}

.inspector-tabs-modern button {
  color: #aab1c4;
}

.inspector-tabs-modern button.active,
.inspector-tabs-modern button:hover {
  color: #f7f8ff;
}


/* Polished selected block design controls: colors, spacing and ranges */
.design-panel .design-card {
  position: relative;
  overflow: visible;
  border: 1px solid rgba(124, 92, 255, .18);
  border-radius: 18px;
  padding: 15px;
  background:
    radial-gradient(circle at 100% 0%, rgba(124, 92, 255, .16), transparent 42%),
    linear-gradient(180deg, rgba(20, 23, 34, .96), rgba(10, 12, 19, .98));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .04),
    0 16px 34px rgba(0, 0, 0, .20);
}

.design-panel .design-card::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(255, 255, 255, .055), transparent 34%, rgba(77, 252, 29, .035));
}

.design-panel .design-card-header {
  position: relative;
  margin-bottom: 14px;
  padding-bottom: 13px;
  border-bottom: 1px solid rgba(124, 92, 255, .13);
}

.design-panel .design-card-header > span {
  width: 36px;
  height: 36px;
  border-radius: 13px;
  border-color: rgba(77, 252, 29, .22);
  color: #c9ffbf;
  background:
    radial-gradient(circle at 35% 25%, rgba(77, 252, 29, .18), transparent 62%),
    rgba(124, 92, 255, .12);
  box-shadow: 0 10px 22px rgba(0, 0, 0, .22);
}

.design-panel .design-card-header strong {
  color: #f5f7ff;
  font-size: .72rem;
  letter-spacing: .01em;
}

.design-panel .design-card-header small {
  max-width: 250px;
  color: #8992aa;
  font-size: .55rem;
}

.design-panel .color-grid,
.design-panel .two-controls {
  gap: 10px;
}

.design-panel .color-control,
.design-panel .range-control {
  position: relative;
  border: 1px solid rgba(124, 92, 255, .14);
  border-radius: 14px;
  padding: 11px;
  background:
    linear-gradient(180deg, rgba(17, 20, 31, .92), rgba(8, 10, 16, .96));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .025);
}

.design-panel .color-control > span,
.design-panel .range-control > span > span {
  color: #c3cada;
  font-size: .61rem;
  font-weight: 850;
  letter-spacing: .015em;
}

.design-panel .color-control > div {
  grid-template-columns: 38px minmax(0, 1fr) 28px;
  gap: 8px;
  margin-top: 2px;
}

.design-panel .color-control input[type='color'] {
  width: 38px;
  height: 38px;
  border: 1px solid rgba(77, 252, 29, .22);
  border-radius: 12px;
  padding: 3px;
  background: #10131d;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .04), 0 8px 18px rgba(0, 0, 0, .2);
}

.design-panel .color-control input[type='color']::-webkit-color-swatch-wrapper {
  padding: 0;
}

.design-panel .color-control input[type='color']::-webkit-color-swatch {
  border: 0;
  border-radius: 8px;
}

.design-panel .color-control input[type='color']::-moz-color-swatch {
  border: 0;
  border-radius: 8px;
}

.design-panel .color-control input[type='text'] {
  height: 38px;
  border: 1px solid rgba(124, 92, 255, .16);
  border-radius: 12px;
  padding: 0 10px;
  color: #f7f8ff;
  background:
    linear-gradient(180deg, rgba(13, 16, 25, .98), rgba(7, 9, 15, .98));
  font-size: .64rem;
  font-weight: 750;
  text-transform: uppercase;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .025);
}

.design-panel .color-control input[type='text']::placeholder {
  color: #737c92;
  text-transform: none;
}

.design-panel .color-control input[type='text']:focus {
  border-color: rgba(77, 252, 29, .46);
  box-shadow: 0 0 0 3px rgba(77, 252, 29, .08);
}

.design-panel .color-control button {
  width: 28px;
  height: 28px;
  border: 1px solid rgba(255, 92, 118, .18);
  border-radius: 10px;
  color: #ff9aaa;
  background: rgba(255, 92, 118, .08);
  transition: .16s ease;
}

.design-panel .color-control button:hover {
  border-color: rgba(255, 92, 118, .34);
  color: #ffd4dc;
  background: rgba(255, 92, 118, .14);
}

.design-panel .range-control {
  gap: 10px;
  margin-top: 10px;
}

.design-panel .range-control:first-of-type {
  margin-top: 0;
}

.design-panel .range-control > span strong {
  min-width: 50px;
  border: 1px solid rgba(77, 252, 29, .19);
  border-radius: 999px;
  padding: 4px 9px;
  color: #c9ffbf;
  background:
    linear-gradient(180deg, rgba(77, 252, 29, .11), rgba(77, 252, 29, .055));
  font-size: .6rem;
  font-weight: 900;
  text-align: center;
}

.design-panel .range-control input[type='range'] {
  width: 100%;
  height: 22px;
  appearance: none;
  border: 1px solid rgba(124, 92, 255, .16);
  border-radius: 999px;
  padding: 0 4px;
  background:
    linear-gradient(90deg, rgba(124, 92, 255, .34), rgba(77, 252, 29, .18));
  cursor: pointer;
}

.design-panel .range-control input[type='range']::-webkit-slider-runnable-track {
  height: 7px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(77, 252, 29, .72), rgba(124, 92, 255, .72));
}

.design-panel .range-control input[type='range']::-webkit-slider-thumb {
  appearance: none;
  width: 18px;
  height: 18px;
  margin-top: -5.5px;
  border: 2px solid #11141f;
  border-radius: 50%;
  background: #4dfc1d;
  box-shadow: 0 0 0 4px rgba(77, 252, 29, .13), 0 8px 18px rgba(0, 0, 0, .32);
}

.design-panel .range-control input[type='range']::-moz-range-track {
  height: 7px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(77, 252, 29, .72), rgba(124, 92, 255, .72));
}

.design-panel .range-control input[type='range']::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border: 2px solid #11141f;
  border-radius: 50%;
  background: #4dfc1d;
  box-shadow: 0 0 0 4px rgba(77, 252, 29, .13), 0 8px 18px rgba(0, 0, 0, .32);
}

.design-panel .two-controls {
  margin-top: 10px;
}

.design-panel .two-controls .range-control {
  margin-top: 0;
}

.design-panel .range-control.compact > span {
  display: flex;
  align-items: center;
}

@media (max-width: 520px) {
  .design-panel .color-grid,
  .design-panel .two-controls {
    grid-template-columns: 1fr;
  }
}


/* FIX: нормальная тёмная стилизация ColorControl и RangeControl внутри scoped style */

.design-panel .design-card {
  position: relative;
  overflow: visible;
  border: 1px solid rgba(124, 92, 255, 0.18);
  border-radius: 18px;
  padding: 15px;
  background:
    radial-gradient(circle at 100% 0%, rgba(124, 92, 255, 0.16), transparent 42%),
    linear-gradient(180deg, #151824 0%, #0b0d14 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 16px 34px rgba(0, 0, 0, 0.28);
}

.design-panel .design-card-header {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 14px;
  padding-bottom: 13px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.design-panel .design-card-header > span {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border: 1px solid rgba(77, 252, 29, 0.22);
  border-radius: 13px;
  color: #c9ffbf;
  background:
    radial-gradient(circle at 35% 25%, rgba(77, 252, 29, 0.18), transparent 62%),
    rgba(124, 92, 255, 0.12);
}

.design-panel .design-card-header strong {
  display: block;
  color: #f5f7ff;
  font-size: 0.73rem;
  font-weight: 850;
}

.design-panel .design-card-header small {
  display: block;
  margin-top: 3px;
  color: #8f98ad;
  font-size: 0.56rem;
  line-height: 1.35;
}

.design-panel .color-grid,
.design-panel .two-controls {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

/* ВАЖНО: :deep нужен из-за <style scoped> */
.design-panel :deep(.color-control),
.design-panel :deep(.range-control) {
  min-width: 0;
  border: 1px solid rgba(124, 92, 255, 0.16);
  border-radius: 14px;
  padding: 11px;
  background:
    linear-gradient(180deg, rgba(17, 20, 31, 0.96), rgba(8, 10, 16, 0.98));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.035);
}

.design-panel :deep(.color-control) {
  display: grid;
  gap: 8px;
}

.design-panel :deep(.color-control > span),
.design-panel :deep(.range-control > span > span) {
  color: #c3cada;
  font-size: 0.61rem;
  font-weight: 850;
  letter-spacing: 0.015em;
}

.design-panel :deep(.color-control > div) {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) 28px;
  align-items: center;
  gap: 8px;
}

.design-panel :deep(.color-control input[type='color']) {
  width: 38px;
  height: 38px;
  border: 1px solid rgba(77, 252, 29, 0.24);
  border-radius: 12px;
  padding: 3px;
  background: #10131d;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.04),
    0 8px 18px rgba(0, 0, 0, 0.24);
}

.design-panel :deep(.color-control input[type='color']::-webkit-color-swatch-wrapper) {
  padding: 0;
}

.design-panel :deep(.color-control input[type='color']::-webkit-color-swatch) {
  border: 0;
  border-radius: 8px;
}

.design-panel :deep(.color-control input[type='color']::-moz-color-swatch) {
  border: 0;
  border-radius: 8px;
}

.design-panel :deep(.color-control input[type='text']) {
  width: 100%;
  min-width: 0;
  height: 38px;
  border: 1px solid rgba(124, 92, 255, 0.18);
  border-radius: 12px;
  outline: none;
  padding: 0 10px;
  color: #f7f8ff;
  background:
    linear-gradient(180deg, rgba(13, 16, 25, 0.98), rgba(7, 9, 15, 0.98));
  font-size: 0.64rem;
  font-weight: 750;
  text-transform: uppercase;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.025);
}

.design-panel :deep(.color-control input[type='text']::placeholder) {
  color: #737c92;
  text-transform: none;
}

.design-panel :deep(.color-control input[type='text']:focus) {
  border-color: rgba(77, 252, 29, 0.46);
  box-shadow: 0 0 0 3px rgba(77, 252, 29, 0.08);
}

.design-panel :deep(.color-control button) {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 92, 118, 0.2);
  border-radius: 10px;
  color: #ff9aaa;
  background: rgba(255, 92, 118, 0.08);
  cursor: pointer;
}

.design-panel :deep(.color-control button:hover) {
  color: #ffd4dc;
  background: rgba(255, 92, 118, 0.15);
}

/* RangeControl */

.design-panel :deep(.range-control) {
  display: grid;
  gap: 10px;
  margin-top: 10px;
}

.design-panel :deep(.range-control:first-of-type) {
  margin-top: 0;
}

.design-panel :deep(.range-control > span) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.design-panel :deep(.range-control > span strong) {
  min-width: 50px;
  border: 1px solid rgba(77, 252, 29, 0.2);
  border-radius: 999px;
  padding: 4px 9px;
  color: #c9ffbf;
  background:
    linear-gradient(180deg, rgba(77, 252, 29, 0.12), rgba(77, 252, 29, 0.055));
  font-size: 0.6rem;
  font-weight: 900;
  text-align: center;
}

.design-panel :deep(.range-control input[type='range']) {
  width: 100%;
  height: 22px;
  appearance: none;
  -webkit-appearance: none;
  border: 1px solid rgba(124, 92, 255, 0.16);
  border-radius: 999px;
  padding: 0 4px;
  background:
    linear-gradient(90deg, rgba(124, 92, 255, 0.34), rgba(77, 252, 29, 0.18));
  cursor: pointer;
}

.design-panel :deep(.range-control input[type='range']::-webkit-slider-runnable-track) {
  height: 7px;
  border-radius: 999px;
  background:
    linear-gradient(90deg, rgba(77, 252, 29, 0.75), rgba(124, 92, 255, 0.75));
}

.design-panel :deep(.range-control input[type='range']::-webkit-slider-thumb) {
  appearance: none;
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  margin-top: -5.5px;
  border: 2px solid #11141f;
  border-radius: 50%;
  background: #4dfc1d;
  box-shadow:
    0 0 0 4px rgba(77, 252, 29, 0.13),
    0 8px 18px rgba(0, 0, 0, 0.32);
}

.design-panel :deep(.range-control input[type='range']::-moz-range-track) {
  height: 7px;
  border-radius: 999px;
  background:
    linear-gradient(90deg, rgba(77, 252, 29, 0.75), rgba(124, 92, 255, 0.75));
}

.design-panel :deep(.range-control input[type='range']::-moz-range-thumb) {
  width: 16px;
  height: 16px;
  border: 2px solid #11141f;
  border-radius: 50%;
  background: #4dfc1d;
  box-shadow:
    0 0 0 4px rgba(77, 252, 29, 0.13),
    0 8px 18px rgba(0, 0, 0, 0.32);
}

.design-panel .two-controls {
  margin-top: 10px;
}

.design-panel .two-controls :deep(.range-control) {
  margin-top: 0;
}

.design-panel :deep(.range-control.compact > span) {
  display: flex;
  align-items: center;
}

@media (max-width: 520px) {
  .design-panel .color-grid,
  .design-panel .two-controls {
    grid-template-columns: 1fr;
  }
}
</style>
