# Testy JW-Study 5.0

`node testy/regresja.js` — testy regresji dla bieżącego katalogu, Node.js 20 lub nowszy, bez instalowania pakietów. Obejmują składnię, wersję, PDF/DOCX/OCR, zapis, anulowanie, cache, biblioteki lokalne i funkcje edytora. Wynik należy interpretować razem z komunikatami testów — część scenariuszy wymaga przeglądarki, iPada lub uprawnień systemowych.

`python3 testy/proba-przegladarki.py` — otwórz http://127.0.0.1:8766/test-browser.html i kliknij TEST IMPORT. Skrypt serwera celowo blokuje katalog lib oraz zewnętrzny JSZip. Próba tworzy notatki TESTOWE wyłącznie pod lokalnym adresem. Oczekiwany wynik: PASS dla PDF, DOCX, zdjęcia, skanu PDF, ilustracji DOCX, edycji i zapisu. Serwer zatrzymasz Ctrl+C. Port 8766 musi być wolny.

Próba nie zastępuje sprawdzenia na fizycznym iPadzie. Schowek systemowy wymaga osobnego testu i uprawnień przeglądarki.
