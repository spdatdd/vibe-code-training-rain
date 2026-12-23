// Gói tháng qua Google Play Billing (plugin @capgo/native-purchases, chỉ trong app Android).
// Gọi plugin bằng registerPlugin nên bản web không phải tải thêm gì.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { loadStore, saveStore } from './store.js';

// Phải trùng với Play Console → Kiếm tiền → Gói thuê bao
export const PRODUCT_ID = 'premium_monthly';
const BASE_PLAN = 'monthly';

const KEY = 'premium';
const OFFLINE_DAYS = 35; // không hỏi được Google Play quá lâu thì thôi tin trạng thái đã lưu
const PURCHASED = '1'; // Purchase.PurchaseState.PURCHASED

const Billing = registerPlugin('NativePurchases');

export const canBuy = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

export function isPremium() {
  const p = loadStore(KEY);
  return p.active === true && Date.now() - (p.checkedAt || 0) < OFFLINE_DAYS * 86400000;
}

const setActive = (active) => saveStore(KEY, { active, checkedAt: Date.now() });

// Hỏi Google Play xem gói còn hiệu lực không (cũng là "khôi phục" khi đổi máy). Lỗi thì ném ra, giữ trạng thái cũ.
export async function refreshPremium() {
  if (!canBuy()) return isPremium();
  const { purchases } = await Billing.getPurchases({ productType: 'subs' });
  const own = purchases.find((p) => p.productIdentifier === PRODUCT_ID && String(p.purchaseState) === PURCHASED);
  setActive(!!own);
  // Chưa xác nhận trong 3 ngày thì Google tự hoàn tiền: xác nhận bù nếu lần mua trước bị ngắt giữa chừng
  if (own && own.isAcknowledged === false) {
    await Billing.acknowledgePurchase({ purchaseToken: own.purchaseToken }).catch(() => {});
  }
  return !!own;
}

// Gói đang bán: { offerToken, priceString, ... }; null nếu Google Play chưa có gói
export async function loadOffer() {
  const { products } = await Billing.getProducts({ productIdentifiers: [PRODUCT_ID], productType: 'subs' });
  return products.find((p) => p.identifier === BASE_PLAN) || null;
}

// Mở màn thanh toán của Google Play. Trả 'ok' | 'cancel' | 'pending' | 'unavailable' | 'error'
export async function buyPremium() {
  try {
    const offer = await loadOffer();
    if (!offer) return 'unavailable';
    const t = await Billing.purchaseProduct({
      productIdentifier: PRODUCT_ID, planIdentifier: BASE_PLAN, offerToken: offer.offerToken, productType: 'subs',
    });
    if (String(t.purchaseState) !== PURCHASED) return 'pending';
    setActive(true);
    return 'ok';
  } catch (e) {
    const code = e?.code || '';
    if (code === 'USER_CANCELED') return 'cancel';
    if (code === 'PURCHASE_PENDING') return 'pending';
    // Đã mua từ trước, hoặc đã trả tiền nhưng bước xác nhận lỗi: hỏi lại Google Play rồi mới kết luận
    if (await refreshPremium().catch(() => false)) return 'ok';
    return ['PRODUCT_NOT_FOUND', 'ITEM_UNAVAILABLE', 'BILLING_UNAVAILABLE'].includes(code) ? 'unavailable' : 'error';
  }
}

export const manageSubscription = () => Billing.manageSubscriptions();
