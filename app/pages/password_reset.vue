<template lang="pug">
.login(v-if="isShow")
  v-card-actions
    p.ml-2(style="font-size: 1.3em") {{ $t('passwordReset.header') }}
    v-spacer
    v-btn(
      text
      @click="$router.push('/')"
      icon="mdi-close"
      )
  v-form.center(@submit.prevent)
    img.ma-8(src="/icon.png")
    p.form-p.text-h6 {{ $t(pageTitle) }}
    p.form-sub.text-caption.text-center.mb-4.opacity-70(v-if="page === 0") {{ $t('passwordReset.sub') }}
    v-container
      .error.pa-4.mb-4.relative(v-if="errorMessage")
        v-icon mdi-alert-circle-outline
        p.px-4 {{ errorMessage }}
        v-icon.v-ripple.absolute.close-error(
          v-ripple
          @click="errorMessage=''"
          ) mdi-close-circle-outline
      v-text-field(
        v-if="page === 0"
        v-model="userName"
        :label="$t('passwordReset.adminId')"
        prepend-inner-icon="mdi-shield-account-outline"
        required
        clearable
        ref="userName"
        autocomplete="username"
        @keydown.enter="$refs.mailAddress.focus()"
        )
      v-text-field(
        v-if="page === 0"
        v-model="mailAddress"
        :label="$t('passwordReset.mail')"
        placeholder="mail@example.com"
        :rules="mailRules"
        prepend-inner-icon="mdi-email-outline"
        type="email"
        clearable
        required
        ref="mailAddress"
        autocomplete="email"
        @keydown.enter="requestToken()"
        )
      a.forgot-password(v-if="page === 0" href="/login") {{ $t('passwordReset.remembered') }}
      v-text-field(
        v-if="page === 1"
        v-model="token"
        :label="$t('passwordReset.adminToken')"
        prepend-inner-icon="mdi-key-outline"
        required
        clearable
        @keydown.enter="$refs.newPassword.focus()"
        )
      v-text-field(
        v-if="page === 1"
        v-model="newPassword"
        :label="$t('passwordReset.newPassword')"
        prepend-inner-icon="mdi-lock-outline"
        required
        clearable
        ref="newPassword"
        :type="showPassword ? 'text' : 'password'"
        :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
        @click:append-inner="showPassword = !showPassword"
        @keydown.enter="$refs.newRePassword.focus()"
        autocomplete="new-password"
        )
      v-text-field(
        v-if="page === 1"
        v-model="newRePassword"
        :label="$t('passwordReset.newPasswordConfirm')"
        prepend-inner-icon="mdi-lock-outline"
        required
        clearable
        ref="newRePassword"
        :type="showRePassword ? 'text' : 'password'"
        :append-inner-icon="showRePassword ? 'mdi-eye' : 'mdi-eye-off'"
        @click:append-inner="showRePassword = !showRePassword"
        @keydown.enter="login()"
        autocomplete="new-password"
        )
      .btns.mt-4
        v-btn.round.submit(
          v-if="page === 0"
          @click="requestToken()"
          :disabled="!userName || !mailAddress"
          :loading="loading"
          ref="submit"
          ) {{ $t('passwordReset.sendCode') }}
        v-btn.round.submit(
          v-if="page === 1"
          @click="login()"
          :disabled="!token || !newPassword || !newRePassword"
          :loading="loadingToken"
          ref="submitToken"
          ) {{ $t('passwordReset.change') }}
        v-btn.round.submit(
          v-if="page === 2"
          @click="a('/login')"
          ref="jumpToLogin"
          ) {{ $t('passwordReset.toLogin') }}
</template>

<script lang="ts">
import mixins from '@/mixins/mixins'
import Setup from '@/js/setup'

export default {
  mixins: [mixins],
  data() {
    return {
      /** 将来的にv-dialogとかでフォームを埋め込む用 */
      isShow: true,
      userName: '',
      mailAddress: '',
      token: '',
      loading: false,
      loadingToken: false,
      errorMessage: '',
      newPassword: '',
      newRePassword: '',
      showPassword: false,
      showRePassword: false,
      page: 0,
      pageTitle: 'passwordReset.header',
      /** メアド検証用 */
      mailRules: [
        (v: string) => !!v || this.$t('passwordReset.enterMail'),
        (v: string) => /.+@.+\..+/.test(v) || this.$t('passwordReset.invalidMail'),
      ],
    }
  },
  setup() {
    //サーバーサイドで仮のタイトルを設定、mountedで言語ごとに再設定する
    Setup.setTitle('passwordReset.title')
    Setup.setDescription('passwordReset.description')
  },
  mounted() {
    this.setTitle('passwordReset.title')
    if (localStorage.userIdForLogin) {
      this.userName = localStorage.userIdForLogin
    }
  },
  unmounted() {
    localStorage.userIdForLogin = this.userName ?? ''
  },
  methods: {
    /** ログイン前の二段階認証をリクエスト */
    async requestToken() {
      this.loading = true
      this.errorMessage = ''
      // @ts-ignore
      this.sendAjaxWithAuth('/requestTokenForgotAccount.php', {
        id: this.userName,
        mailAddress: this.mailAddress,
      })
        .then((e: any) => {
          if (e.body.status === 'ok') {
            this.page = 1
            this.errorMessage = ''
            this.pageTitle = 'passwordReset.enterCode'
          } else if (e.body.reason) {
            this.errorMessage = e.body.reason
          } else {
            this.errorMessage = this.$t('passwordReset.wrongUser')
          }
          this.loading = false
        })
        .catch((error: any) => {
          console.error(error)
          this.errorMessage = this.$t('passwordReset.networkError')
          this.loading = false
        })
    },
    async login() {
      this.loadingToken = true
      this.errorMessage = ''
      if (this.newPassword !== this.newRePassword) {
        this.errorMessage = this.$t('passwordReset.mismatch')
        this.loadingToken = false
        return false
      }
      if (this.newPassword.length < 8 || this.newPassword.length > 64) {
        this.errorMessage = this.$t('passwordReset.length')
        this.loadingToken = false
        return false
      }
      // @ts-ignore
      this.sendAjaxWithAuth('/resetPassword.php', {
        id: this.userName,
        mailAddress: this.mailAddress,
        token: this.token,
        newPassword: this.newPassword,
      })
        .then(async (e: any) => {
          if (e.body.status === 'ok') {
            this.pageTitle = 'passwordReset.done'
            this.page = 2
            this.errorMessage = ''
          } else if (e.body.reason) {
            this.errorMessage = e.body.reason
          } else {
            this.errorMessage = this.$t('passwordReset.invalid')
          }
          this.loadingToken = false
        })
        .catch((error: any) => {
          console.error(error)
          this.errorMessage = this.$t('passwordReset.networkError')
          this.loadingToken = false
        })
    },
  },
}
</script>

<style lang="scss" scoped>
.center {
  width: 100%;
}

.login {
  position: relative;
  display: contents;
  .center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    max-width: 32em;
    padding: 1em;
  }
}
.btns {
  display: flex;
  flex-direction: row-reverse;
  gap: 0.5em;
  .round {
    border-radius: 9999px;
  }
  .submit {
    background-color: var(--accent-color);
    color: var(--accent-text-color);
  }
}
img {
  height: 8em;
  object-fit: contain;
}
.form-p {
  text-align: center;
}
.form-sub {
  text-align: center;
}
.v-btn:disabled {
  opacity: 0.7;
}
.error {
  background-color: var(--color-error);
  color: white;
  display: flex;
  border-radius: 4px;
}
.v-ripple {
  border-radius: 9999px;
  cursor: pointer;
}
.close-error {
  right: 16px;
}
.forgot-password {
  color: inherit;
  opacity: 0.7;
}
</style>
