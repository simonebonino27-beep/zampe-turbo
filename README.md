# Zampe Turbo

Calcio arcade con 24 animali: possesso palla, passaggi, contrasti, portieri e una mossa finale con filmato per ognuno. Gira nel browser, su telefono e computer, senza installare niente.

## Metterlo online con GitHub Pages

1. Crea un repository su GitHub, pubblico.
2. Estrai lo zip e carica **il contenuto della cartella** (non lo zip) con *Add file > Upload files*. `index.html` deve stare nella radice del repository.
3. Vai in *Settings > Pages*, scegli *Deploy from a branch*, ramo `main`, cartella `/ (root)`, e salva.
4. Dopo un paio di minuti il gioco è su `https://TUO-NOME.github.io/NOME-REPO/`.

Aprire `index.html` con un doppio clic non funziona: i browser bloccano i moduli dai file locali. Per provarlo sul computer: `python3 -m http.server` nella cartella, poi `http://localhost:8000`.

## Giocare con gli amici

*Online > Crea una stanza*, poi manda il codice di 5 cifre o il link di invito. Fino a 8 persone, partita o torneo, i posti vuoti li prendono i bot.

- Chi crea la stanza fa da host: la partita gira sul suo dispositivo, quindi deve tenere il gioco aperto in primo piano. Se esce, la stanza si chiude.
- Il collegamento è diretto tra i giocatori (WebRTC). Per trovarsi usano il servizio gratuito di PeerJS, che è di terzi e non ha garanzie.
- Con alcune reti mobili o aziendali il collegamento diretto può fallire. Di solito basta passare al Wi-Fi.

## Installarlo sul telefono

- Android: apri il link in Chrome (non nella finestra che si apre dentro un'altra app) e tocca *Installa* nel menu del gioco.
- iPhone: apri il link in Safari, *Condividi > Aggiungi alla schermata Home*.

Una volta installato parte a schermo intero, in orizzontale, e da solo funziona anche senza rete.

## Comandi

| | Telefono | Tastiera |
|---|---|---|
| Muovi | levetta | WASD o frecce |
| Tira, con la levetta di lato scegli l'angolo | Tira | F, E o Invio |
| Contrasta, quando la palla ce l'hanno loro | stesso tasto | F, E o Invio |
| Mossa finale, con l'anello pieno e la palla | stesso tasto | F, E o Invio |
| Passa, o chiama la palla se ce l'ha un compagno. Da soli: allungo | Passa | Maiusc o Q |
| Salta, evita i contrasti | Salta | Spazio |
| Telecamera | icona in alto | C |
| Pausa | icona in alto | P o Esc |

Passaggi, contrasti, tiri e gol riempiono l'anello del tasto grande. Il portiere si sceglie in *Animali > Mettilo in porta*.

Supplementari: un minuto, chi segna vince. Se resta pari passa chi ha tirato di più in porta.

## File

- `index.html` interfaccia
- `game.js` motore, fisica, partite, torneo, online. Statistiche e hitbox degli animali sono nell'elenco `KIND`
- `beast.js` pelo, pelle, animazioni, skin e accessori
- `manifest.json`, `sw.js`, `i/` installazione e icone
- `f/` font Barlow (licenza OFL)
- `m/` modelli 3D, `c/` ritratti, `lib/` three.js 0.160 e PeerJS (licenza MIT)

I progressi (bacche, sblocchi, coppe) restano nel browser di ciascuno. Se cambi dispositivo o cancelli i dati del browser, si riparte da zero.
