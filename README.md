# Dimensione Verde: prototipo del nuovo sito

Sito statico (HTML, CSS, JS, senza build) per il garden center Dimensione Verde di Torre Faro, Messina.
Direzione scelta: **"Garden di stagione"**, ispirata a Swansons Nursery, Flover e Viridea. La homepage segue la stagione
e online si ordinano solo composizioni e regali, non il catalogo delle piante.

- `index.html`: il prototipo.
- `proposta.html`: la pagina da mandare insieme al link, con cosa c'è, cosa manca e le due strade A e B.

## Vederlo in locale

```powershell
python -m http.server 8080
```

Poi apri http://localhost:8080. Aprendo il file con doppio clic i CSV non si caricano: serve un server.

## Contenuti

Tutti i testi variabili stanno nella cartella `data/`, uno per file CSV:

| File | Cosa contiene |
|---|---|
| `sito.csv` | Titolo, parola in corsivo e colore, testo e 4 foto della stagione, testo composizioni, Chi siamo, contatti, WhatsApp, social |
| `orari.csv` | Orario normale più i periodi speciali (date dal/al gg/mm). Il sito calcola da solo "Aperto ora" |
| `avvisi.csv` | Avviso nella barra in alto, mostrato solo tra le date dal/al |
| `vetrina.csv` | "Questo mese in garden": nome, foto, nota |
| `composizioni.csv` | Foto d'esempio accanto al modulo di richiesta |
| `eventi.csv` | Eventi in garden. Vuoto = sezione e voce di menu nascoste |
| `consigli.csv` | Consigli di stagione. Vuoto = sezione e voce di menu nascoste |
| `instagram.csv` | Post mostrati nella striscia Instagram (codice del post, foto, data) |

Per passarli a un Foglio Google basta importare ogni CSV come scheda, poi "Pubblica sul web" in formato CSV
e incollare i link in `config.js`.

## Richiesta composizione

Il modulo (tipo, occasione, data, nome, note) compone un messaggio WhatsApp verso il numero in `sito.csv → whatsapp`
oppure, se manca, un'email a `sito.csv → email`. Non ci sono pagamenti.

## Fonti dei contenuti (niente inventato)

- Orari, avvisi, foto: dai post Instagram @dimensione_verde (novembre–dicembre 2026), scaricati a 1080 px.
- Contatti: dalla pagina Facebook.
- Testo "Chi siamo", P.IVA: dal vecchio dimensioneverde.eu.
- Testi di stagione e del modulo composizioni: bozze da far confermare al garden.
- Il logo in `assets/img/logo.svg` è una ricostruzione da sostituire con l'originale.

## Pubblicazione su GitHub Pages

1. Crea un repository e carica tutti i file.
2. Vai in Settings → Pages → Deploy from a branch → `main` / root.
3. Il sito è online su `https://<utente>.github.io/<repo>/` (proposta su `/proposta.html`).
