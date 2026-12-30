# M1 UI Doğrulama Raporu (#17)

Bu dosya, Milestone #1 ekranlarının #17 kontrol listesine göre doğrulama durumunu tutar.
Otomatik kontroller `npm test` ile her çalıştırmada tekrarlanır.

İş üç PR'a bölünmüştür:

1. **Otomatik kurallar** (`feature/ui-verification`, PR #26): ✅ merge edildi
2. **Bileşen testleri** (`feature/ui-component-tests`): React Testing Library ile form, modal, sahne ve klavye testleri
3. **Görsel smoke** (`feature/ui-smoke`): Playwright ile 4 kırılım × Dark/Light ekran testleri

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

## UI smoke testleri (Playwright)

Çalıştırma: `npx playwright install chromium` (ilk sefer), ardından `npm run test:e2e`.
Ekran görüntüleri HTML raporuna eklenir: `npx playwright show-report`.

| Kontrol | Kapsam | Test |
| :--- | :--- | :--- |
| Yatay taşma yok, sayfa hatası yok, tema doğru uygulanıyor | Login, Register, Workspace, Embedded, 403 × Dark/Light × 1440 / 1280 / 768 / 390 px (40 test) | `tests/e2e/screens.spec.ts` |
| Dil değişimi, yenilemeden sonra kalıcılık, EN metinlerin mobilde taşmaması | Login, Register, Workspace | `tests/e2e/preferences.spec.ts` |
| Tema değişimi ve yenilemeden sonra kalıcılık | Login | `tests/e2e/preferences.spec.ts` |
| Yetkisiz gizli odada 403 yönlendirmesi ve geri dönüş, oda oluşturma modalının `Escape` ile kapanması, üye modalı | Workspace | `tests/e2e/rbac.spec.ts` |

## Mockup karşılaştırması (manuel)

| Ekran | Mockup | Sonuç |
| :--- | :--- | :--- |
| Login (Dark/Light) | `01-login-standalone*.jpg` | ✅ Yerleşim, maskot, özellik kartları, form ve sağlayıcı butonları uyumlu. Metinler mentor review'u ile güncellendi. |
| Register (Dark/Light) | Login ile aynı görsel dil | ✅ Aynı kart yapısı, şifre gücü göstergesi |
| Ana çalışma alanı + Chat Drawer | `02-workspace-screenshare-stage*.jpg` | ✅ Sol oda menüsü, ekran paylaşım sahnesi, katılımcı şeridi, sabitlenmiş not ve mesajlar uyumlu |
| 2×3 Grid, P2P, Moderasyon | `03-voice-grid-p2p-moderation*.jpg` | ✅ 2×3 ızgara, 1-1 çağrı modalı ve moderasyon menüsü mevcut. M1'de kamera yerine avatar gösteriliyor. |
| Embedded Host Kabuğu | `04-embedded-host-mode*.jpg` | ✅ Host portal kenar çubuğu, üst bar, RBAC rozeti ve gömülü çalışma alanı uyumlu (8 Playwright testi) |
| RBAC Modalları & 403 | `05-rbac-modals-and-403*.jpg` | ✅ Oda oluşturma modalı (tür, görünürlük, yetkili roller) ve 403 sayfası (maskot, kalkan, oda adı, geri dönüş) uyumlu |

## Bulunan ve düzeltilen sorunlar

- **Soluk metin kontrastı:** `--lc-text-muted` Dark temada kenar çubuğu ve kart yüzeylerinde 3.8–4.4:1,
  Light temada `--lc-bg-elevated` üzerinde 4.35:1 idi. Değerler `#8090b0` (Dark) ve `#5b6b82` (Light)
  olarak güncellenerek tüm yüzeylerde AA seviyesine çıkarıldı.

## Sonuç

Milestone #1'in tüm ekranları (mockup 01–05 ve Register) doğrulandı.
