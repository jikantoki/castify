<template lang="pug">
v-card(
  style="width: 100%; height: 100%;"
  :class="settings.hidden.isAndroid15OrHigher ? 'top-android-15-or-higher' : ''"
  )
  v-card-actions
    p.ml-2(style="font-size: 1.3em") {{ $t('display.title') }}
    v-spacer
    v-btn(
      text
      @click="$router.back()"
      icon="mdi-close"
      )
  v-card-text(style="height: inherit; overflow-y: auto;")
    .settings-list
      .setting-item
        .icon
          v-icon mdi-theme-light-dark
        .text
          p.title {{ $t('display.theme') }}
          p.description {{ $t('display.themeDesc') }}
      .setting-button-item.mb-4
        .li(
          v-ripple
          :class="settings.display.theme === 'system' ? 'selected' : null"
          @click="settings.display.theme = 'system'"
          )
          v-icon(size="x-large") mdi-brightness-auto
          p {{ $t('display.system') }}
        .li(
          v-ripple
          :class="settings.display.theme === 'light' ? 'selected' : null"
          @click="settings.display.theme = 'light'"
          )
          v-icon(size="x-large") mdi-brightness-7
          p {{ $t('display.light') }}
        .li(
          v-ripple
          :class="settings.display.theme === 'dark' ? 'selected' : null"
          @click="settings.display.theme = 'dark'"
          )
          v-icon(size="x-large") mdi-brightness-3
          p {{ $t('display.dark') }}
    .settings-list
      .setting-item
        .icon
          v-icon mdi-view-dashboard-outline
        .text
          p.title {{ $t('display.viewMode') }}
          p.description {{ $t('display.viewModeDesc') }}
      .setting-button-item.mb-4
        .li(
          v-ripple
          :class="(settings.display.viewMode || 'grid') === 'grid' ? 'selected' : null"
          @click="settings.setViewMode('grid')"
          )
          v-icon(size="x-large") mdi-view-grid
          p {{ $t('display.grid') }}
        .li(
          v-ripple
          :class="settings.display.viewMode === 'list' ? 'selected' : null"
          @click="settings.setViewMode('list')"
          )
          v-icon(size="x-large") mdi-view-list
          p {{ $t('display.list') }}
    .settings-list
      .setting-item
        .icon
          v-icon mdi-translate-variant
        .text
          p.title {{ $t('display.language') }}
          p.description {{ $t('display.languageDesc') }}
      v-select(
        label="Language"
        :items="languageItems"
        item-title="title"
        item-value="value"
        v-model="settings.display.language"
      )
    .settings-list.mt-4
      .setting-item
        .icon
          v-icon mdi-cellphone-lock
        .text
          .d-flex.align-center.gap-2
            p.title {{ $t('display.keepScreenOn') }}
            v-chip(size="x-small" color="primary" variant="flat") Android
          p.description {{ $t('display.keepScreenOnDesc') }}
      v-switch(
        v-model="settings.display.keepScreenOn"
        color="primary"
        hide-details
        inset
      )
      .my-16
</template>

<script lang="ts">
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { useSettingsStore } from '@/stores/settings'
import Setup from '@/js/setup'
import mixins from '@/mixins/mixins'

export default {
  mixins: [mixins],
  data() {
    return {
      settings: useSettingsStore(),
    }
  },
  computed: {
    /** 言語の選択肢（言語名はそれぞれの言語で表記） */
    languageItems(): { title: string; value: string }[] {
      return [
        { title: this.$t('display.languageAuto'), value: 'auto' },
        { title: '日本語', value: 'ja' },
        { title: 'English', value: 'en' },
      ]
    },
  },
  watch: {
    settings: {
      handler() {
        switch (this.settings.display.theme) {
          case 'light': {
            this.$vuetify.theme.change('light')
            if (Capacitor.getPlatform() !== 'web') {
              StatusBar.setStyle({ style: Style.Light })
            }
            break
          }
          case 'dark': {
            this.$vuetify.theme.change('dark')
            if (Capacitor.getPlatform() !== 'web') {
              StatusBar.setStyle({ style: Style.Dark })
            }

            break
          }
          case 'system': {
            const systemTheme = window.matchMedia(
              '(prefers-color-scheme: dark)',
            ).matches
            if (systemTheme) {
              if (Capacitor.getPlatform() !== 'web') {
                StatusBar.setStyle({ style: Style.Dark })
              }
              this.$vuetify.theme.change('dark')
            } else {
              if (Capacitor.getPlatform() !== 'web') {
                StatusBar.setStyle({ style: Style.Light })
              }

              this.$vuetify.theme.change('light')
            }
            break
          }
          // No default
        }
      },
      deep: true,
    },
  },
  setup() {
    //サーバーサイドで仮のタイトルを設定、mountedで言語ごとに再設定する
    Setup.setTitle('display.title')
    Setup.setDescription('display.description')
  },
  async mounted() {
    this.setTitle('display.title')
  },
}
</script>

<style lang="scss" scoped>
.settings-list {
  display: flex;
  flex-direction: column;
  gap: 1em;
  .setting-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1em;
    padding: 1em;
    border-radius: 8px;
    cursor: pointer;
    .icon {
      background: rgba(var(--v-theme-on-surface), 0.1);
      border-radius: 50%;
      width: 40px;
      min-width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .text {
      .title {
        font-weight: bold;
        font-size: 0.7em;
        margin-bottom: 0.5em;
      }
      .description {
        font-size: 0.5em;
        color: #666;
      }
    }
  }
}

.setting-button-item {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  margin: 0 1em;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.3);
  .li {
    width: 33%;
    text-align: center;
    cursor: pointer;
    .v-icon {
      margin: 8px;
    }
    p {
      margin: 0;
      padding: 0.5em 0;
    }
    &.selected {
      background-color: rgba(var(--v-theme-primary), 0.3);
    }
  }
}

.top-android-15-or-higher {
  height: calc(100vh - 40px - 16px) !important;
  height: calc(100dvh - 40px - 16px) !important;
}
</style>
