# Scatola delle decisioni discutibili — Planning React

## Obiettivo generale

La **Scatola delle decisioni discutibili** è un dispositivo fisico + web app con personalità, usato per prendere decisioni, bloccare impulsi, seppellire rimuginii e riconoscere quando si sta tentando di riesumare pensieri già morti.

La versione React serve a due cose:

1. **Simulatore della Box**, cioè una UI quadrata/terminale che rappresenta quello che un giorno si vedrà sullo schermo fisico.
2. **Dashboard completa**, cioè le pagine comode dove inserire opzioni, vedere il cimitero, configurare frasi, consultare lo storico, usare il microfono e gestire le feature più complesse.

La logica deve essere progettata in modo che ogni modalità produca un risultato strutturato e riutilizzabile anche dalla futura Box fisica.

```ts
type BoxResult = {
  title: string
  message: string
  mode: 'chaos' | 'rational' | 'intervention' | 'no-excuses' | 'biased' | 'cemetery'
  mood: 'neutral' | 'judging' | 'graveyard' | 'warning' | 'glitch'
  microAction?: string
  epitaph?: string
  ledEffect?: 'purple-pulse' | 'glitch' | 'grave-glow'
}
```

---

## Struttura delle pagine

Route previste:

```txt
/
  Home / Box Simulator

/modes/chaos
/modes/rational
/modes/intervention
/modes/no-excuses
/modes/biased

/cemetery
/cemetery/new
/cemetery/check
/cemetery/:id

/history
/stats
/settings
/device-preview
```

La pagina più importante è `/`, cioè **Box Simulator**. Deve sembrare la Box fisica: display quadrato, modalità standby, frasi strane, Ryuk digitale, pulsante viola simulato, manopola simulata, schermata risultato. Da qui si può entrare nelle modalità principali.

---

## Home / Box Simulator

Questa è la landing principale dell’app. Deve contenere lo schermino della Box e simulare il comportamento fisico.

### Contenuti

- Schermata standby con frasi tipo: “Il rimuginio è vietato dopo le 23:00”.
- Mini Ryuk/pixel cat o placeholder.
- Menu modalità: Chaos, Rational, Intervention, No Excuses, Biased, Cimitero.
- Ultimo verdetto emesso.
- Pulsante viola “DECIDI” o “SEPPELLISCI”.
- Indicatori finti di stato: `idle`, `thinking`, `judging`, `graveyard mode`.

Questa pagina deve definire l’identità visiva del progetto: nero, viola, terminale rituale, atmosfera tech-witchy e sarcasmo.

---

## Modalità principali

### Chaos

Sceglie davvero a caso.

Serve quando si vuole delegare una decisione semplice senza pensarci troppo. La Box può però commentare male se l’utente continua a rifiutare il risultato.

### Campi

- Nome decisione.
- Opzioni.
- Categoria.
- Pulsante “Lascia decidere al caos”.
- Risultato.
- Azioni dopo il risultato: accetto, rifiuto, rilancia, seppellisci questa decisione.

### Feature importante

Contatore dei rifiuti. Se l’utente rifiuta tre risultati, la Box commenta.

### Esempi di output

> “Hai chiesto il caos. Il caos ha risposto. Ora non fare la sofisticata.”

> “Il caos ha parlato. Il fatto che tu sia contrariata è un dato interessante.”

---

### Rational

Assegna un punteggio alle opzioni usando criteri pratici.

Non deve essere perfetta, ma deve aiutare a non decidere solo a sentimento.

### Criteri

- Tempo richiesto.
- Costo.
- Urgenza.
- Energia richiesta.
- Utilità.
- Conseguenze.
- Scadenza/vicinanza.

### Funzionamento

L’utente inserisce opzioni e per ogni opzione assegna punteggi, idealmente con slider da 1 a 5 o da 1 a 10. La Box calcola uno score e suggerisce l’opzione migliore, spiegando il verdetto in modo secco.

### Esempi di output

> “La Box ha analizzato costo, energia e urgenza. Purtroppo devi fare la cosa utile.”

> “Ha vinto ‘studiare 25 minuti’ perché ha alta utilità, urgenza alta e costo basso. Orribile, ma vero.”

---

### Intervention

Modalità anti-impulso.

Serve soprattutto per acquisti impulsivi, messaggi da non mandare, nuovi progetti aperti per ansia o decisioni fatte di pancia.

### Tipi di intervento

- Acquisto.
- Messaggio.
- Nuovo progetto.
- Scelta impulsiva generica.

### Per gli acquisti chiede

- Prezzo.
- Quanto lo vuoi da 1 a 10.
- Quanto ti serve davvero da 1 a 10.
- Quante ore di lavoro equivale.
- Puoi aspettare 24 ore?
- Lo compreresti ancora se non potessi mostrarlo a nessuno?

### Feature utile

Lista “in attesa”. La Box può dire: non è vietato, ma torna tra 24/48 ore.

### Esempi di output

> “Questo acquisto costa 4,2 ore della tua vita lavorativa. La Box suggerisce di calmarti.”

> “Questo acquisto costa 4,2 ore della tua vita lavorativa. La Box suggerisce di calmarti teatralmente.”

---

### No Excuses

Sceglie la cosa che è stata rimandata più a lungo.

Serve quando si continua a girare intorno a una task evitando proprio quella più importante.

### Campi

- Nome task.
- Categoria.
- Da quanto è rimandata.
- Importanza.
- Energia richiesta.
- Scadenza.
- Motivo della fuga.

### Funzionamento

La Box sceglie la task che l’utente sta evitando da più tempo o quella con miglior rapporto utilità/energia.

### Esempio output

> “La cosa che stai evitando è stata localizzata. Brutta notizia: è ancora lì.”

Questa modalità si collega bene a studio, Trajecta, progetti e cose pratiche.

---

### Biased

Modalità psicologica.

Non deve calcolare in modo oggettivo, ma aiutare a capire cosa si vuole davvero. Funziona come il trucco del lancio della moneta: quando esce un risultato e dà fastidio, si capisce che forse si sperava nell’altro.

### Flusso

1. Inserimento di due o più opzioni.
2. La Box fa alcune domande.
3. La Box propone una scelta.
4. Chiede: “Quando hai visto il risultato, eri sollevata o delusa?”
5. Se l’utente è delusa, la Box segnala che probabilmente voleva l’altra opzione.

### Domande possibili

- “Quale opzione speri che io scelga?”
- “Quale opzione ti farebbe sentire più sollevata?”
- “Quale opzione stai cercando di giustificare?”
- “Se nessuno potesse giudicarti, cosa sceglieresti?”

### Esempio output

> “La Box sospetta che tu abbia già deciso e stia cercando autorizzazione.”

---

## Cimitero delle pessime decisioni

Questa è la feature più importante e più originale.

Non serve solo a registrare decisioni evitate o acquisti non fatti. Serve anche a **buttare dentro pensieri, rimuginii, sensi di colpa, vergogna, ansia, rimpianti e loop mentali**.

### Esempi di cose da seppellire

- “Sto rimuginando sull’esame che non ho studiato in tempo.”
- “Ho perso troppi giorni, ormai è rovinato.”
- “Dovevo iniziare prima.”
- “Mi sento stupida perché non ho fatto abbastanza.”
- “Voglio comprare questa cosa ma so che è impulsivo.”
- “Voglio iniziare un altro progetto invece di finire quello aperto.”

La Box non deve necessariamente risolvere il pensiero. Deve ascoltarlo, dargli forma, capire se contiene qualcosa di utile, e poi seppellire la parte che non serve più.

### Ogni tomba può avere

- Testo originale.
- Frase normalizzata.
- Categoria.
- Peso emotivo.
- Tipo: rimuginio, impulso, acquisto, progetto, studio, vergogna, ansia, rimpianto.
- Azione ancora possibile, se esiste.
- Micro-azione consigliata.
- Epitaffio.
- Data di sepoltura.
- Stato: sepolto temporaneamente, sepolto definitivamente, riesumato, bandito.

---

## Separazione tra colpa inutile e azione utile

La Box non deve diventare uno strumento per evitare tutto. Deve distinguere tra:

> “Questo pensiero segnala qualcosa che posso ancora fare?”

oppure:

> “Questo pensiero è solo autocondanna travestita da analisi?”

### Esempio

Input:

> “Non ho studiato Analisi in tempo, sono scema.”

Output possibile:

- Pensiero normalizzato: “Sto trasformando il ritardo nello studio in autocondanna.”
- Epitaffio: “Qui giace l’idea che insultarsi recuperi il tempo perso.”
- Micro-azione: “Aprire il PDF e fare 20 minuti di esercizi.”
- Messaggio Box: “Pensiero ascoltato. Non promosso a capo della giornata.”

Se c’è un’azione utile, la Box lascia una micro-azione. Se non c’è, seppellisce e basta.

---

## Rilevamento riesumazioni

Altra feature centrale.

Se l’utente dice di nuovo una cosa simile a un pensiero già sepolto, la Box deve riconoscerlo e rispondere come se lo beccasse a scavare nel cimitero.

### Esempio

Prima tomba:

> “Non ho studiato in tempo per l’esame.”

Poi dopo:

> “Ormai ho buttato via troppi giorni.”

La Box dovrebbe capire che è lo stesso nucleo emotivo.

### Risposta

> “Bene. Questa cosa era già morta, seppellita 8 metri sotto terra. Smettila di scavare.”

### Altre frasi

- “Riesumazione rilevata.”
- “Questo pensiero è stato sepolto con cerimonia completa. Richiesta di scavo negata.”
- “Il Ghost of Bad Decisions ha provato ad aprire la tomba. Death ha respinto la richiesta.”

### Implementazione

Nella prima versione si può fare con tag/parole chiave. Più avanti con embeddings e similarity search.

---

## Pagine del Cimitero

### `/cemetery`

Pagina principale del Cimitero. Mostra tutte le tombe.

Deve essere una vista archivio/cimitero, non una tabella fredda.

Ogni tomba mostra:

- Titolo normalizzato.
- Categoria.
- Tipo.
- Peso emotivo.
- Epitaffio.
- Data di sepoltura.
- Stato: sepolto, temporaneo, bandito, riesumato.
- Numero di tentativi di riesumazione.

### Filtri

- Studio.
- Acquisti.
- Progetti.
- Vergogna.
- Ansia.
- Rimpianto.
- Impulso.
- Rimuginio.

Da qui si può aprire il dettaglio di una tomba.

---

### `/cemetery/new`

Pagina per buttare dentro un pensiero.

Deve avere sia input testuale sia input vocale.

### Flusso

1. Scrivi o parli.
2. La Box analizza.
3. Mostra una proposta di tomba.
4. L’utente conferma o modifica.
5. La tomba viene salvata.

### Campi generati

- Testo originale.
- Frase normalizzata.
- Categoria.
- Tipo.
- Peso emotivo.
- È azionabile?
- Micro-azione.
- Epitaffio.
- Messaggio della Box.

Per MVP si può fare con regole finte/locali, non AI vera. Per esempio:

- Se trova parole come “esame”, “studiare”, “sessione”, categoria studio.
- Se trova “comprare”, “costa”, “ordine”, categoria acquisto.

---

### `/cemetery/check`

Serve per testare se un nuovo pensiero assomiglia a qualcosa già sepolto.

L’utente inserisce o parla un pensiero. La Box cerca nel cimitero.

Se trova una tomba simile, mostra:

> “Riesumazione rilevata.”

Poi:

> “Bene. Questa cosa era già morta, seppellita 8 metri sotto terra. Smettila di scavare.”

### Azioni possibili

- Lascia sepolto.
- Aggiungi nota alla tomba.
- Riesuma solo se c’è una nuova azione concreta.
- Fai rituale anti-scavo.

---

### `/cemetery/:id`

Pagina dettaglio di una singola tomba.

### Contenuti

- Testo originale.
- Frase normalizzata.
- Epitaffio.
- Categoria.
- Peso emotivo.
- Micro-azione.
- Stato.
- Timeline: quando è stata sepolta, quante volte è stata riesumata, note aggiunte.

### Pulsanti

- “Lascia sepolta.”
- “Aggiungi nota.”
- “Riesuma.”
- “Bandisci definitivamente.”
- “Trasforma in task.”

Questa pagina è importante perché il Cimitero non è solo archivio, ma memoria narrativa.

---

## History

Route: `/history`

Qui si vedono tutte le decisioni prese dalla Box.

### Contenuti

- Decisioni Chaos.
- Decisioni Rational.
- Interventi anti-impulso.
- Risultati accettati.
- Risultati rifiutati.
- Quante volte l’utente ha rilanciato.
- Quante volte l’utente ha ignorato la Box.

Qui può nascere la personalità della Box.

### Esempio frase

> “Hai chiesto 17 verdetti e ne hai rispettati 3. Interessante concetto di autorità.”

---

## Stats

Route: `/stats`

Statistiche più visuali.

### Possibili statistiche

- Soldi risparmiati.
- Acquisti sepolti.
- Decisioni accettate.
- Decisioni rifiutate.
- Pensieri più riesumati.
- Categorie più frequenti.
- Ore salvate o perse.
- Task più rimandate.

Non deve essere una dashboard aziendale brutta. Deve sembrare un report maledetto.

---

## Settings

Route: `/settings`

Configurazione della Box.

### Impostazioni

- Nome della Box.
- Livello di sarcasmo.
- Frasi standby.
- Categorie personalizzate.
- Peso dei criteri Rational.
- Soglie per Intervention.
- Costo orario per calcolare ore di lavoro.
- Privacy/storage.
- Tema visivo.
- Abilitare/disabilitare input vocale.
- Abilitare/disabilitare AI quando arriverà.

---

## Device Preview

Route: `/device-preview`

Questa pagina serve a vedere esattamente cosa andrà sul display fisico.

Deve essere limitata a 480×480 o alla risoluzione del display acquistato.

Qui non va messa tutta la dashboard, ma solo la UI compatta che un giorno verrà portata su ESP32.

### Schermate

- Standby.
- Menu.
- Risultato.
- Riesumazione rilevata.
- Tomba sepolta.
- Errore/glitch.

È una pagina utile perché React diventa il prototipo dello schermo fisico.

---

## Input vocale

La voce deve essere una feature globale, non necessariamente una pagina separata.

Può comparire in:

- Nuova sepoltura.
- Check riesumazione.
- Intervention.
- Biased.
- No Excuses.

### Flusso UI

1. Pulsante “tieni premuto per parlare” o “inizia registrazione”.
2. Stato: “Il cimitero sta ascoltando.”
3. Trascrizione mostrata in tempo reale o dopo.
4. Pulsante “usa questo testo”.
5. Passaggio all’analisi.

Per MVP si può fare una cosa semplice: bottone microfono che riempie il campo testo. Se il browser non supporta bene la dettatura, fallback manuale.

---

## Roadmap

### Fase 1 — React shell

Obiettivo: far esistere la Box.

- Setup React.
- Routing.
- Layout base.
- Tema nero/viola.
- Box Simulator.
- Device Preview 480×480.
- Dati finti.
- Nessuna AI, nessun backend.

Questa fase deve dare subito soddisfazione visiva.

---

### Fase 2 — Motore locale

Obiettivo: far funzionare le modalità.

- Implementare Chaos.
- Implementare Rational base.
- Implementare Intervention base.
- Implementare No Excuses base.
- Implementare Biased base.

Ogni modalità deve produrre un `BoxResult`.

---

### Fase 3 — Cimitero locale

Obiettivo: rendere reale la feature principale.

- Creare nuova tomba.
- Lista tombe.
- Dettaglio tomba.
- Salvataggio in localStorage.
- Epitaffi generati con template.
- Categorie/tag.
- Peso emotivo.
- Micro-azione.

---

### Fase 4 — Riesumazioni v1

Obiettivo: la Box riconosce pensieri simili in modo semplice.

- Keyword matching.
- Tag matching.
- Similarità base tra frasi.
- Se trova match, mostra “Riesumazione rilevata”.
- Salva tentativi di riesumazione.

---

### Fase 5 — Voce

Obiettivo: parlare invece di scrivere.

- Input vocale su Nuova sepoltura.
- Input vocale su Check riesumazione.
- Fallback manuale.
- Push-to-talk come esperienza.

---

### Fase 6 — Dashboard e statistiche

Obiettivo: farla diventare usabile nel tempo.

- History.
- Stats.
- Settings.
- Editor frasi.
- Export/import dati.

---

### Fase 7 — Backend

Obiettivo: passare da giocattolo locale a sistema vero.

- API.
- Database.
- Autenticazione opzionale.
- Sincronizzazione.
- Preparazione per Box fisica.

---

### Fase 8 — AI vera

Obiettivo: rendere intelligente il cimitero.

- Normalizzazione pensieri.
- Classificazione.
- Epitaffi generati.
- Micro-azioni.
- Embeddings.
- Similarity search seria.

---

### Fase 9 — ESP32

Obiettivo: collegare la Box fisica.

- Endpoint per mandare stato al device.
- Firmware che mostra result.
- Input fisici: encoder, tasti, LED, buzzer.
- Sincronizzazione device/web.

---

## MVP realistico

Per non far esplodere il progetto, la prima versione deve contenere solo:

- Box Simulator.
- Chaos.
- Rational base.
- Cimitero: nuova tomba, lista, dettaglio.
- Riesumazione finta/base.
- Input vocale base.
- Device Preview.
- Settings minime.

Intervention, No Excuses e Biased possono entrare subito dopo, ma non devono bloccare il primo prototipo.

### Prima milestone vera

> “Posso aprire il sito, scrivere o dettare un rimuginio, la Box lo trasforma in una tomba con epitaffio, e se provo a riscrivere qualcosa di simile mi accusa di scavare.”

Se questa milestone funziona, il cuore della Box esiste già.
