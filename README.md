# NOVA MUSIC — versi aplikasi web yang bisa dipasang

## Fitur
- Pemutar file audio lokal: MP3, M4A, WAV, dan format yang didukung browser.
- Play/pause, next/previous, shuffle, repeat, seek, volume, visualizer, dan favorit.
- Playlist lokal dan edit lirik manual.
- Pencarian katalog Spotify: masukkan judul/artis lalu tekan **Cari di Spotify**. Hasil dibuka di Spotify resmi.
- PWA: dapat dipasang dari Chrome dan memiliki cache dasar untuk membuka antarmuka saat offline.

## Cara memasang di Android
PWA perlu dibuka melalui alamat HTTPS (bukan langsung dari file ZIP).
1. Ekstrak ZIP ini.
2. Unggah isi folder `nova_music` ke layanan hosting statis HTTPS, misalnya GitHub Pages atau Netlify.
3. Buka alamat situs tersebut di Chrome Android.
4. Buka menu Chrome (⋮), pilih **Tambahkan ke layar utama** atau **Install app** jika tersedia.
5. NOVA MUSIC akan muncul sebagai aplikasi di layar utama.

## Tentang Spotify
NOVA MUSIC tidak menyertakan salinan lagu Spotify. Katalog Spotify dilindungi hak cipta dan tidak dapat dibundel seluruhnya ke APK/PWA. Fitur pencarian mengarahkan pencarian ke Spotify resmi. Untuk pemutaran penuh, pengguna perlu menggunakan akun dan aplikasi/layanan Spotify sesuai ketentuan Spotify. Integrasi playback langsung memerlukan autentikasi dan persyaratan Spotify tambahan.

## Catatan penyimpanan
Audio lokal dipilih dari perangkat dan tidak diunggah. File lokal perlu dipilih ulang setelah sesi browser berakhir. Jangan mengunggah audio atau lirik berhak cipta tanpa izin.
