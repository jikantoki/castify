<template lang="pug">
.user-page(v-if="param" style="height: 85vh; height: 85dvh;")
  v-card-actions
    p.ml-2(style="font-size: 1.3em") {{ $t('user.title') }}
    v-spacer
    v-btn(
      text
      @click="$router.push('/')"
      icon="mdi-close"
      )
  .profile-zone(
    style="overflow-y: auto; height: 100%;"
    )
    .cover
      img.cover-img(
        v-if="userData && userData.coverImg"
        :src="userData.coverImg"
        onerror="this.src='/img/default_cover.jpg'"
        )
      img.cover-img(v-else src="/img/default_cover.jpg")
    .icon-and-follow.px-2
      .icon
        img.icon-img(
          v-if="userData && userData.icon"
          :src="userData.icon"
          onerror="this.src='/account_default.jpg'"
          )
        img.icon-img(v-else src="/account_default.jpg")
      .button(v-if="loading")
        v-btn.follow-button(
            loading
          ) {{ $t('user.friendRequest') }}
      .button(v-if="!loading")
        v-btn.follow-button(
          v-if="myProfile.userId == param.userId && !myProfile.guest"
          @click="$router.push('/settings/profile')"
        ) {{ $t('user.editProfile') }}
        .follow-button-cover(
          v-else-if="myProfile.userId && !myProfile.guest"
          )
          v-btn.follow-button(
            v-if="userData && userData.friendStatus === 'friend'"
            disabled
            ) {{ $t('user.alreadyFriend') }}
          v-btn.follow-button(
            v-else-if="userData && userData.friendStatus"
            disabled
            ) {{ $t('user.requesting') }}
          v-btn.follow-button(
            v-else
            @click="friendRequest(param.userId)"
            :loading="followLoadingNow"
            ) {{ $t('user.friendRequest') }}
        v-btn.follow-button(
          v-else
          @click="$router.push('/login')"
          ) {{ $t('user.loginToRequest') }}
    .name-and-id.mx-2.mt-2
      .name.text-h5(v-if="!userData")
        ContentLoader.text-h5.loading-text(width="3em")
      .name.text-h5(v-else-if="userData && userData.status != 'ng'") {{ userData.name ? userData.name : userData.userId }}
      .name.text-h5(v-else) unknown user
      .id.text-h7(v-if="!userData")
        ContentLoader.text-h7.loading-text(width="6em")
      .id.text-h7(v-else-if="userData && userData.status != 'ng'") @{{ userData.userId }}
      .id.text-h7(v-else) @unknown
    .message.mx-2.mb-4
      .message-content(v-if="loading") {{ $t('user.loading') }}
      .message-content(v-else-if="userData && userData.status != 'ng'" v-html="userData.message ? userData.message : $t('user.noMessage')")
      .message-content(v-else) {{ $t('user.notExist') }}
    //-.createdat.mx-2(v-show="!loading")
      p(
        v-if="userData && userData.status != 'ng'"
        ) {{ new Date(userData.createdAt * 1000) }}からエノキ電気 公式ホームページを利用しています
    //.share-and-sns-links.px-2(v-show="userData")
      .share-buttons
        v-btn.mx-2(
          small
          icon="mdi-twitter"
          color="#1DA1F2"
          :href="`https://twitter.com/`"
        )
        v-btn.mx-2(
          small
          icon="mdi-facebook"
          color="#3b5998"
          :href="`https://facebook.com/`"
        )
        v-btn.mx-2(
          small
          icon="mdi-instagram"
          color="#fc2d9f"
          :href="`https://instagram.com/`"
        )
        v-btn.mx-2(
          small
          icon="mdi-youtube"
          color="#FF0033"
          :href="`https://youtube.com/`"
        )
        v-btn.mx-2(
          small
          icon="mdi-chat"
          color="#06C755"
          :href="`https://lin.ee/`"
        )
        v-btn.mx-2(
          small
          icon="mdi-gmail"
          color="#DC483C"
          :href="`mailto:info@enoki.xyz`"
        )
        v-btn.mx-2(
          small
          icon="mdi-earth"
          color="#1ef783"
          :href="`https://enoki.xyz`"
        )
        v-btn.mx-2(
          small
          icon="mdi-share-variant"
          color="#f7e91e"
          @click="shareMyLinkDialog = true"
        )
    .canvas.ma-4(
      style="display: flex; flex-direction: column; align-items: center"
    )
      p.ma-2(
        style="font-size: 1.5em;"
        v-show="!noAccountExist"
      ) {{ $t('user.shareProfile') }}
      p.ma-2(
        style="font-size: 1.5em;"
        v-show="noAccountExist"
      ) {{ $t('user.notExist') }}
      v-btn.ma-2(
        @click="copy(this.myLink)"
        append-icon="mdi-share-variant"
        style="background-color: rgb(var(--v-theme-primary)); color: white; border-radius: 8px;"
        size="large"
        v-show="!noAccountExist"
      ) {{ $t('user.share') }}
      v-btn.ma-2(
        @click="$router.push('/')"
        append-icon="mdi-home-outline"
        style="background-color: rgb(var(--v-theme-primary)); color: white; border-radius: 8px;"
        size="large"
        v-show="noAccountExist"
      ) {{ $t('user.backToTop') }}
      canvas#qr-canvas.ma-2(
        v-show="!qrLoading && myProfile.userId == param.userId"
        style="border-radius: 10%; max-width: 20em; max-height: 20em;"
      )
      .qr-loading.ma-2(
        v-show="qrLoading && myProfile.userId == param.userId"
        style="width: 70vw; height: 70vw; max-width: 20em; max-height: 20em; background-color: white; border-radius: 10%; display: flex; flex-direction: column; align-items: center; justify-content: center;"
      )
        v-progress-circular.my-4(
          indeterminate
          :size="64"
          color="black"
          )
        p.my-4(
          style="color: black;"
        ) {{ $t('user.qrLoading') }}
      .my-16.text-h4(
        v-show="myProfile.userId != param.userId"
        style="text-align: center;"
      ) {{ $t('user.makeFriends') }}
v-dialog(
  v-model="isInvalid"
  style="max-width: 500px;"
  persistent
  )
  v-card
    v-card-title {{ $t('user.restricted') }}
    v-card-text {{ $t('user.restrictedText') }}
    v-card-actions
      v-spacer
      v-btn(@click="$router.back()" prepend-icon="mdi-arrow-left") {{ $t('user.back') }}
      v-btn(
        @click="a('/login')"
        prepend-icon="mdi-login"
        style="background-color: var(--accent-color); color: white;"
        ) {{ $t('user.login') }}
v-dialog(v-model="shareMyLinkDialog")
  v-card(width="85vw")
    v-card-title {{ $t('user.shareProfile') }}
    v-card-text
      p.mb-4 {{ $t('user.copyAndShare') }}
      v-btn.mb-4(
        @click="copy(this.myLink)"
        append-icon="mdi-share-variant"
        style="color: white;"
        color="var(--accent-color)"
      ) {{ $t('user.shareBtn') }}
      pre.pa-4(
        style="border-radius: var(--border-radius);"
      ) {{ myLink }}
    v-card-actions
      v-btn(
        @click="shareMyLinkDialog = false"
        variant="elevated"
        append-icon="mdi-check"
        style="color: white;"
        color="var(--accent-color)"
      ) {{ $t('common.close') }}
v-dialog(v-model="followDialogMessage")
  v-card
    v-card-title {{ $t('user.friendRequest') }}
    v-card-text
      p {{ followDialogMessage }}
    v-card-actions
      v-spacer
      v-btn(
        @click="followDialogMessage = null"
        style="background-color: rgb(var(--v-theme-primary));"
      ) {{ $t('common.close') }}
</template>

<script lang="ts">
import { App } from '@capacitor/app'
// import webpush from '@/js/webpush'
// import { Clipboard } from '@capacitor/clipboard'
import Setup from '@/js/setup'
import { Share } from '@capacitor/share'
import QRCode from 'qrcode'
import mixins from '@/mixins/mixins'
import { useMyProfileStore } from '@/stores/myProfile'

export default {
  mixins: [mixins],
  data() {
    return {
      param: null as any,
      userData: null as {
        [key: string]: any
      } | null,
      pushMessage: '',
      errorMessage: false,
      successMessage: false,
      isInvalid: false,
      /** 自分のプロフィールリンク */
      myLink: '',
      shareMyLinkDialog: false,
      myProfile: useMyProfileStore(),
      /** フォロー処理中のクルクル表示 */
      followLoadingNow: false,
      followDialogMessage: null as string | null,
      /** ユーザー情報取得中フラグ */
      loading: false,
      /** 友達申請の状態 */
      friendStatus: null as string | null,
      /** QRコード生成中フラグ */
      qrLoading: false,
      /** 存在しないアカウント */
      noAccountExist: false,
    }
  },
  setup() {
    //サーバーサイドで仮のタイトルを設定、mountedで言語ごとに再設定する
    Setup.setTitle('user.seoTitle')
    Setup.setDescription('user.description')
  },
  async mounted() {
    this.setTitle('user.seoTitle')
    this.loading = true
    this.qrLoading = true

    // ユーザー情報の取得
    this.param = this.$route.params
    if (!this.param.userId) {
      return
    }

    /** paramから取得したユーザーID */
    const userId = this.param.userId

    // Ajaxでユーザー情報取得前に、localStorageに情報があれば表示
    const localUserData = localStorage.getItem(`userdata-${userId}`)
    if (localUserData) {
      this.userData = JSON.parse(localUserData)
    }

    this.myLink = `https://enoki.xyz/user/${userId}?openExternalBrowser=1`

    setTimeout(() => {
      const canvas = document.querySelector('#qr-canvas') as HTMLCanvasElement
      if (!canvas) return false
      const ctx = canvas.getContext('2d')
      if (!ctx) return false
      QRCode.toCanvas(canvas, this.myLink, {
        scale: 10,
      })
      canvas.style.height = '70vw'
      canvas.style.width = '70vw'

      const logo = new Image()
      logo.src = '/icon.png'
      logo.addEventListener('load', () => {
        const actualCanvasWidth = canvas.width
        const actualCanvasHeight = canvas.height
        const logoDiameter = actualCanvasWidth * (15 / 70)

        const logoWidth = logoDiameter
        const logoHeight = logoDiameter

        const startX = actualCanvasWidth / 2 - logoWidth / 2
        const startY = actualCanvasHeight / 2 - logoHeight / 2

        ctx.beginPath()
        const rad = logoDiameter / 2
        ctx.arc(
          actualCanvasWidth / 2,
          actualCanvasHeight / 2,
          rad,
          0,
          Math.PI * 2,
          false,
        )
        ctx.fillStyle = '#FFFFFF'
        ctx.fill()

        ctx.drawImage(logo, startX, startY, logoWidth, logoHeight)
      })

      this.qrLoading = false
    }, 100)

    this.userData = await this.getProfile(
      userId,
      this.myProfile.userId,
      this.myProfile.userToken,
    )
    if (!this.userData) {
      this.loading = false
      this.qrLoading = false
      this.noAccountExist = true
      return
    }
    // 次回はすぐ開けるように、ローカルストレージに保存
    localStorage.setItem(`userdata-${userId}`, JSON.stringify(this.userData))
    if (this.userData.status == 'invalid') {
      // ログインしていないので閲覧不可
      this.isInvalid = true
    }

    App.addListener('backButton', () => {
      if (this.shareMyLinkDialog) {
        this.shareMyLinkDialog = false
      } else {
        this.$router.back()
      }
    })

    this.loading = false
  },
  unmounted() {
    App.removeAllListeners()
  },
  methods: {
    /** 友達申請 */
    async friendRequest(userId: string) {
      this.followLoadingNow = true
      /** サーバーに送信 */
      try {
        const res = await this.sendAjaxWithAuth('/friendRequest.php', {
          id: this.myProfile.userId,
          token: this.myProfile.userToken,
          requestUserId: userId,
        })
        console.log(res)
        // @ts-ignore
        switch (res.body.status) {
          case 'request':
          case 'ok': {
            this.followDialogMessage = this.$t('user.requestDone')
            break
          }
          case 'cannot': {
            this.followDialogMessage = this.$t('user.requestAlready')
            break
          }
          default: {
            this.followDialogMessage = this.$t('user.requestFailed')
          }
        }
      } catch {}
      await setTimeout(() => {}, 500)
      this.followLoadingNow = false
    },
    /** クリップボードにコピー */
    async copy(content: string) {
      // await Clipboard.write({
      //   string: content,
      // })
      await Share.share({
        title: this.$t('user.shareTitle'),
        url: content,
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.user-page {
  height: 85vh;
  height: 85dvh;
  .profile-zone {
    .cover {
      .cover-img {
        width: 100%;
        aspect-ratio: 4/1;
        object-fit: cover;
      }
    }
    .icon-and-follow {
      display: flex;
      align-items: flex-end;
      margin-top: -36px;
      .icon {
        height: 72px;
        .icon-img {
          border-radius: 9999px;
          width: 72px;
          height: 72px;
          object-fit: cover;
        }
      }
      .button {
        margin-left: auto;
        .follow-button {
          border-radius: 9999px;
          margin: 0 !important;
        }
      }
    }
    .name-and-id {
      .id {
        opacity: 0.7;
      }
    }
    .createdat {
      opacity: 0.7;
    }
  }
}
</style>
