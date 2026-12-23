# Scatola delle decisioni discutibili

Un oracolo scortese che deciderà al posto tuo, bloccherà i tuoi impulsi e seppellirà i tuoi rimuginii nel Cimitero delle pessime decisioni. Se proverai a riesumarne uno, ti accuserà di scavare.

Per ora è spenta.

![La pagina della Scatola: nera con bordo viola che pulsa, scritta "stato: spenta" e l'avviso che il cimitero non accetta ospiti](docs/images/scatola.webp)

## Cosa c'è davvero

Le fondamenta: la pagina qui sopra, il tema, gli strati `core`, `engine`, `persistence` e `ui` ancora vuoti, una regola di lint che impedisce a `core` di importare React o Next, e due test che dimostrano che l'impalcatura dei test funziona. Nessun verdetto, nessuna tomba.

In roadmap si chiama M0. Quello che deve arrivare:

1. M1, la Scatola come oggetto, con il simulatore dello schermo fisico
2. M2, la sepoltura, con epitaffio e cimitero
3. M3, l'accusa quando torni a scavare
4. M4 la voce, M5 le modalità Caos e Razionale

L'idea è che resti tutto nel browser, senza backend, account o AI, e che un giorno la stessa logica piloti un dispositivo vero.

## Accenderla (si fa per dire)

```bash
pnpm install
pnpm dev
```

Poi [localhost:3000](http://localhost:3000). È fatta con Next.js 16, React 19, Tailwind 4 e TypeScript.

Gli altri comandi sono `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm test` (o `test:watch`) e `pnpm typecheck`. Su un clone appena fatto `typecheck` fallisce perché i tipi delle route non esistono ancora: esegui prima `pnpm build` o `pnpm dev`.

<details>
<summary>Dove va cosa</summary>

| Cartella | Ruolo |
| --- | --- |
| `app/` | route Next, compongono la UI e non contengono logica |
| `core/` | dominio puro, senza React, Next o I/O |
| `engine/` | casi d'uso, con le dipendenze iniettate |
| `persistence/` | salvataggio nel browser e migrazioni |
| `ui/` | schermi, simulatore, dashboard e stato React |

</details>

I dettagli stanno nella [product spec](docs/product-spec.md), nella [technical spec](docs/technical-spec.md) e nella [roadmap](docs/roadmap.md). Il [piano originale](docs/reference/decision-box-react-original-plan.md) è lì come reperto.
