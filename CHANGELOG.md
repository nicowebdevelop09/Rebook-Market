# Changelog – Rebook Market

## 1.9
- Animazione iniziale spostata **a schermo intero all'apertura** sia sul sito web che sull'APK Capacitor (rimossa dal lato destro della Home), con tasto discreto **"Salta"** e voce **"Rivedi intro"** nel footer
- Grafica completamente ridisegnata in qualità editoriale: libro cartonato con ombre e bordo pagine, scatola kraft 3/4 con logo **Rebook** e nastro arancione, furgone elettrico moderno con ruote a raggi e cristallo riflesso, e apertura finale su una **vera card HTML/Tailwind nitida** dell'interfaccia dell'app
- Supporto completo a `prefers-reduced-motion`, safe-area Android e chiusura fluida non bloccante

## 1.8
- Nuova animazione narrativa in 4 atti (libro riposto nella scatola Rebook Market → furgone essenziale sul percorso → apertura scatola ed estrazione libro → pagine che rivelano l'app con annunci, prezzi e filtri)
- Variante **Header Hero** (`variant="hero"`, ~3.0s) integrata nella Home (visibile anche su mobile, compatta, con pulsante "Rivedi" e CTAs sempre cliccabili subito)
- Variante **Apertura APK Capacitor** (`variant="splash"`, ~2.3s) in `App.tsx`, visibile solo su app nativa al primo avvio di sessione, con safe-area, pulsante "Salta" e rispetto di `prefers-reduced-motion`

## 1.7
- Anteprima di condivisione del link (titolo, descrizione e logo dell'app su WhatsApp, Telegram, Facebook, LinkedIn, X): logo quadrato 512 px in og-image.png e tag in index.html
- Corretti indirizzi sbagliati (https://web.app) in canonical, og:url, robots.txt e sitemap.xml

## 1.6
- Aggiornamenti: ogni nuovo APK sostituisce quello installato, senza disinstallare (firma di debug sempre uguale e numero di versione interno automatico a ogni build)
- La firma stabile è incorporata nel workflow: il secret ANDROID_DEBUG_KEYSTORE_B64 non è più obbligatorio
- Pubblicazione automatica del sito su Firebase a ogni modifica (nuovo workflow firebase-hosting.yml, accesso a Google Cloud senza chiavi e senza secret)
- Workflow aggiornati a Node 24 e alle ultime versioni delle azioni GitHub; il workflow del sito verifica da solo che online ci sia la versione nuova

## 1.5
- Fix crash all'avvio su Android: abilitato il supporto Google del plugin di accesso (variables.gradle)

## 1.4
- Accesso con Google ripristinato anche nell'app Android (selettore account nativo)
- Fix schermo: la barra in alto non sborda più, l'app non si allarga oltre il telefono; preferiti e tema scuro passano nel menu
- Notifiche e menu account a tutta larghezza su telefono; toast e schede di accesso sistemati
- Grafica più sobria: tolti aloni, riflessi e sfondo sfumato della 1.3; restano pressione tattile sui pulsanti, annunci che entrano a scaglioni, barra di avanzamento della lettura
- Android: firma di debug stabile (serve per Google)

## 1.3
- Grafica: ombre a due strati e sollevamento morbido sulle card
- Pulsanti arancioni con riflesso e alone colorato
- Campi di input con anello di focus morbido
- Sfondo con alone caldo leggero (chiaro e scuro) e selezione testo in tinta
- Caricamenti con onda luminosa al posto del lampeggio; modali con sfondo sfocato
- Titoli bilanciati, barra di scorrimento sottile, colore barra del telefono per tema chiaro/scuro

## 1.2
- Fix accesso: errori di login/registrazione ora visibili con messaggi chiari (prima il bottone Google falliva in silenzio)
- Accesso con Google nascosto nell'app Android (il popup non funziona nella WebView); resta email e password
- Messaggi specifici per chiave API con restrizioni, rete assente, metodo non abilitato
- Firestore: rilevamento automatico del long polling per la WebView Android (dati e profilo che non si caricavano)

## 1.1
- Nuova icona dell'app (libro aperto con freccia di riuso, sfondo blu e arancione): icone legacy, rotonde e adattive Android
- Nuova schermata di avvio (splash) con lo stesso stile, per tutte le densità e orientamenti
- `versionName` 1.1, `versionCode` 2
