import { publicReadAdminWrite } from './_public.js';

const D = 'konsept-bardaklar.html';
/** Panelden değiştirilene kadar gösterilen hikayeler (Yönetim → Hikayeler). */
export const DEFAULT_STORIES = [
    { id: 'nasil', title: 'Nasıl sipariş verilir', cover: 'images/konsept/sanayi.webp', slides: [
        { image: 'images/isler/serhat.jpg', title: 'Logolu bardak dört adımda', text: 'Bilgisayar bilgisi gerekmez. Telefonunuzdan birkaç dakikada sipariş verirsiniz.' },
        { image: 'images/special-acik.png', title: '1. Logonuzu yükleyin', text: 'Telefonunuzdaki logo resmini seçin. Bardağı parmağınızla çevirip inceleyin.' },
        { image: 'images/isler/zirve.jpg', title: '2. Boyu ve adedi seçin', text: 'Fiyat anında görünür.' },
        { image: 'images/isler/kargi.jpg', title: '3. Telefonunuzu ve adresinizi yazın', text: 'Tasarım onayı için size bu numaradan ulaşırız.' },
        { image: 'images/isler/ccelektrik.jpg', title: '4. Onaylayın', text: 'Baskıdan önce son tasarımı size gösteririz. Onayınız olmadan üretmeyiz.', btn: 'Şimdi başla', link: D },
    ] },
    { id: 'isler', title: 'Yaptığımız işler', cover: 'images/isler/tekproje.jpg', slides: [
        { image: 'images/isler/tekproje.jpg', title: 'Tek Proje İnşaat', text: 'Bardağın çevresini dolaşan şehir çizimi.' },
        { image: 'images/isler/bulut.jpg', title: 'Bulut', text: 'Logo ve web adresi, sade ve okunaklı.' },
        { image: 'images/isler/caliskan.jpg', title: 'Çalışkan Traktör', text: 'Fotoğraf, isim ve renkli taban şeridi bir arada.' },
        { image: 'images/isler/moda.jpg', title: 'Moda', text: 'İki renk logo, altında kısa bir slogan.' },
        { image: 'images/isler/sirin.jpg', title: 'Şirin Dental', text: 'Hastasına ikram ettiği suda bile kendi adı var.', btn: 'Benimkini tasarla', link: D },
    ] },
    { id: 'logoyok', title: 'Logom yok', cover: 'images/konsept/kafe-kapakli.webp', slides: [
        { image: 'images/isler/dostlar.jpg', title: 'Logonuz yok mu? Sorun değil', text: 'İşletme adınızı ve bardakta görmek istediklerinizi yazmanız yeterli.' },
        { image: 'images/isler/agroplanet.jpg', title: 'Tasarımı birlikte netleştiririz', text: 'Baskıya geçmeden önce onayınızı alırız.', btn: 'Adımı yazıp başla', link: D },
    ] },
    { id: 'boylar', title: 'Hangi boy', cover: 'images/bardak.png', slides: [
        { image: 'images/special-acik.png', title: '4 oz ve 6.5 oz', text: '4 oz espresso için, 6.5 oz çay ikramı için uygundur.' },
        { image: 'images/special-acik.png', title: '7 oz ve 8 oz', text: 'Çay ve filtre kahve için en çok işe yarayan boylar.' },
        { image: 'images/special.png', title: '12 oz', text: 'Büyük boy kahve ve paket servis için.', btn: 'Boyumu seç', link: D },
    ] },
    { id: 'ozelgun', title: 'Özel günler', cover: 'images/wedding.png', slides: [
        { image: 'images/konsept/fuar.webp', title: 'Fuar ve davet', text: 'Standınıza gelen herkes adınızı elinde taşısın.', btn: 'Fuar bardağı', link: D + '#fuar' },
        { image: 'images/konsept/sanayi.webp', title: 'Sanayi ve atölye', text: 'Müşterinize çayı kendi adınızla ikram edin.', btn: 'Sanayi bardağı', link: D + '#sanayi' },
        { image: 'images/wedding.png', title: 'Düğün ve nişan', text: 'İsimleriniz, tarihiniz ve fotoğrafınız bardakta.', btn: 'Düğün bardağı tasarla', link: D + '#dugun' },
        { image: 'images/birthday.png', title: 'Doğum günü', text: 'İsme ve yaşa özel, renkli bardaklar.', btn: 'Doğum günü bardağı', link: D + '#dogum-gunu' },
        { image: 'images/newyear.png', title: 'Yılbaşı', text: 'Ekibinize ve misafirlerinize yeni yıl bardağı.', btn: 'Yılbaşı bardağı', link: D + '#yilbasi' },
    ] },
    { id: 'odeme', title: 'Ödeme ve kargo', cover: 'images/konsept/ofis-kapakli.webp', slides: [
        { image: 'images/bardak.png', title: 'Sürpriz ücret yok', text: 'Kargo dahil toplamı siparişi onaylamadan önce görürsünüz.' },
        { image: 'images/isler/metro.jpg', title: 'Siparişiniz hep gözünüzün önünde', text: 'Sipariş numaranızla hazırlık ve kargo durumunu izleyin.', btn: 'Siparişimi takip et', link: 'takip.html' },
    ] },
];
export default publicReadAdminWrite('stories', DEFAULT_STORIES);
