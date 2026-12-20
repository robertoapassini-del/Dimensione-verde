/*
  Da dove il sito legge i contenuti.

  Di base legge i file nella cartella data/.
  Per farli modificare al garden da un Foglio Google:
    1. importa ogni file .csv come scheda di un Foglio Google;
    2. File → Condividi → Pubblica sul web → scegli la scheda → formato CSV → Pubblica;
    3. incolla qui sotto il link ottenuto al posto di "data/....csv".
  Da quel momento basta modificare il Foglio: il sito si aggiorna da solo.
  Una scheda vuota (solo intestazione) nasconde la sezione corrispondente.
*/
window.DV_CONFIG = {
  fonti: {
    sito: "data/sito.csv",
    orari: "data/orari.csv",
    avvisi: "data/avvisi.csv",
    vetrina: "data/vetrina.csv",
    composizioni: "data/composizioni.csv",
    eventi: "data/eventi.csv",
    consigli: "data/consigli.csv",
    instagram: "data/instagram.csv",
  },
};
