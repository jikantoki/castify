<template lang="pug">
v-card.privacy-page-root(
  style="width: 100%; height: 100%;"
  :class="settings.hidden.isAndroid15OrHigher ? 'top-android-15-or-higher' : ''"
)
  //- トップバー
  v-card-actions.privacy-page-header
    v-btn(
      icon="mdi-arrow-left"
      variant="text"
      @click="handleBack"
    )
    p.header-title {{ $t('privacy.t001') }}
    v-spacer
    v-btn(
      icon="mdi-share-variant"
      variant="text"
      @click="sharePage"
    )

  //- メインスクロールエリア
  v-card-text.privacy-page-content(ref="contentContainer")
    .content-wrapper
      h1.main-title {{ $t('privacy.t001') }}

      //- 目次カード
      v-card.toc-card.my-4(variant="outlined")
        v-card-item.toc-header.mx-4.my-2(@click="isTocOpen = !isTocOpen")
          template(#prepend)
            v-icon(color="primary") mdi-format-list-bulleted
          v-card-title.toc-title {{ $t('privacy.t002') }}
          template(#append)
            v-btn(
              variant="text"
              icon
              size="small"
            )
              v-icon {{ isTocOpen ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
        v-expand-transition
          div(v-show="isTocOpen")
            v-divider
            v-card-text.toc-body
              ul.toc-list
                li
                  a.toc-link(@click.prevent="scrollToSection('intro')") {{ $t('privacy.t003') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('collected-data')") {{ $t('privacy.t004') }}
                  ul.toc-sub-list
                    li
                      a.toc-link(@click.prevent="scrollToSection('third-party-links')") {{ $t('privacy.t005') }}
                    li
                      a.toc-link(@click.prevent="scrollToSection('admob-info')") {{ $t('privacy.t006') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('personal-info')") {{ $t('privacy.t007') }}
                  ul.toc-sub-list
                    li
                      a.toc-link(@click.prevent="scrollToSection('location-info')") {{ $t('privacy.t008') }}
                    li
                      a.toc-link(@click.prevent="scrollToSection('ip-info')") {{ $t('privacy.t009') }}
                    li
                      a.toc-link(@click.prevent="scrollToSection('camera-info')") {{ $t('privacy.t010') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('data-usage')") {{ $t('privacy.t011') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('security')") {{ $t('privacy.t012') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('sharing')") {{ $t('privacy.t013') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('deletion')") {{ $t('privacy.t014') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('children')") {{ $t('privacy.t015') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('links')") {{ $t('privacy.t016') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('changes')") {{ $t('privacy.t017') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('contact')") {{ $t('privacy.t018') }}

      //- 1. はじめに
      section#intro.privacy-section
        h2.section-title {{ $t('privacy.t019') }}
        p.section-p {{ $t('privacy.t020') }}
        p.section-p {{ $t('privacy.t021') }}
        p.section-p {{ $t('privacy.t022') }}

      v-divider.my-6

      //- 2. 収集するデータ
      section#collected-data.privacy-section
        h2.section-title {{ $t('privacy.t023') }}
        p.section-p {{ $t('privacy.t024') }}
        p.section-p {{ $t('privacy.t025') }}

        h3#third-party-links.sub-title {{ $t('privacy.t026') }}
        .link-cards.my-3
          v-btn.external-btn.mr-2.mb-2(
            variant="tonal"
            prepend-icon="mdi-shield-account-outline"
            append-icon="mdi-open-in-new"
            @click="openURL('https://policies.google.com/privacy')"
          ) AdMob {{ $t('privacy.t001') }}
          v-btn.external-btn.mb-2(
            variant="tonal"
            prepend-icon="mdi-twitter"
            append-icon="mdi-open-in-new"
            @click="openURL('https://twitter.com/en/privacy')"
          ) Twitter {{ $t('privacy.t001') }}

        h3#admob-info.sub-title {{ $t('privacy.t029') }}
        ul.privacy-list
          li Cookie
          li {{ $t('privacy.t030') }}
          li {{ $t('privacy.t031') }}

      v-divider.my-6

      //- 3. アプリケーションが収集する可能性のある個人情報
      section#personal-info.privacy-section
        h2.section-title {{ $t('privacy.t032') }}
        p.section-p {{ $t('privacy.t033') }}

        h3#location-info.sub-title {{ $t('privacy.t034') }}
        p.section-p {{ $t('privacy.t035') }}
        ul.privacy-list
          li {{ $t('privacy.t036') }}
          li {{ $t('privacy.t037') }}
          li {{ $t('privacy.t038') }}
        p.section-p {{ $t('privacy.t039') }}
        ul.privacy-list
          li {{ $t('privacy.t040') }}
          li {{ $t('privacy.t041') }}
          li {{ $t('privacy.t042') }}
          li {{ $t('privacy.t043') }}
        p.section-note {{ $t('privacy.t044') }}

        h3#ip-info.sub-title {{ $t('privacy.t045') }}
        p.section-p {{ $t('privacy.t046') }}
        ul.privacy-list
          li {{ $t('privacy.t047') }}
          li {{ $t('privacy.t048') }}
        p.section-p {{ $t('privacy.t049') }}
        ul.privacy-list
          li {{ $t('privacy.t050') }}
          li {{ $t('privacy.t051') }}

        h3#camera-info.sub-title {{ $t('privacy.t052') }}
        p.section-p {{ $t('privacy.t053') }}
        ul.privacy-list
          li {{ $t('privacy.t054') }}
          li {{ $t('privacy.t055') }}
          li {{ $t('privacy.t056') }}
        p.section-p {{ $t('privacy.t057') }}
        ul.privacy-list
          li {{ $t('privacy.t058') }}
          li {{ $t('privacy.t059') }}
          li {{ $t('privacy.t043') }}

      v-divider.my-6

      //- 4. 収集した情報の利用方法
      section#data-usage.privacy-section
        h2.section-title {{ $t('privacy.t060') }}
        p.section-p {{ $t('privacy.t061') }}
        ul.privacy-list
          li {{ $t('privacy.t062') }}
          li {{ $t('privacy.t063') }}
          li {{ $t('privacy.t064') }}
          li {{ $t('privacy.t065') }}
          li {{ $t('privacy.t066') }}
          li {{ $t('privacy.t067') }}
        p.section-p.mt-3 {{ $t('privacy.t068') }}

      v-divider.my-6

      //- 5. お客様の情報を保護する方法
      section#security.privacy-section
        h2.section-title {{ $t('privacy.t069') }}
        p.section-p {{ $t('privacy.t070') }}
        p.section-p {{ $t('privacy.t071') }}

      v-divider.my-6

      //- 6. お客様の情報を共有する方法
      section#sharing.privacy-section
        h2.section-title {{ $t('privacy.t072') }}
        p.section-p {{ $t('privacy.t073') }}

      v-divider.my-6

      //- 7. 情報の削除について
      section#deletion.privacy-section
        h2.section-title {{ $t('privacy.t074') }}
        p.section-p {{ $t('privacy.t075') }}
        p.section-p {{ $t('privacy.t076') }}

      v-divider.my-6

      //- 8. 個人データに関する詳細情報
      section#children.privacy-section
        h2.section-title {{ $t('privacy.t077') }}
        p.section-p {{ $t('privacy.t078') }}

      v-divider.my-6

      //- 9. 他のサイトへのリンク
      section#links.privacy-section
        h2.section-title {{ $t('privacy.t079') }}
        p.section-p {{ $t('privacy.t080') }}
        p.section-p {{ $t('privacy.t081') }}

      v-divider.my-6

      //- 10. このプライバシーポリシーの変更
      section#changes.privacy-section
        h2.section-title {{ $t('privacy.t082') }}
        p.section-p {{ $t('privacy.t083') }}
        p.section-p {{ $t('privacy.t084') }}

      v-divider.my-6

      //- 11. お問い合わせ方法
      section#contact.privacy-section
        h2.section-title {{ $t('privacy.t085') }}
        p.section-p {{ $t('privacy.t086') }}
        .contact-box.my-4
          v-btn(
            color="primary"
            variant="flat"
            prepend-icon="mdi-email-outline"
            @click="openURL('mailto:info@example.com')"
          ) info@example.com

      .footer-spacer.my-16
</template>

<script lang="ts">
import { Browser } from '@capacitor/browser'
import { Share } from '@capacitor/share'
import { Toast } from '@capacitor/toast'
import { getAppShareUrl } from '@/utils/url'
import { useSettingsStore } from '@/stores/settings'
import Setup from '@/js/setup'
import mixins from '@/mixins/mixins'

export default {
  name: 'PrivacyPage',
  mixins: [mixins],
  data() {
    return {
      settings: useSettingsStore(),
      isTocOpen: true,
    }
  },
  setup() {
    Setup.setTitle('privacy.t001')
    Setup.setDescription('privacy.description')
  },
  async mounted() {
    this.setTitle('privacy.t001')

    // 開発者オプション（ノッチ対応）
    const developerOptions = localStorage.getItem('developerOptions')
    if (developerOptions) {
      try {
        const options = JSON.parse(developerOptions)
        if (options.statusBarNotch !== undefined) {
          this.settings.hidden.isAndroid15OrHigher = options.statusBarNotch
        }
      } catch (e) {
        console.error(e)
      }
    }
  },
  methods: {
    handleBack() {
      if (window.history.length > 1) {
        this.$router.back()
      } else {
        this.$router.push('/')
      }
    },
    async sharePage() {
      const shareUrl = getAppShareUrl('/privacy')
      try {
        await Share.share({
          title: this.$t('privacy.t001'),
          text: this.$t('privacy.shareText'),
          url: shareUrl,
          dialogTitle: this.$t('about.share'),
        })
      } catch {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(shareUrl)
          await Toast.show({ text: this.$t('about.urlCopied') })
        }
      }
    },
    async openURL(url: string) {
      if (url.startsWith('mailto:')) {
        window.location.href = url
        return
      }
      try {
        await Browser.open({ url })
      } catch {
        window.open(url, '_blank', 'noopener,noreferrer')
      }
    },
    scrollToSection(id: string) {
      const element = document.getElementById(id)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.privacy-page-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  height: 100dvh;
  position: relative;
  overflow: hidden;

  .privacy-page-header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 56px;
    padding: 0 12px;
    border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
    background-color: rgba(var(--v-theme-surface), 0.6);
    backdrop-filter: blur(6px);
    z-index: 20;
    flex-shrink: 0;

    .header-title {
      font-size: 1.15em;
      font-weight: 800;
      margin-left: 8px;
    }
  }

  .privacy-page-content {
    flex: 1;
    height: 100%;
    overflow-y: auto;
    padding: 72px 20px 80px;
    line-height: 1.8;
    scroll-behavior: smooth;

    .content-wrapper {
      max-width: 800px;
      margin: 0 auto;
    }

    .main-title {
      font-size: 1.8em;
      font-weight: 800;
      margin: 16px 0;
      letter-spacing: -0.02em;
    }

    .toc-card {
      border-radius: 12px;
      background-color: rgba(var(--v-theme-surface), 0.35);
      border: 1px solid rgba(var(--v-theme-on-surface), 0.3);

      .toc-header {
        cursor: pointer;
        user-select: none;

        .toc-title {
          font-size: 1.05em;
          font-weight: 700;
        }
      }

      .toc-body {
        padding: 12px 20px;

        .toc-list {
          list-style-type: none;
          padding-left: 4px;

          li {
            margin-bottom: 6px;

            .toc-link {
              color: rgb(var(--v-theme-primary));
              text-decoration: none;
              cursor: pointer;
              font-weight: 500;
              transition: opacity 0.2s;

              &:hover {
                text-decoration: underline;
                opacity: 0.8;
              }
            }
          }

          .toc-sub-list {
            list-style-type: none;
            padding-left: 20px;
            margin-top: 4px;

            li {
              margin-bottom: 4px;
              font-size: 0.95em;
            }
          }
        }
      }
    }

    .privacy-section {
      margin-top: 24px;
      scroll-margin-top: 20px;

      .section-title {
        font-size: 1.35em;
        font-weight: 700;
        margin-bottom: 12px;
        padding-bottom: 4px;
        border-left: 4px solid rgb(var(--v-theme-primary));
        padding-left: 10px;
      }

      .sub-title {
        font-size: 1.1em;
        font-weight: 700;
        margin-top: 16px;
        margin-bottom: 8px;
        color: rgba(var(--v-theme-on-surface), 0.9);
      }

      .section-p {
        margin-bottom: 12px;
        color: rgba(var(--v-theme-on-surface), 0.87);
        word-break: break-word;
      }

      .section-note {
        margin: 12px 0;
        padding: 8px 12px;
        border-radius: 6px;
        background-color: rgba(var(--v-theme-primary), 0.08);
        font-size: 0.95em;
        color: rgba(var(--v-theme-on-surface), 0.9);
      }

      .privacy-list {
        padding-left: 24px;
        margin-bottom: 16px;

        li {
          margin-bottom: 6px;
          color: rgba(var(--v-theme-on-surface), 0.87);
        }
      }

      .link-cards {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;

        .external-btn {
          text-transform: none;
          font-weight: 600;
        }
      }

      .contact-box {
        margin-top: 8px;
      }
    }
  }
}

.top-android-15-or-higher {
  height: calc(100vh - 40px - 16px) !important;
  height: calc(100dvh - 40px - 16px) !important;
}
</style>
