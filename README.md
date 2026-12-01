# P5M AI Hybrid v1.0 – Starter

## Isi versi pertama
- PWA responsif untuk iPad dan Android.
- Input lima pertandingan terakhir per tim.
- Perhitungan poin dengan bobot Gol 10, Corner 3, Penalti 10, Kuning 3, Merah 10.
- Pembobotan laga terbaru 30/25/20/15/10.
- Pembanding nilai tengah odds dari odds desimal untuk rentang total poin.
- Riwayat lokal, ekspor CSV, backup dan restore JSON.
- Service worker untuk membuka aplikasi kembali saat offline.

## Batasan yang perlu diketahui
Versi ini belum terhubung ke API-Football atau server terjadwal. Belum ada prediksi machine-learning terlatih. Nilai pasar dari odds dihitung sebagai probabilitas relatif yang dinormalisasi dan titik tengah rentang; rentang terbuka 111+ memakai titik pendekatan 115,5. Jangan menganggapnya sebagai nilai tengah pasar yang presisi tanpa model distribusi yang lebih lengkap.

## Menjalankan lokal
PWA dan service worker memerlukan localhost atau HTTPS. Contoh:
```bash
python -m http.server 8080
```
Buka `http://localhost:8080`.

## Tahap integrasi data otomatis
1. Buat backend/server terpisah.
2. Simpan API key provider di environment variable server, jangan di frontend.
3. Backend mengambil fixtures, hasil, statistik dan odds sesuai ketersediaan paket/provider.
4. Tambahkan scheduler harian dan polling live dengan interval sesuai batas API.
5. Simpan data terverifikasi di database server dan sediakan endpoint `/health`.
6. Sinkronkan cache data yang dibutuhkan ke perangkat.

## Catatan metodologi
Odds hanya pembanding eksternal, tidak digunakan untuk mengubah prediksi statistik P5M. Validasi harus menggunakan data historis yang terpisah dari data pelatihan dan catat hasil aktual untuk tiap pertandingan.
