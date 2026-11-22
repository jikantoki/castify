<template lang="pug">
v-card.terms-page-root(
  style="width: 100%; height: 100%;"
  :class="settings.hidden.isAndroid15OrHigher ? 'top-android-15-or-higher' : ''"
)
  //- トップバー
  v-card-actions.terms-page-header
    v-btn(
      icon="mdi-arrow-left"
      variant="text"
      @click="handleBack"
    )
    p.header-title {{ $t('terms.t001') }}
    v-spacer
    v-btn(
      icon="mdi-share-variant"
      variant="text"
      @click="sharePage"
    )

  //- メインスクロールエリア
  v-card-text.terms-page-content(ref="contentContainer")
    .content-wrapper
      h1.main-title {{ $t('terms.t002') }}

      //- イントロカード
      v-card.intro-card.mb-6(variant="tonal" color="primary")
        v-card-text.d-flex.align-start
          v-icon.mr-3.mt-1(size="28") mdi-shield-check-outline
          div
            p.intro-text
              | {{ $t('terms.t003') }}
            p.intro-text.mb-0
              | {{ $t('terms.t004') }}

      //- 目次カード
      v-card.toc-card.my-4(variant="outlined")
        v-card-item.toc-header.mx-4.my-2(@click="isTocOpen = !isTocOpen")
          template(#prepend)
            v-icon(color="primary") mdi-format-list-bulleted
          v-card-title.toc-title {{ $t('terms.t005') }}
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
                  a.toc-link(@click.prevent="scrollToSection('prohibited')") {{ $t('terms.t006') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('trouble')") {{ $t('terms.t007') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('violation')") {{ $t('terms.t008') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('privacy')") {{ $t('terms.t009') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('changes')") {{ $t('terms.t010') }}
                li
                  a.toc-link(@click.prevent="scrollToSection('contact')") {{ $t('terms.t011') }}

      //- 1. ざっくり、こういうのはやめてね！
      section#prohibited.terms-section
        h2.section-title {{ $t('terms.t012') }}
        p.section-p
          | {{ $t('terms.t013') }}

        v-card.rule-card.my-3(variant="outlined" style="border: 1px solid rgba(var(--v-theme-on-surface), 0.3)")
          v-list.rule-list(density="comfortable")
            v-list-item
              template(#prepend)
                v-icon(color="error") mdi-close-circle-outline
              v-list-item-title {{ $t('terms.t014') }}
              v-list-item-subtitle {{ $t('terms.t015') }}
            v-divider
            v-list-item
              template(#prepend)
                v-icon(color="error") mdi-close-circle-outline
              v-list-item-title {{ $t('terms.t016') }}
              v-list-item-subtitle {{ $t('terms.t017') }}
            v-divider
            v-list-item
              template(#prepend)
                v-icon(color="error") mdi-close-circle-outline
              v-list-item-title {{ $t('terms.t018') }}
              v-list-item-subtitle {{ $t('terms.t019') }}
            v-divider
            v-list-item
              template(#prepend)
                v-icon(color="error") mdi-close-circle-outline
              v-list-item-title {{ $t('terms.t020') }}
              v-list-item-subtitle {{ $t('terms.t021') }}

      v-divider.my-6

      //- 2. 何かあった時は
      section#trouble.terms-section
        h2.section-title {{ $t('terms.t022') }}
        p.section-p
          | {{ $t('terms.t023') }}

        .card-grid.my-3
          v-card.action-card.pa-2(variant="outlined" style="border: 1px solid rgba(var(--v-theme-on-surface), 0.3)")
            v-card-item
              template(#prepend)
                v-avatar(color="primary" variant="tonal" size="36")
                  v-icon mdi-message-text-fast-outline
              v-card-title {{ $t('terms.t024') }}
            v-card-text
              | {{ $t('terms.t025') }}

          v-card.action-card.mt-3.pa-2(variant="outlined" style="border: 1px solid rgba(var(--v-theme-on-surface), 0.3)")
            v-card-item
              template(#prepend)
                v-avatar(color="info" variant="tonal" size="36")
                  v-icon mdi-handshake-outline
              v-card-title {{ $t('terms.t026') }}
            v-card-text
              | {{ $t('terms.t027') }}

          v-card.action-card.mt-3.pa-2(variant="outlined" style="border: 1px solid rgba(var(--v-theme-on-surface), 0.3)")
            v-card-item
              template(#prepend)
                v-avatar(color="warning" variant="tonal" size="36")
                  v-icon mdi-alert-circle-outline
              v-card-title {{ $t('terms.t028') }}
            v-card-text
              | {{ $t('terms.t029') }}

      v-divider.my-6

      //- 3. 運営が被害を受けたと認定した場合
      section#violation.terms-section
        h2.section-title {{ $t('terms.t030') }}
        p.section-p
          | {{ $t('terms.t031') }}

        .warning-container.my-3
          v-card.warning-box(variant="tonal" color="error")
            v-card-text
              .d-flex.align-start.mb-3.pa-2
                v-icon.mr-3.mt-1(color="error") mdi-shield-alert-outline
                div
                  h3.warning-heading {{ $t('terms.t032') }}
                  p.warning-p
                    | {{ $t('terms.t033') }}

              v-divider.my-2

              .d-flex.align-start.my-3.pa-2
                v-icon.mr-3.mt-1(color="error") mdi-gavel
                div
                  h3.warning-heading {{ $t('terms.t034') }}
                  p.warning-p
                    | {{ $t('terms.t035') }}

              v-divider.my-2

              .d-flex.align-start.mt-3.pa-2
                v-icon.mr-3.mt-1(color="success") mdi-hand-heart-outline
                div
                  h3.warning-heading(style="color: rgb(var(--v-theme-success))") {{ $t('terms.t036') }}
                  p.warning-p
                    | {{ $t('terms.t037') }}

      v-divider.my-6

      //- 4. プライバシーポリシー
      section#privacy.terms-section
        h2.section-title {{ $t('terms.t009') }}
        p.section-p
          | {{ $t('terms.t038') }}

        v-card.privacy-jump-card.my-4.pa-4(
          variant="outlined"
          v-ripple
          style="border: 1px solid rgba(var(--v-theme-on-surface), 0.3)"
          @click="$router.push('/privacy')"
        )
          v-card-item
            template(#prepend)
              v-avatar.mr-2(color="primary" variant="flat")
                v-icon(color="white") mdi-shield-lock-outline
            v-card-title {{ $t('terms.t039') }}
            v-card-subtitle {{ $t('terms.t040') }}
            template(#append)
              v-icon(color="primary") mdi-chevron-right

      v-divider.my-6

      //- 5. 利用規約の変更
      section#changes.terms-section
        h2.section-title {{ $t('terms.t010') }}
        p.section-p
          | {{ $t('terms.t041') }}
        p.section-p
          | {{ $t('terms.t042') }}

      v-divider.my-6

      //- 6. お問い合わせ窓口
      section#contact.terms-section
        h2.section-title {{ $t('terms.t011') }}
        p.section-p
          | {{ $t('terms.t043') }}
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
  name: 'TermsPage',
  mixins: [mixins],
  data() {
    return {
      settings: useSettingsStore(),
      isTocOpen: true,
    }
  },
  setup() {
    Setup.setTitle('terms.t001')
    Setup.setDescription('terms.description')
  },
  async mounted() {
    this.setTitle('terms.t001')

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
      const shareUrl = getAppShareUrl('/terms')
      try {
        await Share.share({
          title: this.$t('terms.t001'),
          text: this.$t('terms.shareText'),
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
.terms-page-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  height: 100dvh;
  position: relative;
  overflow: hidden;

  .terms-page-header {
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

  .terms-page-content {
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

    .intro-card {
      border-radius: 12px;

      .intro-text {
        font-size: 0.95em;
        line-height: 1.6;
        color: rgba(var(--v-theme-on-surface), 0.9);
      }
    }

    .toc-card {
      border-radius: 12px;
      border: 1px solid rgba(var(--v-theme-on-surface), 0.3);
      background-color: rgba(var(--v-theme-surface), 0.35);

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
        }
      }
    }

    .terms-section {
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

      .section-p {
        margin-bottom: 12px;
        color: rgba(var(--v-theme-on-surface), 0.87);
        word-break: break-word;
      }

      .rule-card {
        border-radius: 12px;
        overflow: hidden;

        .rule-list {
          padding: 0;

          .v-list-item {
            padding: 12px 16px;
          }

          .v-list-item-title {
            font-weight: 700;
            font-size: 1em;
          }

          .v-list-item-subtitle {
            font-size: 0.85em;
            opacity: 0.8;
            margin-top: 2px;
          }
        }
      }

      .card-grid {
        .action-card {
          border-radius: 12px;

          .v-card-title {
            font-size: 1.05em;
            font-weight: 700;
          }
        }
      }

      .warning-container {
        .warning-box {
          border-radius: 12px;

          .warning-heading {
            font-size: 1em;
            font-weight: 700;
            margin-bottom: 4px;
          }

          .warning-p {
            font-size: 0.9em;
            line-height: 1.6;
            margin-bottom: 0;
            opacity: 0.9;
          }
        }
      }

      .privacy-jump-card {
        border-radius: 12px;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
