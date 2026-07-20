## Sumber 1: src/index.css (@theme)
--color-wa-green: #25D366
--color-wa-green-dark: #128C4E
--color-wa-green-light: #E8FBF0
--color-amber: #F97316
--color-amber-light: #FFF3E8
--color-surface: #F7F9F8
--color-card: #FFFFFF
--color-border: #E8EDE9
--color-text: #111827
--color-muted: #6B7280
--color-subtle: #9CA3AF
Font sans: 'Plus Jakarta Sans'
Font mono: 'DM Mono'

## Sumber 2: object C di src/App.tsx (SEDIKIT BEDA dari Sumber 1!)
brand: #25D366 | brandDark: #16A34A | brandBg: #DCFCE7
bg: #F9FAFB | card: #FFFFFF | border: #E5E7EB | borderLight: #F3F4F6
text: #111827 | textSub: #6B7280 | textMuted: #9CA3AF
dangerBg: #FEE2E2 | dangerText: #DC2626
warnBg: #FEF9C3 | warnText: #CA8A04
blueBg: #DBEAFE | blueText: #1D4ED8

⚠️ CATATAN: Ada 2 sumber token yang tidak identik (mis. brandDark #16A34A
vs wa-green-dark #128C4E, bg #F9FAFB vs surface #F7F9F8). Saat migrasi ke
shadcn, JADIKAN SATU sumber kebenaran — gunakan CSS variables di index.css,
lalu perbarui object C supaya konsisten mengacu ke CSS variables yang sama.