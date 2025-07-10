# Guida alla Funzionalità di Stampa dei Risultati

## Panoramica
L'applicazione ora include una funzionalità di stampa completa per i risultati dei questionari, permettendo di generare documenti stampabili professionali con grafici e statistiche.

## Come Utilizzare la Stampa

### 1. Accesso alla Funzionalità
- Naviga alla sezione **"Risultati"** dall'applicazione
- Seleziona un questionario dalla lista
- Clicca sul pulsante **"Stampa"** (icona stampante)

### 2. Pulsanti di Stampa Disponibili
- **Stampa** nella pagina dei risultati principali
- **Stampa** nella pagina di visualizzazione dettagliata di un singolo questionario

## Cosa Include la Stampa

### Intestazione Professionale
- Titolo del questionario
- Numero totale di risposte
- Data e ora di stampa

### Riassunto Statistico
- Data di creazione del questionario
- Stato del questionario (Attivo/Inattivo)
- Numero totale di domande
- Numero totale di risposte

### Grafici e Visualizzazioni
- **Grafici convertiti automaticamente** da canvas a immagini per la stampa
- Panoramica delle risposte
- Andamento temporale
- Grafici specifici per ogni domanda

### Risultati Dettagliati
- Risultati per ogni singola domanda
- Statistiche e percentuali
- Layout ottimizzato per la stampa

## Caratteristiche Tecniche

### Ottimizzazioni per la Stampa
- **CSS dedicato**: Stili specifici per @media print
- **Elementi nascosti**: Pulsanti e navigazione non necessari
- **Layout pulito**: Margini e padding ottimizzati
- **Interruzioni di pagina**: Evitate in elementi critici

### Gestione dei Grafici
- Conversione automatica da Canvas a immagini PNG
- Qualità alta per la stampa (1.0 quality)
- Pulizia automatica dopo la stampa
- Fallback in caso di errori di conversione

### Responsive Design
- Layout adattivo per diversi formati di carta
- Tabelle che si adattano alla larghezza della pagina
- Font e dimensioni ottimizzate per la leggibilità

## Suggerimenti per l'Uso

### Prima della Stampa
1. **Verifica i dati**: Assicurati che tutti i risultati siano caricati
2. **Attendi il caricamento**: I grafici devono essere completamente renderizzati
3. **Controlla i messaggi**: L'applicazione mostrerà lo stato di preparazione

### Durante la Stampa
1. **Seleziona il formato**: A4 è raccomandato per risultati ottimali
2. **Orienta la pagina**: Ritratto per la maggior parte dei contenuti
3. **Anteprima**: Usa l'anteprima di stampa del browser per verificare il layout

### Dopo la Stampa
- L'applicazione pulirà automaticamente gli elementi temporanei
- I grafici torneranno alla visualizzazione normale
- Riceverai una conferma di completamento

## Risoluzione Problemi

### I Grafici Non Vengono Stampati
- **Causa**: Errore nella conversione canvas-to-image
- **Soluzione**: Ricarica la pagina e riprova
- **Alternativa**: Usa l'esportazione per salvare come file

### Layout Non Ottimale
- **Verifica**: Il CSS per la stampa è caricato correttamente
- **Browser**: Alcuni browser gestiscono la stampa meglio (Chrome raccomandato)
- **Formato**: Prova con orientamento orizzontale per grafici larghi

### Elementi Mancanti
- **Attesa**: Assicurati che tutti i dati siano caricati prima di stampare
- **Messaggi**: Controlla i messaggi di conferma dell'applicazione
- **Console**: Verifica eventuali errori nella console del browser

## Compatibilità Browser

### Raccomandati
- **Google Chrome**: Miglior supporto per la stampa di grafici
- **Mozilla Firefox**: Buon supporto generale
- **Safari**: Supporto base

### Limitazioni Note
- Internet Explorer: Non supportato
- Browser mobile: Funzionalità limitata

## Personalizzazioni Future

Il sistema è progettato per essere estensibile:
- Aggiunta di loghi aziendali nell'intestazione
- Customizzazione del formato di stampa
- Esportazione diretta in PDF
- Template personalizzati per diversi tipi di questionari

## Supporto

Per problemi o suggerimenti sulla funzionalità di stampa:
1. Verifica la console del browser per errori JavaScript
2. Controlla che tutti i CSS siano caricati correttamente
3. Testa con un browser diverso se necessario
