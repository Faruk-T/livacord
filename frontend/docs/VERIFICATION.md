# M1 UI Doğrulama Raporu (#17)

Bu dosya, Milestone #1 ekranlarının #17 kontrol listesine göre doğrulama durumunu tutar.
Otomatik kontroller `npm test` ile her çalıştırmada tekrarlanır.

İş üç PR'a bölünmüştür:

1. **Otomatik kurallar** (`feature/ui-verification`, PR #26): ✅ merge edildi
2. **Bileşen testleri** (`feature/ui-component-tests`): React Testing Library ile form, modal, sahne ve klavye testleri
3. **Görsel smoke**: Playwright ile 4 kırılım × Dark/Light ekran görüntüleri

## Otomatik kontroller

| Kontrol | Nerede | Durum |
| :--- | :--- | :--- |
| Her `.ts` / `.tsx` / `.css` dosyası ≤ 300 satır | `tests/unit/sourceGuardrails.test.ts` | ✅ |
| Rakip UI kütüphanesi (MUI, Ant, Chakra vb.) yok | `tests/unit/sourceGuardrails.test.ts` | ✅ |
| `iframe` ve `dangerouslySetInnerHTML` yok | `tests/unit/sourceGuardrails.test.ts` | ✅ |
| Bileşenlerde sabit (hardcoded) kullanıcı metni yok | `tests/unit/hardcodedText.test.ts` | ✅ |
| `tr` ve `en` sözlüklerinin anahtarları eşit, değerler boş değil | `tests/unit/LocalizedTranslationRepository.test.ts` | ✅ |
| Dil ve tema tercihi kalıcı | `tests/unit/BrowserLocaleStorage.test.ts`, `BrowserThemeStorage.test.ts` | ✅ |
| Metin renkleri tüm yüzeylerde WCAG AA (≥ 4.5:1) | `tests/unit/themeContrast.test.ts` | ✅ |
| `dist/` çıktısında LiveKit sırrı yok | `npm run build && npm run check:dist` | ✅ |
| Global `:focus-visible` odak halkası var, yalnızca kendi halkası olan bileşende kaldırılıyor | `tests/unit/focusStyles.test.ts` | ✅ |

## Bileşen testleri (React Testing Library)

| Bileşen | Kapsanan davranış | Test |
| :--- | :--- | :--- |
| `LoginCard` | Boş/geçersiz form hataları, hatalı şifre, Enter ile giriş | `LoginCard.test.tsx` |
| `RegisterCard` | Zorunlu alanlar, şifre gücü göstergesi, eşleşme hatası, alınmış e-posta, başarılı kayıt | `RegisterCard.test.tsx` |
| `AuthGuard` | Oturum yoksa sayfayı gizleyip yönlendirme | `AuthGuard.test.tsx` |
| `ModerationConfirmModal` | `alertdialog` rolü, onay, vazgeç, `Escape` ile kapanma | `ModerationConfirmModal.test.tsx` |
| `DirectCallModal` | Çalma/bağlı durumları, süre, medya düğmeleri, `Escape` ile sonlandırma | `DirectCallModal.test.tsx` |
| `ParticipantGrid` | Erişilebilir liste, en fazla 6 kart + taşma rozeti, 1-1 çağrı, ARIA durum etiketleri | `ParticipantGrid.test.tsx` |
| `MessageComposer` | Boş taslakta pasif düğmeler, gönderme, sabitleme, uzunluk hatası | `MessageComposer.test.tsx` |
| Klavye | Giriş formu ve mesaj kutusunda `Tab` sırası | `keyboardNavigation.test.tsx` |

## Bulunan ve düzeltilen sorunlar

- **Soluk metin kontrastı:** `--lc-text-muted` Dark temada kenar çubuğu ve kart yüzeylerinde 3.8–4.4:1,
  Light temada `--lc-bg-elevated` üzerinde 4.35:1 idi. Değerler `#8090b0` (Dark) ve `#5b6b82` (Light)
  olarak güncellenerek tüm yüzeylerde AA seviyesine çıkarıldı.

## Bekleyenler

- RBAC modalları ve 403 sayfası (PR #23) ile embedded mod (PR #27) merge edildikten sonra bu
  ekranların bileşen testleri ve 3. PR'daki Playwright ekran görüntüleri eklenecek.
