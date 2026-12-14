# Rebook Market — Marketplace Libri Nuovi e Usati (Web + Android APK)

Piattaforma marketplace C2C/B2C stile Subito.it dedicata alla compravendita di libri scolastici, universitari e varia, costruita con **React + Vite + Tailwind CSS + Lucide React + Firebase + Capacitor Android**.

---

## 1. Struttura del Progetto

```
ReBook Market/
├── capacitor.config.ts         # Configurazione Capacitor (com.rebookmarket.app -> dist/)
├── firebase.json               # Hosting, Firestore rules/indexes, Storage, Functions
├── firestore.rules             # Security Rules (Privati vs Aziende, Admin commissioni)
├── firestore.indexes.json      # Indici compositi per filtri e trigger ribasso prezzo
├── storage.rules               # Regole Firebase Storage (max 5MB immagini annunci)
├── .env.example                # Variabili ambiente Firebase & Stripe
├── functions/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/index.ts            # Cloud Functions: Price Drop Email, Chat, Escrow, Digest
└── src/
    ├── config/firebase.ts      # Inizializzazione Firebase Auth / Firestore / Storage
    ├── context/AppContext.tsx  # State management (Firebase Live + Demo Fallback)
    ├── data/seedData.ts        # Catalogo ISBN, utenti demo Privati/Aziende/Admin, annunci
    ├── services/pricingEngine.ts # Algoritmo Prezzo Consigliato (50% listino + media ISBN)
    ├── types/index.ts          # Modelli TypeScript completi
    └── components/
        ├── Navbar.tsx
        ├── AuthModal.tsx       # Switch Privato vs Azienda + Google Sign-In + GDPR
        ├── HomePage.tsx        # Feed Subito.it, In Evidenza, Scanner ISBN, Filtri, Sponsor
        ├── ListingDetail.tsx   # Dettaglio annuncio, box venditore, spedizioni, Escrow
        ├── CreateListing.tsx   # Ricerca ISBN, Prezzo Consigliato, Paywall Pro
        ├── ChatDrawer.tsx      # Chat in tempo reale + offerte
        ├── SellerDashboard.tsx # Analytics venditore + trigger ribasso prezzo
        ├── AdminDashboard.tsx  # Fee %, verifica aziende, abbonamenti, moderazione
        ├── SubscriptionsModal.tsx
        └── LegalPrivacyPage.tsx
```

---

## 2. Comandi Esatti per Capacitor Android & Generazione `.apk`

1. **Installa dipendenze e compila la Web App:**
   ```bash
   npm install
   npm run build
   ```
2. **Inizializza e aggiungi la piattaforma Android (la prima volta):**
   ```bash
   npx cap init "ReBook Market" "com.rebookmarket" --web-dir=dist
   npx cap add android
   ```
3. **Sincronizza ogni modifica React con il progetto Android:**
   ```bash
   npm run build && npx cap sync android
   ```
4. **Esporta il file `.apk`:**
   - **Opzione A (Android Studio GUI):**
     ```bash
     npx cap open android
     ```
     In Android Studio: *Build → Build Bundle(s) / APK(s) → Build APK(s)*.
   - **Opzione B (Gradle CLI diretto, senza aprire IDE):**
     ```bash
     cd android
     ./gradlew assembleDebug
     # Output APK debug: android/app/build/outputs/apk/debug/app-debug.apk
     # Per release firmata:
     ./gradlew assembleRelease
     ```
   - **Opzione C (Cloud automatico senza Android Studio via GitHub Actions):**
     È già pronto il workflow `.github/workflows/android-apk.yml`: facendo push su `main`/`master` (o avviandolo manualmente dalla tab **Actions** di GitHub), compila l'APK e lo rende scaricabile negli **Artifacts** (`RebookMarket-debug-apk`).

---

## 3. Configurazione Firebase (Piano Gratuito Spark vs Blaze)

### Deploy su Piano Gratuito (Spark — senza carta di credito)
`firebase.json` è configurato con **Firestore + Hosting** (entrambi gratuiti su piano Spark; le foto vengono compresse client-side e salvate su Firestore senza Firebase Storage):
```bash
firebase login
npm run build
firebase deploy
# oppure esplicitamente:
firebase deploy --only firestore,hosting
```

### Deploy Opzionale Cloud Functions (richiede piano Blaze)
La cartella `functions/` contiene i trigger avanzati (email automatiche Resend e Stripe Connect). Se in futuro passerai al piano Blaze:
```bash
cd functions && npm install && cd ..
firebase functions:secrets:set RESEND_API_KEY
firebase functions:secrets:set STRIPE_SECRET_KEY
firebase deploy --only functions
```
