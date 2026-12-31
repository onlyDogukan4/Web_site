/** Veritabanında ürün yokken sitede gösterilen liste; sipariş fiyatlaması da bunu kullanır. */
export const FALLBACK = [
    { id: "1", name_tr: "Karton Bardak (3000 adet)", name_en: "Paper Cup (3000 pcs)", price: 1500, image: "images/bardak.png", description_tr: "Sıcak ve soğuk içecekler için, bir kolide 3000 adet.", status: "active" },
    { id: "3", name_tr: "Ahşap Karıştırıcı (1000'li paket)", name_en: "Wooden Stirrer (1000 pcs)", price: 50, image: "images/karistirici.jpeg", description_tr: "Doğal ahşaptan üretilmiş karıştırıcı.", status: "active" },
    { id: "4", name_tr: "4 oz Karton Bardak (1000 adet)", name_en: "4 oz Paper Cup (1000 pcs)", price: 450, image: "images/bardak.png", description_tr: "Espresso ve Türk kahvesi için.", status: "oos" },
    { id: "5", name_tr: "8 oz Karton Bardak (1000 adet)", name_en: "8 oz Paper Cup (1000 pcs)", price: 800, image: "images/bardak.png", description_tr: "Filtre kahve için.", status: "oos" },
    { id: "6", name_tr: "12 oz Karton Bardak (1000 adet)", name_en: "12 oz Paper Cup (1000 pcs)", price: 1300, image: "images/bardak.png", description_tr: "Büyük boy kahve için.", status: "oos" },
    { id: "2", name_tr: "Bardak Kapağı (1000 adet)", name_en: "Cup Lid (1000 pcs)", price: 450, image: "images/kapak.png", description_tr: "Karton bardaklar için plastik kapak.", status: "oos" }
];

/** Kurulumda veritabanına yazılmış, panelden hiç değiştirilmemiş eski 3 ürün yeni listeyle değişir. Panelden yapılan her değişiklik geçerli kalır. */
const OLD = { 1: 1453, 2: 320, 3: 189.9 };
export const isOldSeed = (l) => Array.isArray(l) && l.length === 3 && l.every((p) => OLD[p?.id] === Number(p?.price));
