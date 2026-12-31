import { publicReadAdminWrite } from './_public.js';

/** Panelden değiştirilene kadar gösterilen işler (Yönetim → Referanslar). */
export const DEFAULT_REFERENCES = [
    ['serhat', 'Serhat Civata', 'Teknik ve hırdavat'], ['zirve', 'Zirve', 'Tek renk baskı'], ['kargi', 'Kargı Belediyesi', 'Belediye'],
    ['tekproje', 'Tek Proje İnşaat', 'Çepeçevre baskı'], ['sirin', 'Şirin Dental', 'Diş kliniği'], ['metro', 'Metro Garage', 'Oto ekspertiz'],
    ['bulut', 'Bulut', 'Kurumsal'], ['caliskan', 'Çalışkan Traktör', 'Fotoğraflı tasarım'], ['moda', 'Moda', 'Mutfak ve yatak odası'],
    ['agroplanet', 'Agro Planet', 'Hayvancılık'], ['ccelektrik', 'CC Elektrik', 'Elektrik mağazası'], ['mertlife', 'Mertlife', 'PVC, metal, mobilya'], ['dostlar', 'Dostlar Oto', 'Oto servis'],
].map(([k, name, note]) => ({ id: 'is-' + k, image: `images/isler/${k}.jpg`, name, note, active: true }));

export default publicReadAdminWrite('references', DEFAULT_REFERENCES);
