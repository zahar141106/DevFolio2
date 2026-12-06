<template>
  <svg
    class="app-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <template v-for="(item, index) in iconItems" :key="`${name}-${index}`">
      <path
        v-if="item.tag === 'path'"
        :d="item.d"
        :stroke-width="strokeWidth"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle
        v-else-if="item.tag === 'circle'"
        :cx="item.cx"
        :cy="item.cy"
        :r="item.r"
        :stroke-width="strokeWidth"
        stroke="currentColor"
      />
      <rect
        v-else-if="item.tag === 'rect'"
        :x="item.x"
        :y="item.y"
        :width="item.width"
        :height="item.height"
        :rx="item.rx"
        :stroke-width="strokeWidth"
        stroke="currentColor"
      />
      <line
        v-else-if="item.tag === 'line'"
        :x1="item.x1"
        :y1="item.y1"
        :x2="item.x2"
        :y2="item.y2"
        :stroke-width="strokeWidth"
        stroke="currentColor"
        stroke-linecap="round"
      />
    </template>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
  strokeWidth: { type: [Number, String], default: 1.8 }
})

const p = (d) => ({ tag: 'path', d })
const c = (cx, cy, r) => ({ tag: 'circle', cx, cy, r })
const r = (x, y, width, height, rx = 2) => ({ tag: 'rect', x, y, width, height, rx })
const l = (x1, y1, x2, y2) => ({ tag: 'line', x1, y1, x2, y2 })

const icons = {
  plus: [p('M12 5v14M5 12h14')],
  search: [c(11, 11, 7), p('m20 20-3.8-3.8')],
  undo: [p('M9 7 4 12l5 5'), p('M4 12h9a7 7 0 0 1 7 7')],
  redo: [p('m15 7 5 5-5 5'), p('M20 12h-9a7 7 0 0 0-7 7')],
  save: [p('M5 3h12l2 2v16H5z'), p('M8 3v6h8V3'), p('M8 21v-8h8v8')],
  download: [p('M12 3v12'), p('m7 10 5 5 5-5'), p('M5 21h14')],
  upload: [p('M12 15V3'), p('m7 8 5-5 5 5'), p('M5 21h14')],
  reset: [p('M3 12a9 9 0 1 0 3-6.7'), p('M3 4v6h6')],
  eye: [p('M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z'), c(12, 12, 2.5)],
  eyeOff: [p('M3 3l18 18'), p('M10.6 6.2A10.9 10.9 0 0 1 12 6c6 0 9.5 6 9.5 6a15.7 15.7 0 0 1-2.1 2.8'), p('M6.1 6.1C3.7 7.9 2.5 12 2.5 12s3.5 6 9.5 6a9.8 9.8 0 0 0 3.7-.7'), p('M9.9 9.9a3 3 0 0 0 4.2 4.2')],
  settings: [c(12, 12, 3), p('M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 3.4-.2-.1a1.7 1.7 0 0 0-1.9.1l-.7.4a1.7 1.7 0 0 0-.9 1.6v.2h-4v-.2a1.7 1.7 0 0 0-.9-1.6l-.7-.4a1.7 1.7 0 0 0-1.9-.1l-.2.1-2-3.4.1-.1A1.7 1.7 0 0 0 4.8 15l-.4-.7A1.7 1.7 0 0 0 3 13.4h-.2v-4H3a1.7 1.7 0 0 0 1.5-.9l.4-.7a1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-3.4.2.1a1.7 1.7 0 0 0 1.9-.1l.7-.4a1.7 1.7 0 0 0 .9-1.6V.2h4v.2a1.7 1.7 0 0 0 .9 1.6l.7.4a1.7 1.7 0 0 0 1.9.1l.2-.1 2 3.4-.1.1a1.7 1.7 0 0 0-.3 1.9l.4.7a1.7 1.7 0 0 0 1.5.9h.2v4h-.2a1.7 1.7 0 0 0-1.5.9z')],
  layers: [p('m12 3 9 5-9 5-9-5 9-5Z'), p('m3 12 9 5 9-5'), p('m3 16 9 5 9-5')],
  blocks: [r(3, 3, 7, 7, 1.5), r(14, 3, 7, 7, 1.5), r(3, 14, 7, 7, 1.5), r(14, 14, 7, 7, 1.5)],
  template: [r(3, 4, 18, 16, 2), l(3, 9, 21, 9), l(9, 9, 9, 20)],
  desktop: [r(3, 4, 18, 13, 2), p('M8 21h8M12 17v4')],
  tablet: [r(6, 2, 12, 20, 2), l(10, 18, 14, 18)],
  mobile: [r(8, 2, 8, 20, 2), l(11, 18, 13, 18)],
  play: [p('m9 7 8 5-8 5V7Z')],
  grip: [c(9, 7, .8), c(15, 7, .8), c(9, 12, .8), c(15, 12, .8), c(9, 17, .8), c(15, 17, .8)],
  copy: [r(8, 8, 11, 11, 2), p('M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3')],
  trash: [p('M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6')],
  lock: [r(5, 10, 14, 11, 2), p('M8 10V7a4 4 0 0 1 8 0v3')],
  unlock: [r(5, 10, 14, 11, 2), p('M8 10V7a4 4 0 0 1 7.2-2.4')],
  chevronDown: [p('m6 9 6 6 6-6')],
  chevronRight: [p('m9 6 6 6-6 6')],
  arrowUp: [p('m6 11 6-6 6 6'), p('M12 5v14')],
  arrowDown: [p('m6 13 6 6 6-6'), p('M12 19V5')],
  arrowLeft: [p('m11 18-6-6 6-6'), p('M5 12h14')],
  arrowRight: [p('m13 6 6 6-6 6'), p('M19 12H5')],
  alignLeft: [l(4, 6, 20, 6), l(4, 10, 15, 10), l(4, 14, 20, 14), l(4, 18, 12, 18)],
  alignCenter: [l(4, 6, 20, 6), l(7, 10, 17, 10), l(4, 14, 20, 14), l(8, 18, 16, 18)],
  alignRight: [l(4, 6, 20, 6), l(9, 10, 20, 10), l(4, 14, 20, 14), l(12, 18, 20, 18)],
  user: [c(12, 8, 4), p('M4 21a8 8 0 0 1 16 0')],
  chart: [p('M4 20V10M10 20V4M16 20v-7M22 20H2')],
  code: [p('m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14')],
  folder: [p('M3 6h7l2 2h9v11H3z')],
  bot: [r(4, 7, 16, 12, 3), c(9, 13, 1), c(15, 13, 1), p('M12 7V3M9 19v2M15 19v2')],
  mail: [r(3, 5, 18, 14, 2), p('m4 7 8 6 8-6')],
  text: [p('M5 5h14M12 5v14M8 19h8')],
  image: [r(3, 4, 18, 16, 2), c(8, 9, 1.5), p('m3 17 5-5 4 4 3-3 6 5')],
  quote: [p('M6 17H3v-4a6 6 0 0 1 6-6v3a3 3 0 0 0-3 3zM17 17h-3v-4a6 6 0 0 1 6-6v3a3 3 0 0 0-3 3z')],
  divider: [l(3, 12, 21, 12)],
  spacer: [p('M8 5h8M8 19h8M12 5v14'), p('m9 8 3-3 3 3M9 16l3 3 3-3')],
  columns: [r(3, 4, 18, 16, 2), l(12, 4, 12, 20)],
  palette: [p('M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h4a5 5 0 0 0 5-5c0-2.8-4-5-9-5Z'), c(7.5, 9, .8), c(10, 6.5, .8), c(14, 6.5, .8)],
  link: [p('M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1'), p('M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1')],
  briefcase: [r(3, 7, 18, 13, 2), p('M9 7V4h6v3M3 12h18M10 12v2h4v-2')],
  education: [p('m3 10 9-5 9 5-9 5-9-5Z'), p('M7 13v4c3 2 7 2 10 0v-4M21 10v6')],
  social: [c(12, 12, 3), c(5, 5, 2), c(19, 5, 2), c(5, 19, 2), c(19, 19, 2), p('m7 7 3 3M17 7l-3 3M7 17l3-3M17 17l-3-3')],
  warning: [p('M12 3 2 21h20L12 3Z'), p('M12 9v5'), c(12, 17.5, .6)],
  check: [p('m5 12 4 4L19 6')],
  close: [p('M6 6l12 12M18 6 6 18')],
  history: [p('M3 12a9 9 0 1 0 3-6.7'), p('M3 4v6h6'), p('M12 7v5l3 2')],
  external: [p('M14 4h6v6M20 4l-9 9'), p('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6')],
  github: [p('M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 0 1.6 1 1.6 1 .9 1.6 2.3 1.1 2.9.8.1-.7.4-1.1.7-1.4-2.3-.3-4.7-1.1-4.7-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.7 9.7 0 0 1 5 0c2-1.3 2.8-1 2.8-1a3.6 3.6 0 0 1 .1 2.7 3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.7 5 .4.3.7 1 .7 2v3c0 .3.2.6.7.5A10 10 0 0 0 12 2Z')],
  spark: [p('M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2Z'), p('m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z')],
  more: [c(5, 12, .8), c(12, 12, .8), c(19, 12, .8)]
}

const iconItems = computed(() => icons[props.name] || icons.blocks)
</script>

<style scoped>
.app-icon {
  display: block;
  flex: 0 0 auto;
}
</style>
