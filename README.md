# 📋 Sistema di Gestione Questionari

Un'applicazione web completa per la creazione, gestione e analisi di questionari con funzionalità avanzate di reporting e stampa.

## 🎯 Punti Focali dell'Applicazione

### ✨ **Caratteristiche Principali**

- **🔐 Sistema di Autenticazione**: Login e registrazione utenti
- **📝 Creazione Questionari**: Editor interattivo con drag-and-drop
- **📊 Analisi Risultati**: Grafici dinamici e statistiche dettagliate
- **🖨️ Stampa Professionale**: Export ottimizzato per stampa con grafici
- **� Export Multi-formato**: Esportazione dati in JSON e CSV con UI elegante
- **�💾 Database SQLite**: Migrazione da MySQL per semplicità deployment
- **📱 Design Responsive**: Interfaccia ottimizzata per desktop e mobile
- **🎨 UI Moderna**: Basata su Bootstrap 5 con iconografia Bootstrap Icons

### 🏆 **Funzionalità Avanzate**

- **Modifica Questionari**: Editing completo con preservazione ID
- **Tipi di Domande Multiple**: Testo, scelta singola, multipla, valutazioni
- **Riordinamento Drag-and-Drop**: Riorganizzazione intuitive delle domande
- **Esportazione Dati**: Export risultati in formato standardizzato
- **Grafici Interattivi**: Visualizzazioni con Chart.js
- **Gestione Scadenze**: Questionari con date di scadenza opzionali

## 🏗️ Architettura dell'Applicazione

### 📁 **Struttura del Progetto**

```
dev_requirements/
├── src/                          # Codice sorgente principale
│   ├── __init__.py              # Inizializzazione modulo Python
│   ├── main.py                  # Entry point Flask application
│   ├── models/                  # Modelli dati e ORM
│   │   ├── models.py           # Definizioni SQLAlchemy
│   │   └── user.py             # Modello utente
│   ├── routes/                  # Endpoint API REST
│   │   ├── survey.py           # API questionari e risultati
│   │   └── user.py             # API autenticazione utenti
│   └── static/                  # Assets frontend
│       ├── app.js              # Logica JavaScript principale
│       ├── index.html          # Single Page Application
│       └── styles.css          # Stili CSS e media queries
├── requirements.txt             # Dipendenze Python
├── init_db.py                  # Script inizializzazione database
├── database.db                # Database SQLite (auto-generato)
├── SQLITE_MIGRATION.md        # Documentazione migrazione
├── PRINT_FUNCTIONALITY.md     # Guida funzionalità stampa
└── README.md                  # Questo file
```

### 🔧 **Stack Tecnologico**

#### **Backend**
- **Flask 2.x**: Framework web Python minimalista
- **SQLAlchemy**: ORM per gestione database
- **SQLite**: Database embedded per semplicità
- **Werkzeug**: Utilities web e security

#### **Frontend**
- **Vanilla JavaScript**: Logica client-side pura
- **Bootstrap 5**: Framework CSS responsive
- **Bootstrap Icons**: Iconografia moderna
- **Chart.js**: Libreria grafici interattivi
- **HTML5 + CSS3**: Markup e styling moderni

#### **Database Schema**
```sql
Users (id, username, email, password_hash, created_at)
Surveys (id, title, description, creator_id, is_active, expires_at, created_at)
Questions (id, survey_id, text, question_type, required, position)
Options (id, question_id, text, position)
Responses (id, survey_id, respondent_email, submitted_at)
Answers (id, response_id, question_id, answer_text, selected_option_id)
```

## 🔄 **Flusso Applicativo**

### 👤 **Gestione Utenti**

1. **Registrazione/Login**
   - Form di autenticazione con validazione
   - Session management lato server
   - Password hashing con Werkzeug

2. **Dashboard Utente**
   - Overview questionari creati
   - Statistiche rapide
   - Accesso rapido alle funzionalità

### 📝 **Creazione Questionari**

1. **Form Builder Interattivo**
   ```javascript
   // Esempio struttura dati questionario
   {
     title: "Questionario Soddisfazione",
     description: "Valuta la tua esperienza",
     questions: [
       {
         text: "Come valuti il servizio?",
         type: "single_choice",
         required: true,
         options: ["Ottimo", "Buono", "Discreto", "Scarso"]
       }
     ]
   }
   ```

2. **Tipi di Domande Supportati**
   - **text**: Risposta libera
   - **single_choice**: Scelta singola con radio button
   - **multiple_choice**: Scelta multipla con checkbox
   - **rating**: Valutazione numerica

3. **Funzionalità Editor**
   - Drag-and-drop per riordinamento
   - Preview in tempo reale
   - Validazione form lato client
   - Salvataggio automatico stato

### 📊 **Sistema di Analisi**

1. **Raccolta Dati**
   ```python
   # Endpoint API per invio risposte
   @survey_bp.route('/surveys/<int:survey_id>/responses', methods=['POST'])
   def submit_response(survey_id):
       # Validazione e salvataggio risposta
       # Gestione dati multipli per question types
   ```

2. **Elaborazione Statistiche**
   - Aggregazione dati per tipo domanda
   - Calcolo percentuali e medie
   - Generazione dataset per grafici

3. **Visualizzazione Risultati**
   - Grafici dinamici con Chart.js
   - Tabelle interattive
   - Export dati in formati standard

## 🖨️ **Sistema di Stampa Avanzato**

### 🎨 **CSS Print Optimization**
```css
@media print {
  /* Ottimizzazioni layout stampa */
  .navbar, .btn { display: none !important; }
  body { background: white !important; }
  .card { page-break-inside: avoid; }
}
```

### 📊 **Conversione Grafici**
```javascript
// Conversione Canvas -> Immagine per stampa
function convertChartsForPrint() {
  const canvases = document.querySelectorAll('canvas');
  canvases.forEach(canvas => {
    const dataURL = canvas.toDataURL('image/png', 1.0);
    const img = document.createElement('img');
    img.src = dataURL;
    // Sostituisce canvas con immagine per stampa
  });
}
```

## 🚀 **Setup e Installazione**

### 📋 **Prerequisiti**
- Python 3.8+
- pip package manager
- Browser moderno (Chrome raccomandato)

### ⚡ **Quick Start**

1. **Clone e Setup**
   ```bash
   cd dev_requirements
   pip install -r requirements.txt
   ```

2. **Inizializzazione Database**
   ```bash
   python init_db.py
   ```

3. **Avvio Applicazione**
   ```bash
   python src/main.py
   ```

4. **Accesso**
   - URL: http://localhost:5001
   - Registra nuovo utente o usa credenziali esistenti

### 🔧 **Configurazione**

#### **Database**
```python
# src/main.py
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
```

#### **Security**
```python
# Chiave segreta per sessioni (cambiale in produzione)
app.config['SECRET_KEY'] = 'your-secret-key-here'
```

## 📈 **API Endpoints**

### 🔐 **Autenticazione**
```
POST /api/login          # Login utente
POST /api/register       # Registrazione
POST /api/logout         # Logout
```

### 📋 **Questionari**
```
GET    /api/users/{id}/surveys           # Lista questionari utente
POST   /api/surveys                      # Crea questionario
GET    /api/surveys/{id}                 # Dettagli questionario
PUT    /api/surveys/{id}                 # Modifica questionario
DELETE /api/surveys/{id}                 # Elimina questionario
```

### 📊 **Risposte e Risultati**
```
POST /api/surveys/{id}/responses               # Invia risposta
GET  /api/surveys/{id}/results                 # Ottieni risultati
GET  /api/surveys/{id}/responses/export        # Export JSON
GET  /api/surveys/{id}/responses/export/csv    # Export CSV  
GET  /api/surveys/{id}/responses/export/formats # Formati disponibili
```

## 🎨 **Design Pattern Utilizzati**

### 🏛️ **Architecture Patterns**

1. **MVC (Model-View-Controller)**
   - **Model**: SQLAlchemy models (`src/models/`)
   - **View**: HTML templates e JavaScript (`src/static/`)
   - **Controller**: Flask routes (`src/routes/`)

2. **Repository Pattern**
   - Astrazione accesso dati tramite SQLAlchemy
   - Separazione logica business da persistenza

3. **Single Page Application (SPA)**
   - Navigazione client-side via JavaScript
   - API REST per comunicazione server

### 💻 **Frontend Patterns**

1. **Module Pattern**
   ```javascript
   // Organizzazione codice in funzioni modulari
   function setupNavigation() { /* ... */ }
   function setupSurveyCreation() { /* ... */ }
   function setupResults() { /* ... */ }
   ```

2. **Event-Driven Architecture**
   ```javascript
   // Gestione eventi DOM
   document.getElementById('save-survey-btn')
     .addEventListener('click', saveSurvey);
   ```

3. **State Management**
   ```javascript
   // Variabili globali per stato applicazione
   let currentUser = null;
   let editingSurveyId = null;
   let questions = [];
   ```

## 🔒 **Sicurezza**

### 🛡️ **Misure Implementate**

1. **Password Security**
   - Hashing con Werkzeug
   - No plaintext storage

2. **Session Management**
   - Flask sessions con secret key
   - Timeout automatico

3. **Input Validation**
   - Sanitizzazione dati client-side
   - Validazione server-side

4. **SQL Injection Prevention**
   - SQLAlchemy ORM parametrized queries
   - No query raw SQL

## 📊 **Performance e Scalabilità**

### ⚡ **Ottimizzazioni Attuali**

1. **Frontend**
   - Minificazione CSS (production ready)
   - Lazy loading grafici
   - Event delegation

2. **Backend**
   - Query optimization con SQLAlchemy
   - Indici database appropriati
   - Caching session-based

3. **Database**
   - SQLite per deployment semplificato
   - Schema normalizzato
   - Foreign keys per integrità

### 🔮 **Scalabilità Futura**

1. **Database Migration**
   - Ready per PostgreSQL/MySQL
   - Schema migration scripts

2. **Caching Layer**
   - Redis per session storage
   - Query result caching

3. **Load Balancing**
   - Stateless design ready
   - API REST scalable

## 🧪 **Testing e Debug**

### 🔍 **Debug Features**
- Console logging estensivo
- Error handling con feedback utente
- Browser dev tools integration

### 📝 **File di Test**
- `test_edit.html`: Test isolato funzionalità edit
- Debug endpoints in development mode

## 📚 **Documentazione Aggiuntiva**

- **[SQLITE_MIGRATION.md](SQLITE_MIGRATION.md)**: Guida migrazione database
- **[PRINT_FUNCTIONALITY.md](PRINT_FUNCTIONALITY.md)**: Documentazione stampa
- **Inline Comments**: Codice commentato per manutenibilità

## 🤝 **Contribuire**

### 📋 **Guidelines**
1. Segui il pattern architetturale esistente
2. Aggiungi commenti "Generated by Copilot" per nuove funzionalità
3. Testa su browser multipli
4. Documenta API changes

### 🔄 **Git Workflow**
```bash
git add .
git commit -m "feat: Nuova funzionalità"
# Follow conventional commits pattern
```

## 📞 **Supporto e Manutenzione**

### 🐛 **Troubleshooting Comune**
1. **Database locked**: Riavvia applicazione
2. **Port in use**: Cambia porta in `main.py`
3. **Charts not printing**: Verifica browser compatibility

### 🔧 **Maintenance Tasks**
- Backup database.db regolarmente
- Monitora log applicazione
- Update dipendenze Python periodicamente

---

**Versione**: 2.0.0 (SQLite + Print Features)  
**Ultimo Update**: Luglio 2025  
**Licenza**: MIT  
**Autore**: Sviluppato con GitHub Copilot
