//主にサーバーサイドでSEO対策する用

/**
 * 翻訳キーなら現在の言語に翻訳し、そうでなければそのまま返す
 * （サーバー側では /en 配下が英語、それ以外は日本語）
 */
const translate = (keyOrText: string) => {
  if (!keyOrText) return keyOrText
  try {
    const i18n = useNuxtApp().$i18n as any
    return i18n.te(keyOrText) ? (i18n.t(keyOrText) as string) : keyOrText
  } catch {
    return keyOrText
  }
}

export default {
  /**
   * いい感じのタイトルを付ける
   * @param {string} newTitle 新しく付けたいタイトル
   * @returns 引数に合わせて設定したら0、デフォルトのまま設定したら1
   */
  setTitle: (newTitle: string) => {
    newTitle = translate(newTitle)
    const siteName = 'Castify'
    let pageTitle
    let returnCode
    if (newTitle) {
      pageTitle = `${newTitle} | ${siteName}`
      returnCode = 0
    } else {
      pageTitle = siteName
      returnCode = 1
    }
    useServerHead({
      title: pageTitle,
    })
    useServerSeoMeta({
      ogTitle: pageTitle,
    })
    return returnCode
  },
  /** 新しいWebサイトの説明文をつける */
  setDescription: (newDescription: string) => {
    newDescription = translate(newDescription)
    if (!newDescription) {
      useServerSeoMeta({
        description: '',
        ogDescription: '',
      })
      return null
    } else {
      useServerSeoMeta({
        description: newDescription,
        ogDescription: newDescription,
      })
      return newDescription
    }
  },
  /** 新しいWebサイトのOGP画像をつける */
  setImage: (fullURL: string) => {
    let isURL
    try {
      const url = new URL(fullURL)
    } catch (e) {
      isURL = false
    }
    if (!fullURL || !isURL) {
      useServerSeoMeta({
        ogImage: '',
      })
      return null
    } else {
      useServerSeoMeta({
        ogImage: fullURL,
      })
      return fullURL
    }
  },
}
