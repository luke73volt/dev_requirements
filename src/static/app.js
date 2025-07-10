// Variabili globali
let currentUser = null;
let currentPage = 'home';
let questions = [];
let editingSurveyId = null;

// Inizializzazione dell'applicazione
document.addEventListener('DOMContentLoaded', function() {
    // Gestione della navigazione
    setupNavigation();
    
    // Gestione dell'autenticazione
    setupAuth();
    
    // Gestione dei questionari
    setupSurveyCreation();
    
    // Gestione dei risultati
    setupResults();
    
    // Carica i dati iniziali
    loadInitialData();
});

// Funzioni di navigazione
function setupNavigation() {
    // Gestione dei link di navigazione
    document.querySelectorAll('[data-page]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navigateTo(this.getAttribute('data-page'));
        });
    });
    
    // Pulsanti aggiuntivi di navigazione
    document.getElementById('home-create-btn').addEventListener('click', () => navigateTo('create-survey'));
    document.getElementById('home-browse-btn').addEventListener('click', () => navigateTo('surveys'));
    document.getElementById('new-survey-btn').addEventListener('click', () => navigateTo('create-survey'));
    document.getElementById('back-to-surveys-btn').addEventListener('click', () => navigateTo('surveys'));
    document.getElementById('back-from-results-btn').addEventListener('click', () => navigateTo('results'));
    document.getElementById('cancel-survey-btn').addEventListener('click', () => navigateTo('surveys'));
}

function navigateTo(page) {
    // Nascondi tutte le pagine
    document.querySelectorAll('.page').forEach(p => p.classList.add('d-none'));
    
    // Mostra la pagina richiesta
    document.getElementById(page + '-page').classList.remove('d-none');
    
    // Aggiorna la pagina corrente
    currentPage = page;
    
    // Azioni specifiche per pagina
    if (page === 'surveys') {
        loadUserSurveys();
    } else if (page === 'create-survey') {
        resetSurveyForm();
    } else if (page === 'results') {
        loadSurveysForResults();
    }
}

// Funzioni di autenticazione
function setupAuth() {
    // Gestione login
    document.getElementById('login-submit').addEventListener('click', handleLogin);
    
    // Gestione registrazione
    document.getElementById('register-submit').addEventListener('click', handleRegister);
    
    // Gestione logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Controlla se l'utente è già loggato (dal localStorage)
    checkLoggedInUser();
}

function handleLogin() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    if (!username || !password) {
        showLoginError('Inserisci username e password');
        return;
    }
    
    // Chiamata API per il login
    fetch('/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Credenziali non valide');
        }
        return response.json();
    })
    .then(data => {
        // Salva i dati utente
        currentUser = {
            id: data.id,
            username: data.username,
            email: data.email,
            isAdmin: data.is_admin
        };
        
        // Salva nel localStorage
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Aggiorna UI
        updateAuthUI();
        
        // Chiudi il modal
        const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        loginModal.hide();
        
        // Mostra messaggio di successo
        showAlert('Login effettuato con successo', 'success');
        
        // Carica i questionari dell'utente
        loadUserSurveys();
    })
    .catch(error => {
        showLoginError(error.message);
    });
}

function handleRegister() {
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    // Validazione
    if (!username || !email || !password) {
        showRegisterError('Tutti i campi sono obbligatori');
        return;
    }
    
    if (password !== confirmPassword) {
        showRegisterError('Le password non coincidono');
        return;
    }
    
    // Chiamata API per la registrazione
    fetch('/api/users', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, email, password })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(data => {
                throw new Error(data.error || 'Errore durante la registrazione');
            });
        }
        return response.json();
    })
    .then(data => {
        // Chiudi il modal
        const registerModal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
        registerModal.hide();
        
        // Mostra messaggio di successo
        showAlert('Registrazione completata con successo. Ora puoi effettuare il login.', 'success');
        
        // Apri il modal di login
        const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
        loginModal.show();
    })
    .catch(error => {
        showRegisterError(error.message);
    });
}

function handleLogout() {
    // Rimuovi i dati utente
    currentUser = null;
    localStorage.removeItem('currentUser');
    
    // Aggiorna UI
    updateAuthUI();
    
    // Torna alla home
    navigateTo('home');
    
    // Mostra messaggio
    showAlert('Logout effettuato con successo', 'info');
}

function checkLoggedInUser() {
    const savedUser = localStorage.getItem('currentUser');
    console.log('Checking logged in user, savedUser:', savedUser); // Generated by Copilot - Debug log
    
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        console.log('User restored from localStorage:', currentUser); // Generated by Copilot - Debug log
        updateAuthUI();
    }
}

function updateAuthUI() {
    if (currentUser) {
        // Mostra info utente
        document.getElementById('auth-buttons').classList.add('d-none');
        document.getElementById('user-info').classList.remove('d-none');
        document.getElementById('username-display').textContent = currentUser.username;
    } else {
        // Mostra pulsanti login/register
        document.getElementById('auth-buttons').classList.remove('d-none');
        document.getElementById('user-info').classList.add('d-none');
    }
}

function showLoginError(message) {
    const errorElement = document.getElementById('login-error');
    errorElement.textContent = message;
    errorElement.classList.remove('d-none');
}

function showRegisterError(message) {
    const errorElement = document.getElementById('register-error');
    errorElement.textContent = message;
    errorElement.classList.remove('d-none');
}

// Funzioni per la gestione dei questionari
function setupSurveyCreation() {
    // Gestione del form per aggiungere domande
    document.getElementById('add-question-btn').addEventListener('click', showQuestionModal);
    document.getElementById('question-type').addEventListener('change', toggleOptionsContainer);
    document.getElementById('add-option-btn').addEventListener('click', addOptionInput);
    document.getElementById('save-question-btn').addEventListener('click', addQuestionToSurvey);
    
    // Gestione del salvataggio del questionario
    document.getElementById('save-survey-btn').addEventListener('click', saveSurvey);
    
    // Gestione della compilazione del questionario
    document.getElementById('submit-survey-btn').addEventListener('click', submitSurveyResponse);
}

function showQuestionModal() {
    // Reset del form
    document.getElementById('question-form').reset();
    document.getElementById('options-container').classList.add('d-none');
    
    // Mostra il modal
    const questionModal = new bootstrap.Modal(document.getElementById('questionModal'));
    questionModal.show();
}

function toggleOptionsContainer() {
    const questionType = document.getElementById('question-type').value;
    const optionsContainer = document.getElementById('options-container');
    
    if (questionType === 'single_choice' || questionType === 'multiple_choice') {
        optionsContainer.classList.remove('d-none');
    } else {
        optionsContainer.classList.add('d-none');
    }
}

function addOptionInput() {
    const optionsList = document.getElementById('options-list');
    const optionCount = optionsList.children.length + 1;
    
    const optionDiv = document.createElement('div');
    optionDiv.className = 'input-group mb-2';
    optionDiv.innerHTML = `
        <input type="text" class="form-control option-input" placeholder="Opzione ${optionCount}" required>
        <button class="btn btn-outline-danger remove-option" type="button">
            <i class="bi bi-trash"></i>
        </button>
    `;
    
    optionsList.appendChild(optionDiv);
    
    // Aggiungi event listener per rimuovere l'opzione
    optionDiv.querySelector('.remove-option').addEventListener('click', function() {
        optionDiv.remove();
    });
}

function addQuestionToSurvey() {
    const questionText = document.getElementById('question-text').value;
    const questionType = document.getElementById('question-type').value;
    const required = document.getElementById('question-required').checked;
    
    if (!questionText) {
        showAlert('Inserisci il testo della domanda', 'danger');
        return;
    }
    
    let options = [];
    if (questionType === 'single_choice' || questionType === 'multiple_choice') {
        const optionInputs = document.querySelectorAll('.option-input');
        optionInputs.forEach(input => {
            if (input.value.trim()) {
                options.push(input.value.trim());
            }
        });
        
        if (options.length < 2) {
            showAlert('Inserisci almeno due opzioni', 'danger');
            return;
        }
    }
    
    // Crea l'oggetto domanda
    const question = {
        id: Date.now(), // ID temporaneo
        text: questionText,
        question_type: questionType,
        required: required,
        options: options
    };
    
    // Aggiungi la domanda all'array
    questions.push(question);
    
    // Aggiorna la UI
    renderQuestions();
    
    // Chiudi il modal
    const questionModal = bootstrap.Modal.getInstance(document.getElementById('questionModal'));
    questionModal.hide();
}

function renderQuestions() {
    const container = document.getElementById('questions-container');
    const noQuestionsMessage = document.getElementById('no-questions-message');
    
    if (questions.length === 0) {
        noQuestionsMessage.classList.remove('d-none');
        return;
    }
    
    noQuestionsMessage.classList.add('d-none');
    
    // Rimuovi le domande esistenti
    const existingQuestions = container.querySelectorAll('.question-card');
    existingQuestions.forEach(q => q.remove());
    
    // Aggiungi le domande
    questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'card question-card mb-3';
        card.dataset.questionId = question.id;
        
        let optionsHtml = '';
        if (question.question_type === 'single_choice' || question.question_type === 'multiple_choice') {
            optionsHtml = '<div class="mt-3"><strong>Opzioni:</strong><ul>';
            question.options.forEach(option => {
                optionsHtml += `<li>${option}</li>`;
            });
            optionsHtml += '</ul></div>';
        }
        
        let questionTypeBadge = '';
        switch (question.question_type) {
            case 'text':
                questionTypeBadge = '<span class="badge bg-info">Testo</span>';
                break;
            case 'single_choice':
                questionTypeBadge = '<span class="badge bg-primary">Scelta singola</span>';
                break;
            case 'multiple_choice':
                questionTypeBadge = '<span class="badge bg-success">Scelta multipla</span>';
                break;
            case 'rating':
                questionTypeBadge = '<span class="badge bg-warning">Valutazione</span>';
                break;
        }
        
        card.innerHTML = `
            <div class="card-body">
                <div class="question-header">
                    <h5 class="card-title">Domanda ${index + 1} ${question.required ? '<span class="text-danger">*</span>' : ''}</h5>
                    <div>
                        ${questionTypeBadge}
                        ${question.required ? '<span class="badge bg-danger ms-1">Obbligatoria</span>' : ''}
                    </div>
                </div>
                <p class="card-text mt-3">${question.text}</p>
                ${optionsHtml}
                <div class="d-flex justify-content-end mt-3">
                    <button class="btn btn-sm btn-outline-danger delete-question" data-question-id="${question.id}">
                        <i class="bi bi-trash"></i> Elimina
                    </button>
                </div>
            </div>
        `;
        
        container.appendChild(card);
        
        // Aggiungi event listener per eliminare la domanda
        card.querySelector('.delete-question').addEventListener('click', function() {
            deleteQuestion(this.getAttribute('data-question-id'));
        });
    });
}

function deleteQuestion(questionId) {
    questions = questions.filter(q => q.id != questionId);
    renderQuestions();
}

function saveSurvey() {
    if (!currentUser) {
        showAlert('Devi effettuare il login per creare un questionario', 'danger');
        return;
    }
    
    const title = document.getElementById('survey-title').value;
    const description = document.getElementById('survey-description').value;
    const isActive = document.getElementById('survey-active').checked;
    const expiresAt = document.getElementById('survey-expires').value;
    
    if (!title) {
        showAlert('Inserisci il titolo del questionario', 'danger');
        return;
    }
    
    if (questions.length === 0) {
        showAlert('Aggiungi almeno una domanda al questionario', 'danger');
        return;
    }
    
    // Prepara i dati del questionario
    const surveyData = {
        title: title,
        description: description,
        is_active: isActive,
        expires_at: expiresAt || null,
        creator_id: currentUser.id,
        questions: questions.map(q => ({
            text: q.text,
            question_type: q.question_type,
            required: q.required,
            options: q.options
        }))
    };
    
    // Determina se è una creazione o un aggiornamento
    const method = editingSurveyId ? 'PUT' : 'POST';
    const url = editingSurveyId ? `/api/surveys/${editingSurveyId}` : '/api/surveys';
    
    // Chiamata API per salvare il questionario
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(surveyData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante il salvataggio del questionario');
        }
        return response.json();
    })
    .then(data => {
        // Reset del form
        editingSurveyId = null;
        questions = [];
        
        // Mostra messaggio di successo
        showAlert(`Questionario ${method === 'POST' ? 'creato' : 'aggiornato'} con successo`, 'success');
        
        // Torna alla lista dei questionari
        navigateTo('surveys');
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

function resetSurveyForm() {
    document.getElementById('survey-form').reset();
    questions = [];
    editingSurveyId = null;
    renderQuestions();
}

function loadUserSurveys() {
    console.log('loadUserSurveys called', currentUser); // Generated by Copilot - Debug log
    
    if (!currentUser) {
        showAlert('Devi effettuare il login per visualizzare i tuoi questionari', 'warning');
        navigateTo('home');
        return;
    }
    
    console.log(`Fetching surveys for user ${currentUser.id}`); // Generated by Copilot - Debug log
    
    fetch(`/api/users/${currentUser.id}/surveys`)
    .then(response => {
        console.log('Response status:', response.status); // Generated by Copilot - Debug log
        if (!response.ok) {
            throw new Error('Errore durante il caricamento dei questionari');
        }
        return response.json();
    })
    .then(surveys => {
        console.log('Surveys loaded:', surveys); // Generated by Copilot - Debug log
        renderUserSurveys(surveys);
    })
    .catch(error => {
        console.error('Error loading surveys:', error); // Generated by Copilot - Debug log
        showAlert(error.message, 'danger');
    });
}

function renderUserSurveys(surveys) {
    const tableBody = document.getElementById('surveys-table-body');
    tableBody.innerHTML = '';
    
    if (surveys.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Nessun questionario disponibile</td></tr>';
        return;
    }
    
    surveys.forEach(survey => {
        const row = document.createElement('tr');
        
        const createdAt = new Date(survey.created_at);
        const formattedDate = createdAt.toLocaleDateString('it-IT') + ' ' + createdAt.toLocaleTimeString('it-IT', {hour: '2-digit', minute:'2-digit'});
        
        row.innerHTML = `
            <td>${survey.title}</td>
            <td>${formattedDate}</td>
            <td><span class="badge ${survey.is_active ? 'bg-success' : 'bg-secondary'}">${survey.is_active ? 'Attivo' : 'Inattivo'}</span></td>
            <td><button class="btn btn-sm btn-outline-info view-responses-btn" data-survey-id="${survey.id}">Visualizza</button></td>
            <td>
                <div class="btn-group" role="group">
                    <button class="btn btn-sm btn-outline-primary fill-survey-btn" data-survey-id="${survey.id}">Compila</button>
                    <button class="btn btn-sm btn-outline-secondary edit-survey-btn" data-survey-id="${survey.id}">Modifica</button>
                    <button class="btn btn-sm btn-outline-danger delete-survey-btn" data-survey-id="${survey.id}">Elimina</button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
        
        // Aggiungi event listeners
        row.querySelector('.fill-survey-btn').addEventListener('click', function() {
            loadSurveyToFill(this.getAttribute('data-survey-id'));
        });
        
        row.querySelector('.edit-survey-btn').addEventListener('click', function() {
            loadSurveyToEdit(this.getAttribute('data-survey-id'));
        });
        
        row.querySelector('.delete-survey-btn').addEventListener('click', function() {
            deleteSurvey(this.getAttribute('data-survey-id'));
        });
        
        row.querySelector('.view-responses-btn').addEventListener('click', function() {
            viewSurveyResults(this.getAttribute('data-survey-id'));
        });
    });
}

function loadSurveyToFill(surveyId) {
    fetch(`/api/surveys/${surveyId}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante il caricamento del questionario');
        }
        return response.json();
    })
    .then(survey => {
        // Imposta i dati del questionario
        document.getElementById('fill-survey-title').textContent = survey.title;
        document.getElementById('fill-survey-description').textContent = survey.description || 'Nessuna descrizione disponibile';
        
        // Renderizza le domande
        renderSurveyToFill(survey);
        
        // Naviga alla pagina di compilazione
        navigateTo('fill-survey');
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

function renderSurveyToFill(survey) {
    const container = document.getElementById('fill-questions-container');
    container.innerHTML = '';
    
    survey.questions.sort((a, b) => a.position - b.position).forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'fill-question-card';
        questionDiv.dataset.questionId = question.id;
        
        let inputHtml = '';
        
        switch (question.question_type) {
            case 'text':
                inputHtml = `
                    <div class="mb-3">
                        <textarea class="form-control" id="answer-${question.id}" rows="3" ${question.required ? 'required' : ''}></textarea>
                    </div>
                `;
                break;
                
            case 'single_choice':
                inputHtml = '<div class="mb-3">';
                question.options.forEach(option => {
                    inputHtml += `
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="question-${question.id}" id="option-${option.id}" value="${option.id}" ${question.required ? 'required' : ''}>
                            <label class="form-check-label" for="option-${option.id}">${option.text}</label>
                        </div>
                    `;
                });
                inputHtml += '</div>';
                break;
                
            case 'multiple_choice':
                inputHtml = '<div class="mb-3">';
                question.options.forEach(option => {
                    inputHtml += `
                        <div class="form-check">
                            <input class="form-check-input" type="checkbox" name="question-${question.id}" id="option-${option.id}" value="${option.id}">
                            <label class="form-check-label" for="option-${option.id}">${option.text}</label>
                        </div>
                    `;
                });
                inputHtml += '</div>';
                break;
                
            case 'rating':
                inputHtml = `
                    <div class="rating-container">
                        <div class="rating-option">
                            <input type="radio" name="rating-${question.id}" id="rating-${question.id}-1" value="1" ${question.required ? 'required' : ''}>
                            <label for="rating-${question.id}-1">1</label>
                        </div>
                        <div class="rating-option">
                            <input type="radio" name="rating-${question.id}" id="rating-${question.id}-2" value="2" ${question.required ? 'required' : ''}>
                            <label for="rating-${question.id}-2">2</label>
                        </div>
                        <div class="rating-option">
                            <input type="radio" name="rating-${question.id}" id="rating-${question.id}-3" value="3" ${question.required ? 'required' : ''}>
                            <label for="rating-${question.id}-3">3</label>
                        </div>
                        <div class="rating-option">
                            <input type="radio" name="rating-${question.id}" id="rating-${question.id}-4" value="4" ${question.required ? 'required' : ''}>
                            <label for="rating-${question.id}-4">4</label>
                        </div>
                        <div class="rating-option">
                            <input type="radio" name="rating-${question.id}" id="rating-${question.id}-5" value="5" ${question.required ? 'required' : ''}>
                            <label for="rating-${question.id}-5">5</label>
                        </div>
                    </div>
                `;
                break;
        }
        
        questionDiv.innerHTML = `
            <h5>Domanda ${index + 1} ${question.required ? '<span class="required-marker">*</span>' : ''}</h5>
            <p>${question.text}</p>
            ${inputHtml}
        `;
        
        container.appendChild(questionDiv);
    });
    
    // Salva l'ID del questionario nel form
    document.getElementById('fill-survey-form').dataset.surveyId = survey.id;
}

function submitSurveyResponse() {
    const form = document.getElementById('fill-survey-form');
    const surveyId = form.dataset.surveyId;
    
    // Verifica che tutti i campi obbligatori siano compilati
    const requiredInputs = form.querySelectorAll('[required]');
    let allValid = true;
    
    requiredInputs.forEach(input => {
        if (!input.value) {
            input.classList.add('is-invalid');
            allValid = false;
        } else {
            input.classList.remove('is-invalid');
        }
    });
    
    if (!allValid) {
        showAlert('Compila tutti i campi obbligatori', 'danger');
        return;
    }
    
    // Raccogli le risposte
    const answers = [];
    const questionCards = document.querySelectorAll('.fill-question-card');
    
    questionCards.forEach(card => {
        const questionId = card.dataset.questionId;
        const questionType = card.querySelector('textarea, input[type="radio"], input[type="checkbox"]').type;
        
        let answer = {
            question_id: parseInt(questionId)
        };
        
        switch (questionType) {
            case 'textarea':
                answer.text_answer = card.querySelector('textarea').value;
                break;
                
            case 'radio':
                if (card.querySelector('input[name^="rating-"]')) {
                    // Domanda di valutazione
                    const selectedRating = card.querySelector('input[name^="rating-"]:checked');
                    answer.rating_value = selectedRating ? parseInt(selectedRating.value) : null;
                } else {
                    // Domanda a scelta singola
                    const selectedOption = card.querySelector('input[type="radio"]:checked');
                    answer.selected_options = selectedOption ? parseInt(selectedOption.value) : null;
                }
                break;
                
            case 'checkbox':
                // Domanda a scelta multipla
                const selectedOptions = Array.from(card.querySelectorAll('input[type="checkbox"]:checked'))
                    .map(checkbox => parseInt(checkbox.value));
                answer.selected_options = selectedOptions;
                break;
        }
        
        answers.push(answer);
    });
    
    // Prepara i dati della risposta
    const responseData = {
        respondent_id: currentUser ? currentUser.id : null,
        answers: answers
    };
    
    // Invia la risposta
    fetch(`/api/surveys/${surveyId}/responses`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(responseData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante l\'invio delle risposte');
        }
        return response.json();
    })
    .then(data => {
        showAlert('Risposte inviate con successo', 'success');
        navigateTo('surveys');
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

function loadSurveyToEdit(surveyId) {
    fetch(`/api/surveys/${surveyId}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante il caricamento del questionario');
        }
        return response.json();
    })
    .then(survey => {
        // Imposta i dati del questionario
        document.getElementById('survey-title').value = survey.title;
        document.getElementById('survey-description').value = survey.description || '';
        document.getElementById('survey-active').checked = survey.is_active;
        
        if (survey.expires_at) {
            const expiresDate = new Date(survey.expires_at);
            document.getElementById('survey-expires').value = expiresDate.toISOString().split('T')[0];
        } else {
            document.getElementById('survey-expires').value = '';
        }
        
        // Carica le domande
        questions = survey.questions.map(q => ({
            id: q.id,
            text: q.text,
            question_type: q.question_type,
            required: q.required,
            options: q.options.map(o => o.text)
        }));
        
        renderQuestions();
        
        // Imposta l'ID del questionario in modifica
        editingSurveyId = survey.id;
        
        // Naviga alla pagina di creazione/modifica
        navigateTo('create-survey');
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

function deleteSurvey(surveyId) {
    if (!confirm('Sei sicuro di voler eliminare questo questionario?')) {
        return;
    }
    
    fetch(`/api/surveys/${surveyId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante l\'eliminazione del questionario');
        }
        return response.json();
    })
    .then(data => {
        showAlert('Questionario eliminato con successo', 'success');
        loadUserSurveys();
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

// Funzioni per la gestione dei risultati
function setupResults() {
    // Gestione della selezione del questionario per i risultati
    document.getElementById('select-survey-results').addEventListener('change', function() {
        const surveyId = this.value;
        if (surveyId) {
            loadSurveyResults(surveyId);
            document.getElementById('export-results-btn').disabled = false;
        } else {
            document.getElementById('results-container').classList.add('d-none');
            document.getElementById('no-results-message').classList.remove('d-none');
            document.getElementById('export-results-btn').disabled = true;
        }
    });
    
    // Gestione dell'esportazione dei risultati
    document.getElementById('export-results-btn').addEventListener('click', function() {
        const surveyId = document.getElementById('select-survey-results').value;
        if (surveyId) {
            exportSurveyResults(surveyId);
        }
    });
    
    document.getElementById('export-single-results-btn').addEventListener('click', function() {
        const surveyId = this.getAttribute('data-survey-id');
        if (surveyId) {
            exportSurveyResults(surveyId);
        }
    });
}

function loadSurveysForResults() {
    if (!currentUser) {
        showAlert('Devi effettuare il login per visualizzare i risultati', 'warning');
        navigateTo('home');
        return;
    }
    
    fetch(`/api/users/${currentUser.id}/surveys`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante il caricamento dei questionari');
        }
        return response.json();
    })
    .then(surveys => {
        const select = document.getElementById('select-survey-results');
        select.innerHTML = '<option value="">Seleziona un questionario...</option>';
        
        surveys.forEach(survey => {
            const option = document.createElement('option');
            option.value = survey.id;
            option.textContent = survey.title;
            select.appendChild(option);
        });
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

function loadSurveyResults(surveyId) {
    fetch(`/api/surveys/${surveyId}/results`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante il caricamento dei risultati');
        }
        return response.json();
    })
    .then(results => {
        renderSurveyResults(results);
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

function renderSurveyResults(results) {
    // Mostra il container dei risultati
    document.getElementById('results-container').classList.remove('d-none');
    document.getElementById('no-results-message').classList.add('d-none');
    
    // Imposta il titolo e il numero di risposte
    document.getElementById('results-survey-title').textContent = results.title;
    document.getElementById('results-total-responses').textContent = `${results.total_responses} risposte`;
    
    // Crea il grafico di panoramica
    createOverviewChart(results);
    
    // Crea il grafico temporale (simulato, in un'app reale useremmo dati temporali reali)
    createTimelineChart();
    
    // Renderizza i risultati per ogni domanda
    renderQuestionResults(results.questions);
    
    // Imposta l'ID del questionario per l'esportazione
    document.getElementById('export-single-results-btn').setAttribute('data-survey-id', results.survey_id);
}

function createOverviewChart(results) {
    const ctx = document.getElementById('overview-chart').getContext('2d');
    
    // Distruggi il grafico esistente se presente
    if (window.overviewChart) {
        window.overviewChart.destroy();
    }
    
    // Crea dati per il grafico a torta
    const questionTypes = {
        text: 0,
        single_choice: 0,
        multiple_choice: 0,
        rating: 0
    };
    
    results.questions.forEach(question => {
        questionTypes[question.question_type]++;
    });
    
    window.overviewChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: [
                'Domande testuali',
                'Domande a scelta singola',
                'Domande a scelta multipla',
                'Domande con valutazione'
            ],
            datasets: [{
                data: [
                    questionTypes.text,
                    questionTypes.single_choice,
                    questionTypes.multiple_choice,
                    questionTypes.rating
                ],
                backgroundColor: [
                    '#36a2eb',
                    '#ff6384',
                    '#4bc0c0',
                    '#ffcd56'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Distribuzione tipi di domande'
                }
            }
        }
    });
}

function createTimelineChart() {
    const ctx = document.getElementById('timeline-chart').getContext('2d');
    
    // Distruggi il grafico esistente se presente
    if (window.timelineChart) {
        window.timelineChart.destroy();
    }
    
    // Crea dati simulati per il grafico temporale
    const days = 7;
    const labels = [];
    const data = [];
    
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('it-IT', {day: 'numeric', month: 'short'}));
        
        // Dati casuali per la simulazione
        data.push(Math.floor(Math.random() * 10));
    }
    
    window.timelineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Risposte ricevute',
                data: data,
                borderColor: '#4bc0c0',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Risposte negli ultimi 7 giorni'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

function renderQuestionResults(questions) {
    const container = document.getElementById('question-results-container');
    container.innerHTML = '';
    
    questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'card result-card';
        
        let resultContent = '';
        let chartHtml = '';
        
        switch (question.question_type) {
            case 'text':
                // Per domande testuali, mostra le ultime risposte
                resultContent = `
                    <div class="text-answers-container">
                        ${question.text_answers && question.text_answers.length > 0 
                            ? question.text_answers.map(answer => `<div class="text-answer-item">${answer}</div>`).join('')
                            : '<p class="text-muted">Nessuna risposta testuale disponibile</p>'}
                    </div>
                `;
                break;
                
            case 'single_choice':
            case 'multiple_choice':
                // Per domande a scelta, mostra un grafico a barre
                chartHtml = `<div class="chart-container"><canvas id="question-chart-${question.id}"></canvas></div>`;
                break;
                
            case 'rating':
                // Per domande con valutazione, mostra media e distribuzione
                chartHtml = `<div class="chart-container"><canvas id="question-chart-${question.id}"></canvas></div>`;
                resultContent = `
                    <div class="mt-3">
                        <strong>Valutazione media:</strong> ${question.average_rating || 'N/A'}
                    </div>
                `;
                break;
        }
        
        card.innerHTML = `
            <div class="card-header">
                <h5 class="mb-0">Domanda ${index + 1}: ${question.text}</h5>
            </div>
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="badge ${question.question_type === 'text' ? 'bg-info' : 
                                        question.question_type === 'single_choice' ? 'bg-primary' : 
                                        question.question_type === 'multiple_choice' ? 'bg-success' : 'bg-warning'}">
                        ${question.question_type === 'text' ? 'Testo' : 
                          question.question_type === 'single_choice' ? 'Scelta singola' : 
                          question.question_type === 'multiple_choice' ? 'Scelta multipla' : 'Valutazione'}
                    </span>
                    <span class="badge bg-secondary">${question.total_answers} risposte</span>
                </div>
                ${chartHtml}
                ${resultContent}
            </div>
        `;
        
        container.appendChild(card);
        
        // Crea i grafici per le domande che lo richiedono
        if (question.question_type === 'single_choice' || question.question_type === 'multiple_choice') {
            createOptionsChart(question);
        } else if (question.question_type === 'rating') {
            createRatingChart(question);
        }
    });
}

function createOptionsChart(question) {
    const ctx = document.getElementById(`question-chart-${question.id}`).getContext('2d');
    
    const labels = question.options.map(option => option.text);
    const data = question.options.map(option => option.count);
    const backgroundColors = generateColors(labels.length);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Risposte',
                data: data,
                backgroundColor: backgroundColors
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const percentage = question.options[context.dataIndex].percentage;
                            return `${value} risposte (${percentage}%)`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

function createRatingChart(question) {
    const ctx = document.getElementById(`question-chart-${question.id}`).getContext('2d');
    
    const labels = Object.keys(question.distribution).map(key => `${key} stelle`);
    const data = Object.values(question.distribution);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Risposte',
                data: data,
                backgroundColor: '#ffcd56'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

function viewSurveyResults(surveyId) {
    // Carica i risultati del questionario
    fetch(`/api/surveys/${surveyId}/results`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante il caricamento dei risultati');
        }
        return response.json();
    })
    .then(results => {
        // Imposta il titolo e il numero di risposte
        document.getElementById('view-results-title').textContent = `Risultati: ${results.title}`;
        document.getElementById('view-total-responses').textContent = `${results.total_responses} risposte`;
        
        // Crea i grafici
        createViewOverviewChart(results);
        createViewTimelineChart();
        
        // Renderizza i risultati dettagliati
        renderViewQuestionResults(results.questions);
        
        // Imposta l'ID del questionario per l'esportazione
        document.getElementById('export-single-results-btn').setAttribute('data-survey-id', results.survey_id);
        
        // Naviga alla pagina di visualizzazione risultati
        navigateTo('view-results');
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

function createViewOverviewChart(results) {
    const ctx = document.getElementById('view-overview-chart').getContext('2d');
    
    // Distruggi il grafico esistente se presente
    if (window.viewOverviewChart) {
        window.viewOverviewChart.destroy();
    }
    
    // Crea dati per il grafico a torta
    const questionTypes = {
        text: 0,
        single_choice: 0,
        multiple_choice: 0,
        rating: 0
    };
    
    results.questions.forEach(question => {
        questionTypes[question.question_type]++;
    });
    
    window.viewOverviewChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: [
                'Domande testuali',
                'Domande a scelta singola',
                'Domande a scelta multipla',
                'Domande con valutazione'
            ],
            datasets: [{
                data: [
                    questionTypes.text,
                    questionTypes.single_choice,
                    questionTypes.multiple_choice,
                    questionTypes.rating
                ],
                backgroundColor: [
                    '#36a2eb',
                    '#ff6384',
                    '#4bc0c0',
                    '#ffcd56'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Distribuzione tipi di domande'
                }
            }
        }
    });
}

function createViewTimelineChart() {
    const ctx = document.getElementById('view-timeline-chart').getContext('2d');
    
    // Distruggi il grafico esistente se presente
    if (window.viewTimelineChart) {
        window.viewTimelineChart.destroy();
    }
    
    // Crea dati simulati per il grafico temporale
    const days = 7;
    const labels = [];
    const data = [];
    
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('it-IT', {day: 'numeric', month: 'short'}));
        
        // Dati casuali per la simulazione
        data.push(Math.floor(Math.random() * 10));
    }
    
    window.viewTimelineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Risposte ricevute',
                data: data,
                borderColor: '#4bc0c0',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Risposte negli ultimi 7 giorni'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

function renderViewQuestionResults(questions) {
    const container = document.getElementById('view-question-results');
    container.innerHTML = '';
    
    questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'card mb-4';
        
        let resultContent = '';
        let chartHtml = '';
        
        switch (question.question_type) {
            case 'text':
                // Per domande testuali, mostra le ultime risposte
                resultContent = `
                    <div class="text-answers-container mt-3">
                        ${question.text_answers && question.text_answers.length > 0 
                            ? question.text_answers.map(answer => `<div class="text-answer-item">${answer}</div>`).join('')
                            : '<p class="text-muted">Nessuna risposta testuale disponibile</p>'}
                    </div>
                `;
                break;
                
            case 'single_choice':
            case 'multiple_choice':
                // Per domande a scelta, mostra un grafico a barre e un grafico a torta
                chartHtml = `
                    <div class="row mt-3">
                        <div class="col-md-6">
                            <canvas id="view-bar-chart-${question.id}"></canvas>
                        </div>
                        <div class="col-md-6">
                            <canvas id="view-pie-chart-${question.id}"></canvas>
                        </div>
                    </div>
                `;
                break;
                
            case 'rating':
                // Per domande con valutazione, mostra media e distribuzione
                chartHtml = `
                    <div class="row mt-3">
                        <div class="col-md-6">
                            <canvas id="view-bar-chart-${question.id}"></canvas>
                        </div>
                        <div class="col-md-6">
                            <div class="d-flex align-items-center justify-content-center h-100">
                                <div class="text-center">
                                    <h1 class="display-1">${question.average_rating || 'N/A'}</h1>
                                    <p class="lead">Valutazione media</p>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                break;
        }
        
        card.innerHTML = `
            <div class="card-header">
                <div class="d-flex justify-content-between align-items-center">
                    <h5 class="mb-0">Domanda ${index + 1}: ${question.text}</h5>
                    <div>
                        <span class="badge ${question.question_type === 'text' ? 'bg-info' : 
                                            question.question_type === 'single_choice' ? 'bg-primary' : 
                                            question.question_type === 'multiple_choice' ? 'bg-success' : 'bg-warning'}">
                            ${question.question_type === 'text' ? 'Testo' : 
                              question.question_type === 'single_choice' ? 'Scelta singola' : 
                              question.question_type === 'multiple_choice' ? 'Scelta multipla' : 'Valutazione'}
                        </span>
                        <span class="badge bg-secondary ms-1">${question.total_answers} risposte</span>
                    </div>
                </div>
            </div>
            <div class="card-body">
                ${chartHtml}
                ${resultContent}
            </div>
        `;
        
        container.appendChild(card);
        
        // Crea i grafici per le domande che lo richiedono
        if (question.question_type === 'single_choice' || question.question_type === 'multiple_choice') {
            createViewOptionsCharts(question);
        } else if (question.question_type === 'rating') {
            createViewRatingChart(question);
        }
    });
}

function createViewOptionsCharts(question) {
    // Grafico a barre
    const barCtx = document.getElementById(`view-bar-chart-${question.id}`).getContext('2d');
    
    const labels = question.options.map(option => option.text);
    const data = question.options.map(option => option.count);
    const backgroundColors = generateColors(labels.length);
    
    new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Risposte',
                data: data,
                backgroundColor: backgroundColors
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Distribuzione risposte'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const percentage = question.options[context.dataIndex].percentage;
                            return `${value} risposte (${percentage}%)`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
    
    // Grafico a torta
    const pieCtx = document.getElementById(`view-pie-chart-${question.id}`).getContext('2d');
    
    new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Percentuali risposte'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const percentage = question.options[context.dataIndex].percentage;
                            return `${value} risposte (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function createViewRatingChart(question) {
    const ctx = document.getElementById(`view-bar-chart-${question.id}`).getContext('2d');
    
    const labels = Object.keys(question.distribution).map(key => `${key} stelle`);
    const data = Object.values(question.distribution);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Risposte',
                data: data,
                backgroundColor: '#ffcd56'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Distribuzione valutazioni'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

function exportSurveyResults(surveyId) {
    fetch(`/api/surveys/${surveyId}/responses/export`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Errore durante l\'esportazione dei risultati');
        }
        return response.json();
    })
    .then(data => {
        // Crea un file JSON per il download
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        // Crea un link per il download
        const a = document.createElement('a');
        a.href = url;
        a.download = `risultati_questionario_${surveyId}.json`;
        document.body.appendChild(a);
        a.click();
        
        // Pulisci
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showAlert('Risultati esportati con successo', 'success');
    })
    .catch(error => {
        showAlert(error.message, 'danger');
    });
}

// Funzioni di utilità
function showAlert(message, type) {
    const alertContainer = document.getElementById('alert-container');
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    alertContainer.appendChild(alert);
    
    // Rimuovi l'alert dopo 5 secondi
    setTimeout(() => {
        alert.classList.remove('show');
        setTimeout(() => {
            alertContainer.removeChild(alert);
        }, 150);
    }, 5000);
}

function generateColors(count) {
    const colors = [
        '#ff6384', '#36a2eb', '#4bc0c0', '#ffcd56', '#ff9f40',
        '#9966ff', '#c9cbcf', '#7cbb00', '#00a4ef', '#f25022'
    ];
    
    // Se ci sono più opzioni che colori, ripeti i colori
    const result = [];
    for (let i = 0; i < count; i++) {
        result.push(colors[i % colors.length]);
    }
    
    return result;
}

function loadInitialData() {
    console.log('loadInitialData called', currentUser); // Generated by Copilot - Debug log
    
    // Carica i questionari recenti per la home
    if (currentUser) {
        console.log(`Loading initial data for user ${currentUser.id}`); // Generated by Copilot - Debug log
        
        fetch(`/api/users/${currentUser.id}/surveys`)
        .then(response => {
            console.log('Initial data response status:', response.status); // Generated by Copilot - Debug log
            if (!response.ok) {
                throw new Error('Errore durante il caricamento dei questionari');
            }
            return response.json();
        })
        .then(surveys => {
            console.log('Initial surveys loaded:', surveys); // Generated by Copilot - Debug log
            renderRecentSurveys(surveys.slice(0, 5));
        })
        .catch(error => {
            console.error('Error loading initial data:', error); // Generated by Copilot - Debug log
        });
    } else {
        console.log('No current user for initial data load'); // Generated by Copilot - Debug log
    }
}

function renderRecentSurveys(surveys) {
    const container = document.getElementById('recent-surveys-list');
    
    if (!surveys || surveys.length === 0) {
        container.innerHTML = '<p class="text-muted">Nessun questionario disponibile</p>';
        return;
    }
    
    container.innerHTML = '';
    
    surveys.forEach(survey => {
        const item = document.createElement('div');
        item.className = 'mb-2';
        
        const createdAt = new Date(survey.created_at);
        const formattedDate = createdAt.toLocaleDateString('it-IT');
        
        item.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <a href="#" class="text-decoration-none fill-recent-survey" data-survey-id="${survey.id}">${survey.title}</a>
                <span class="badge ${survey.is_active ? 'bg-success' : 'bg-secondary'}">${survey.is_active ? 'Attivo' : 'Inattivo'}</span>
            </div>
            <small class="text-muted">Creato il ${formattedDate}</small>
        `;
        
        container.appendChild(item);
        
        // Aggiungi event listener
        item.querySelector('.fill-recent-survey').addEventListener('click', function(e) {
            e.preventDefault();
            loadSurveyToFill(this.getAttribute('data-survey-id'));
        });
    });
}
