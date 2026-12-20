// Presentation only. Pricing, expiry and access still come from the membership API.
export const vipMembershipCopy = {
  'zh-Hant': {
    name: 'VIP 會員', heading: 'VIP 會員服務',
    intro: '用 Station 積分兌換 VIP 會員，在有效期內享受已開放的網站增值服務。',
    status: 'VIP 狀態', benefits: 'VIP 服務', reading: '小說閱讀',
    readingDescription: '目前提供小說閱讀：在 VIP 有效期內閱讀涵蓋的收費小說章節。',
    useIntro: '積分可用來兌換 VIP 會員，或單獨解鎖指定小說章節。',
    redemptionBody: '兌換 VIP 或解鎖單章前，會顯示所需積分、取得的權限與有效期間，確認後才扣點。後續 VIP 服務依上線時公布的範圍與條件提供，不逐項扣點。',
    software: '軟體下載', softwareDescription: '規劃納入 VIP 的指定軟體下載服務。',
    planned: '規劃中', plannedHeading: 'VIP 後續服務',
    notice: '指定軟體下載仍在規劃中，目前的 VIP 權益不含此項服務。',
    existing: '既有單章解鎖', existingDescription: '也可沿用原有的單章積分解鎖方式。',
    paused: '目前暫停 VIP 兌換與續期。原有會員期限和積分餘額不變。',
    priceFallback: '登入後顯示 VIP 所需積分與有效期。'
  },
  'zh-Hans': {
    name: 'VIP 会员', heading: 'VIP 会员服务',
    intro: '用 Station 积分兑换 VIP 会员，在有效期内享受已开放的网站增值服务。',
    status: 'VIP 状态', benefits: 'VIP 服务', reading: '小说阅读',
    readingDescription: '目前提供小说阅读：在 VIP 有效期内阅读覆盖的收费小说章节。',
    useIntro: '积分可用来兑换 VIP 会员，或单独解锁指定小说章节。',
    redemptionBody: '兑换 VIP 或解锁单章前，会显示所需积分、取得的权限与有效期间，确认后才扣点。后续 VIP 服务依上线时公布的范围与条件提供，不逐项扣点。',
    software: '软件下载', softwareDescription: '规划纳入 VIP 的指定软件下载服务。',
    planned: '规划中', plannedHeading: 'VIP 后续服务',
    notice: '指定软件下载仍在规划中，目前的 VIP 权益不含此项服务。',
    existing: '既有单章解锁', existingDescription: '也可沿用原有的单章积分解锁方式。',
    paused: '目前暂停 VIP 兑换与续期。原有会员期限和积分余额不变。',
    priceFallback: '登录后显示 VIP 所需积分与有效期。'
  },
  en: {
    name: 'VIP Membership', heading: 'VIP membership & services',
    intro: 'Redeem Station Points for VIP access to available premium services during your membership term.',
    status: 'VIP status', benefits: 'VIP services', reading: 'Fiction reading',
    readingDescription: 'Currently includes fiction reading: read covered paid fiction chapters during your VIP term.',
    useIntro: 'Redeem points for VIP membership or unlock individual fiction chapters.',
    redemptionBody: 'Before redeeming VIP or unlocking a chapter, you see the points cost, access granted and duration, then confirm the deduction. Future VIP services will follow the scope and terms announced at launch, without per-service points charges.',
    software: 'Software downloads', softwareDescription: 'Selected software downloads planned for VIP.',
    planned: 'Planned', plannedHeading: 'Future VIP services',
    notice: 'Software downloads are planned and are not included in current VIP benefits.',
    existing: 'Existing chapter unlocks', existingDescription: 'Individual chapter unlocks with points remain available.',
    paused: 'VIP redemptions and renewals are paused. Your current expiry date and points balance stay the same.',
    priceFallback: 'Sign in to see the VIP points cost and duration.'
  },
  ja: {
    name: 'VIP 会員', heading: 'VIP 会員サービス',
    intro: 'Station Points を VIP 会員権に交換し、有効期間中に公開済みの付加サービスを利用できます。',
    status: 'VIP ステータス', benefits: 'VIP サービス', reading: '小説の閲覧',
    readingDescription: '現在は小説の閲覧に対応しています。VIP の有効期間中、対象の有料小説の章を読めます。',
    useIntro: 'ポイントで VIP 会員権や対象の小説を章ごとに交換できます。',
    redemptionBody: 'VIP 会員権や章の閲覧権を交換する前に、必要ポイント、付与される権利、有効期間を表示し、確認後にポイントを差し引きます。今後の VIP サービスは公開時に告知する範囲と条件で提供し、サービスごとのポイント課金は行いません。',
    software: 'ソフトウェアのダウンロード', softwareDescription: 'VIP 向けに対象ソフトウェアのダウンロードを予定しています。',
    planned: '予定', plannedHeading: '今後の VIP サービス',
    notice: '対象ソフトウェアのダウンロードは予定段階で、現在の VIP 特典には含まれません。',
    existing: '既存の章ごとの解放', existingDescription: '従来のポイントによる章ごとの解放も引き続き利用できます。',
    paused: 'VIP の交換と更新は休止中です。既存の有効期限とポイント残高は変わりません。',
    priceFallback: 'ログイン後に VIP の必要ポイントと有効期間を表示します。'
  }
};

export function getVipMembershipCopy(locale) {
  return vipMembershipCopy[locale];
}
