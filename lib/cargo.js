/** Kargo firmaları: panel, takip sayfası ve sunucu aynı listeyi kullanır. */
const q = encodeURIComponent;
export const CARRIERS = [
    { id: 'yurtici', label: 'Yurtiçi Kargo', url: (n) => `https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code=${q(n)}` },
    { id: 'aras', label: 'Aras Kargo', url: (n) => `https://kargotakip.araskargo.com.tr/mainpage.aspx?code=${q(n)}` },
    { id: 'surat', label: 'Sürat Kargo', url: (n) => `https://www.suratkargo.com.tr/KargoTakip/?kargotakipno=${q(n)}` },
    { id: 'ptt', label: 'PTT Kargo', url: (n) => `https://gonderitakip.ptt.gov.tr/Track/Verify?q=${q(n)}` },
    { id: 'dhl', label: 'DHL eCommerce (MNG)', url: () => 'https://www.dhlecommerce.com.tr/' },
    { id: 'diger', label: 'Diğer / ambar', url: () => '' },
];
/** @returns {{company:string,label:string,no:string,url:string}|null} */
export function cargoInfo(cargo) {
    const no = String(cargo?.no || '').replace(/[^\w-]/g, '').slice(0, 40), c = CARRIERS.find((x) => x.id === cargo?.company);
    return no && c ? { company: c.id, label: c.label, no, url: c.url(no) } : null;
}
