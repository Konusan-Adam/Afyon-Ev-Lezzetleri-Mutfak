// Veritabanı altyapısı %100 MySQL / PHP API (api.afyonevlezzetleri.com.tr/api.php) üzerinden çalışır.
// Eski Firestore / Realtime Database bağlantıları tamamen kaldırılmıştır.
export const canliVeritabaniAktifMi = (): boolean => true;

// Geriye dönük modül uyumluluğu için canlı veritabanı bayrağı
export const canliFirebaseAktifMi = canliVeritabaniAktifMi;
