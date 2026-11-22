<template lang="pug">
v-card(
  style="width: 100%; height: 100%;"
  :class="settings.hidden.isAndroid15OrHigher ? 'top-android-15-or-higher' : ''"
)
  v-card-actions
    p.ml-2(style="font-size: 1.3em") {{ $t('settings.title') }}
    v-spacer
    v-btn(
      variant="text"
      @click="$router.back()"
      icon="mdi-close"
    )
  v-card-text(style="height: inherit; overflow-y: auto;")
    .settings-list
      //- 1. 外観
      .setting-item(
        v-ripple
        @click="$router.push('/settings/display')"
      )
        .icon
          v-icon mdi-palette-outline
        .text
          p.title {{ $t('settings.appearance') }}
          p.description {{ $t('settings.appearanceDesc') }}

      //- 2. 通知
      .setting-item(
        v-ripple
        @click="openNotificationSettings"
      )
        .icon
          v-icon mdi-bell-outline
        .text
          p.title {{ $t('settings.notification') }}
          p.description {{ $t('settings.notificationDesc') }}

      //- 3. チュートリアル
      .setting-item(
        v-ripple
        @click="$router.push('/tutorial?from=settings')"
      )
        .icon
          v-icon mdi-school-outline
        .text
          p.title {{ $t('settings.tutorial') }}
          p.description {{ $t('settings.tutorialDesc') }}

      //- 4. About
      .setting-item(
        v-ripple
        @click="$router.push('/about')"
      )
        .icon
          v-icon mdi-information-outline
        .text
          p.title {{ $t('settings.about') }}
          p.description {{ $t('settings.aboutDesc') }}

      //- 5. 利用規約
      .setting-item(
        v-ripple
        @click="a('https://enoki.xyz/terms')"
      )
        .icon
          v-icon mdi-file-document-outline
        .text
          p.title {{ $t('settings.terms') }}
          p.description {{ $t('settings.termsDesc') }}

      //- 6. プライバシーポリシー
      .setting-item(
        v-ripple
        @click="a('https://enoki.xyz/privacy')"
      )
        .icon
          v-icon mdi-shield-lock-outline
        .text
          p.title {{ $t('settings.privacy') }}
          p.description {{ $t('settings.privacyDesc') }}

      //- 7. 開発者オプション
      .setting-item(
        v-if="settings.developerOptions.enabled"
        v-ripple
        @click="$router.push('/settings/developer-options')"
      )
        .icon(
          style="background-color: rgba(var(--v-theme-primary), 1); color: white;"
        )
          v-icon mdi-bug-outline
        .text
          p.title {{ $t('settings.developer') }}
          p.description {{ $t('settings.developerDesc') }}

      //- 7. アカウント・ログイン関連
      //.setting-item(
        v-if="myProfile.guest"
        v-ripple
        @click="$router.push('/login')"
        )
        .icon(
          style="background-color: rgba(var(--v-theme-primary), 0.15); color: rgb(var(--v-theme-primary));"
        )
          v-icon mdi-account-circle-outline
        .text
          p.title {{ $t('settings.login') }}
          p.description {{ $t('settings.loginDesc') }}

      //.setting-item(
        v-else
        v-ripple
        @click="$router.push('/settings/profile')"
        )
        .icon(
          style="background-color: rgba(var(--v-theme-primary), 0.15); color: rgb(var(--v-theme-primary));"
        )
          v-icon mdi-shield-account-outline
        .text
          p.title {{ $t('settings.editProfile', { id: myProfile.userId }) }}
          p.description {{ $t('settings.editProfileDesc') }}

      .setting-item(
        v-if="!myProfile.guest"
        v-ripple
        @click="logoutRequest()"
      )
        .icon(style="background: rgba(var(--v-theme-error), 1); color: white;")
          v-icon mdi-logout
        .text
          p.title {{ $t('settings.logout') }}
          p.description {{ $t('settings.logoutDesc') }}

      .my-16

//- ログアウト確認ダイアログ
v-dialog(
  v-model="logoutDialog"
  max-width="400"
)
  v-card(style="border-radius: 16px;")
    v-card-title(class="headline font-weight-bold") {{ $t('settings.logoutConfirmTitle') }}
    v-card-text {{ $t('settings.logoutConfirmText') }}
    v-card-actions
      v-spacer
      v-btn(
        variant="text"
        @click="logoutDialog = false"
      ) {{ $t('common.cancel') }}
      v-btn(
        variant="flat"
        color="error"
        append-icon="mdi-logout"
        :loading="loggingOut"
        @click="logout"
      ) {{ $t('settings.logout') }}
</template>

<script lang="ts">
import { Browser } from '@capacitor/browser'
import {
  AndroidSettings,
  IOSSettings,
  NativeSettings,
} from 'capacitor-native-settings'
import { useMyProfileStore } from '@/stores/myProfile'
import { useSettingsStore } from '@/stores/settings'
import { logoutAccountFromPHP } from '@/js/contentApi'
import Setup from '@/js/setup'
import mixins from '@/mixins/mixins'
import { Capacitor } from '@capacitor/core'
import { Toast } from '@capacitor/toast'

export default {
  name: 'SettingsPage',
  mixins: [mixins],
  data() {
    return {
      logoutDialog: false,
      loggingOut: false,
      myProfile: useMyProfileStore(),
      settings: useSettingsStore(),
    }
  },
  setup() {
    Setup.setTitle('settings.title')
    Setup.setDescription('settings.description')
  },
  mounted() {
    this.setTitle('settings.title')
  },
  methods: {
    logoutRequest() {
      this.logoutDialog = true
    },
    async logout() {
      this.loggingOut = true
      try {
        await logoutAccountFromPHP()
        this.logoutDialog = false
        await Toast.show({ text: this.$t('settings.loggedOut') })
        this.$router.push('/')
      } catch (e: any) {
        await Toast.show({ text: e.message || this.$t('settings.logoutFailed') })
      } finally {
        this.loggingOut = false
      }
    },
    async openNotificationSettings() {
      if (Capacitor.isNativePlatform()) {
        try {
          if (Capacitor.getPlatform() === 'android') {
            await NativeSettings.openAndroid({
              option: AndroidSettings.AppNotification,
            })
          } else {
            await NativeSettings.openIOS({
              option: IOSSettings.App,
            })
          }
        } catch {
          await Toast.show({ text: this.$t('settings.cannotOpenSettings') })
        }
      } else {
        await Toast.show({ text: this.$t('settings.notificationInBrowser') })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.settings-list {
  max-width: 600px;
  margin: 0 auto;

  .setting-item {
    display: flex;
    align-items: center;
    padding: 16px;
    border-radius: 12px;
    margin-bottom: 8px;
    cursor: pointer;
    background: rgba(var(--v-theme-surface), 0.6);
    transition: background 0.15s ease;

    &:hover {
      background: rgba(var(--v-theme-on-surface), 0.05);
    }

    .icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      background: rgba(var(--v-theme-on-surface), 0.08);
      flex-shrink: 0;
    }

    .text {
      flex: 1;

      .title {
        font-size: 0.9em;
        font-weight: 500;
        margin: 0 0 2px;
      }

      .description {
        font-size: 0.6em;
        opacity: 0.7;
        margin: 0;
      }
    }
  }
}
</style>
