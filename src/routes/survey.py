from flask import Blueprint, request, jsonify
from src.models.models import db, Survey, Question, QuestionOption, SurveyResponse, Answer
import json
from datetime import datetime

survey_bp = Blueprint('survey', __name__)

# Rotte per la gestione dei questionari
@survey_bp.route('/surveys', methods=['GET'])
def get_surveys():
    """Ottiene tutti i questionari disponibili"""
    surveys = Survey.query.all()
    result = []
    for survey in surveys:
        result.append({
            'id': survey.id,
            'title': survey.title,
            'description': survey.description,
            'is_active': survey.is_active,
            'created_at': survey.created_at.isoformat(),
            'expires_at': survey.expires_at.isoformat() if survey.expires_at else None,
            'creator_id': survey.creator_id
        })
    return jsonify(result)

@survey_bp.route('/surveys/<int:survey_id>', methods=['GET'])
def get_survey(survey_id):
    """Ottiene un questionario specifico con tutte le sue domande"""
    survey = Survey.query.get_or_404(survey_id)
    questions = []
    for question in survey.questions:
        options = []
        if question.question_type in ['single_choice', 'multiple_choice']:
            for option in question.options:
                options.append({
                    'id': option.id,
                    'text': option.text,
                    'position': option.position
                })
        
        questions.append({
            'id': question.id,
            'text': question.text,
            'question_type': question.question_type,
            'required': question.required,
            'position': question.position,
            'options': options
        })
    
    result = {
        'id': survey.id,
        'title': survey.title,
        'description': survey.description,
        'is_active': survey.is_active,
        'created_at': survey.created_at.isoformat(),
        'expires_at': survey.expires_at.isoformat() if survey.expires_at else None,
        'creator_id': survey.creator_id,
        'questions': questions
    }
    return jsonify(result)

@survey_bp.route('/surveys', methods=['POST'])
def create_survey():
    """Crea un nuovo questionario"""
    data = request.json
    
    # Validazione dei dati
    if not data.get('title'):
        return jsonify({'error': 'Il titolo è obbligatorio'}), 400
    
    # Creazione del questionario
    new_survey = Survey(
        title=data['title'],
        description=data.get('description', ''),
        is_active=data.get('is_active', True),
        expires_at=datetime.fromisoformat(data['expires_at']) if data.get('expires_at') else None,
        creator_id=data['creator_id']
    )
    
    db.session.add(new_survey)
    db.session.commit()
    
    # Aggiungi domande se presenti
    if 'questions' in data:
        position = 1
        for q_data in data['questions']:
            question = Question(
                survey_id=new_survey.id,
                text=q_data['text'],
                question_type=q_data['question_type'],
                required=q_data.get('required', False),
                position=position
            )
            db.session.add(question)
            db.session.flush()  # Per ottenere l'ID della domanda
            
            # Aggiungi opzioni se presenti e necessarie
            if q_data.get('options') and question.question_type in ['single_choice', 'multiple_choice']:
                opt_position = 1
                for opt_text in q_data['options']:
                    option = QuestionOption(
                        question_id=question.id,
                        text=opt_text,
                        position=opt_position
                    )
                    db.session.add(option)
                    opt_position += 1
            
            position += 1
    
    db.session.commit()
    
    return jsonify({
        'id': new_survey.id,
        'title': new_survey.title,
        'message': 'Questionario creato con successo'
    }), 201

@survey_bp.route('/surveys/<int:survey_id>', methods=['PUT'])
def update_survey(survey_id):
    """Aggiorna un questionario esistente"""
    survey = Survey.query.get_or_404(survey_id)
    data = request.json
    
    # Aggiorna i campi del questionario
    if 'title' in data:
        survey.title = data['title']
    if 'description' in data:
        survey.description = data['description']
    if 'is_active' in data:
        survey.is_active = data['is_active']
    if 'expires_at' in data and data['expires_at']:
        survey.expires_at = datetime.fromisoformat(data['expires_at'])
    
    db.session.commit()
    
    return jsonify({
        'id': survey.id,
        'title': survey.title,
        'message': 'Questionario aggiornato con successo'
    })

@survey_bp.route('/surveys/<int:survey_id>', methods=['DELETE'])
def delete_survey(survey_id):
    """Elimina un questionario"""
    survey = Survey.query.get_or_404(survey_id)
    db.session.delete(survey)
    db.session.commit()
    
    return jsonify({
        'message': 'Questionario eliminato con successo'
    })

# Rotte per la gestione delle domande
@survey_bp.route('/surveys/<int:survey_id>/questions', methods=['POST'])
def add_question(survey_id):
    """Aggiunge una domanda a un questionario"""
    survey = Survey.query.get_or_404(survey_id)
    data = request.json
    
    # Trova la posizione massima attuale
    max_position = db.session.query(db.func.max(Question.position)).filter_by(survey_id=survey_id).scalar() or 0
    
    # Crea la nuova domanda
    question = Question(
        survey_id=survey_id,
        text=data['text'],
        question_type=data['question_type'],
        required=data.get('required', False),
        position=max_position + 1
    )
    
    db.session.add(question)
    db.session.flush()  # Per ottenere l'ID della domanda
    
    # Aggiungi opzioni se presenti e necessarie
    if data.get('options') and question.question_type in ['single_choice', 'multiple_choice']:
        opt_position = 1
        for opt_text in data['options']:
            option = QuestionOption(
                question_id=question.id,
                text=opt_text,
                position=opt_position
            )
            db.session.add(option)
            opt_position += 1
    
    db.session.commit()
    
    return jsonify({
        'id': question.id,
        'text': question.text,
        'message': 'Domanda aggiunta con successo'
    }), 201

# Rotte per la compilazione dei questionari
@survey_bp.route('/surveys/<int:survey_id>/responses', methods=['POST'])
def submit_response(survey_id):
    """Invia una risposta completa a un questionario"""
    survey = Survey.query.get_or_404(survey_id)
    data = request.json
    
    # Crea una nuova risposta al questionario
    response = SurveyResponse(
        survey_id=survey_id,
        respondent_id=data.get('respondent_id'),  # Può essere None per risposte anonime
        is_complete=True,
        completed_at=datetime.utcnow()
    )
    
    db.session.add(response)
    db.session.flush()  # Per ottenere l'ID della risposta
    
    # Aggiungi le risposte alle singole domande
    for answer_data in data.get('answers', []):
        question = Question.query.get(answer_data['question_id'])
        if not question or question.survey_id != survey_id:
            continue  # Ignora risposte a domande non valide
        
        answer = Answer(
            response_id=response.id,
            question_id=question.id
        )
        
        # Imposta il valore della risposta in base al tipo di domanda
        if question.question_type == 'text':
            answer.text_answer = answer_data.get('text_answer', '')
        elif question.question_type in ['single_choice', 'multiple_choice']:
            answer.selected_options = json.dumps(answer_data.get('selected_options', []))
        elif question.question_type == 'rating':
            answer.rating_value = answer_data.get('rating_value')
        
        db.session.add(answer)
    
    db.session.commit()
    
    return jsonify({
        'id': response.id,
        'message': 'Risposta inviata con successo'
    }), 201

# Rotte per la gestione dei risultati
@survey_bp.route('/surveys/<int:survey_id>/results', methods=['GET'])
def get_survey_results(survey_id):
    """Ottiene i risultati aggregati di un questionario"""
    survey = Survey.query.get_or_404(survey_id)
    
    # Conta il numero totale di risposte
    total_responses = SurveyResponse.query.filter_by(survey_id=survey_id, is_complete=True).count()
    
    # Prepara i risultati per ogni domanda
    results = []
    for question in survey.questions:
        question_result = {
            'id': question.id,
            'text': question.text,
            'question_type': question.question_type,
            'total_answers': 0
        }
        
        # Gestisci i risultati in base al tipo di domanda
        if question.question_type == 'text':
            # Per le domande testuali, restituisci le ultime 10 risposte
            text_answers = db.session.query(Answer.text_answer)\
                .join(SurveyResponse)\
                .filter(Answer.question_id == question.id, SurveyResponse.is_complete == True)\
                .order_by(SurveyResponse.completed_at.desc())\
                .limit(10)\
                .all()
            
            question_result['text_answers'] = [a[0] for a in text_answers if a[0]]
            question_result['total_answers'] = len(question_result['text_answers'])
            
        elif question.question_type in ['single_choice', 'multiple_choice']:
            # Per le domande a scelta, conta le occorrenze di ogni opzione
            option_counts = {}
            for option in question.options:
                option_counts[option.id] = 0
            
            answers = db.session.query(Answer.selected_options)\
                .join(SurveyResponse)\
                .filter(Answer.question_id == question.id, SurveyResponse.is_complete == True)\
                .all()
            
            for answer in answers:
                if answer[0]:  # Se c'è una risposta
                    selected = json.loads(answer[0])
                    if isinstance(selected, list):
                        for option_id in selected:
                            if option_id in option_counts:
                                option_counts[option_id] += 1
                    elif selected in option_counts:  # Per scelta singola
                        option_counts[selected] += 1
            
            # Formatta i risultati
            options_results = []
            for option in question.options:
                options_results.append({
                    'id': option.id,
                    'text': option.text,
                    'count': option_counts[option.id],
                    'percentage': round(option_counts[option.id] / total_responses * 100, 2) if total_responses > 0 else 0
                })
            
            question_result['options'] = options_results
            question_result['total_answers'] = sum(option_counts.values())
            
        elif question.question_type == 'rating':
            # Per le valutazioni, calcola media e distribuzione
            ratings = db.session.query(Answer.rating_value)\
                .join(SurveyResponse)\
                .filter(Answer.question_id == question.id, SurveyResponse.is_complete == True, Answer.rating_value != None)\
                .all()
            
            rating_values = [r[0] for r in ratings]
            question_result['total_answers'] = len(rating_values)
            
            if rating_values:
                question_result['average_rating'] = round(sum(rating_values) / len(rating_values), 2)
                
                # Distribuzione delle valutazioni
                distribution = {}
                for i in range(1, 6):  # Assumendo valutazioni da 1 a 5
                    distribution[i] = rating_values.count(i)
                
                question_result['distribution'] = distribution
            else:
                question_result['average_rating'] = 0
                question_result['distribution'] = {i: 0 for i in range(1, 6)}
        
        results.append(question_result)
    
    return jsonify({
        'survey_id': survey_id,
        'title': survey.title,
        'total_responses': total_responses,
        'questions': results
    })

@survey_bp.route('/surveys/<int:survey_id>/responses/export', methods=['GET'])
def export_responses(survey_id):
    """Esporta tutte le risposte di un questionario in formato JSON"""
    survey = Survey.query.get_or_404(survey_id)
    
    # Ottieni tutte le risposte complete
    responses = SurveyResponse.query.filter_by(survey_id=survey_id, is_complete=True).all()
    
    export_data = {
        'survey_id': survey_id,
        'title': survey.title,
        'description': survey.description,
        'responses': []
    }
    
    for response in responses:
        response_data = {
            'id': response.id,
            'respondent_id': response.respondent_id,
            'completed_at': response.completed_at.isoformat() if response.completed_at else None,
            'answers': []
        }
        
        for answer in response.answers:
            question = Question.query.get(answer.question_id)
            answer_data = {
                'question_id': answer.question_id,
                'question_text': question.text,
                'question_type': question.question_type
            }
            
            # Formatta la risposta in base al tipo di domanda
            if question.question_type == 'text':
                answer_data['answer'] = answer.text_answer
            elif question.question_type in ['single_choice', 'multiple_choice']:
                selected_ids = json.loads(answer.selected_options) if answer.selected_options else []
                
                # Ottieni il testo delle opzioni selezionate
                if question.question_type == 'single_choice' and selected_ids:
                    option = QuestionOption.query.get(selected_ids)
                    answer_data['answer'] = option.text if option else None
                else:
                    selected_options = []
                    for option_id in selected_ids:
                        option = QuestionOption.query.get(option_id)
                        if option:
                            selected_options.append(option.text)
                    answer_data['answer'] = selected_options
            elif question.question_type == 'rating':
                answer_data['answer'] = answer.rating_value
            
            response_data['answers'].append(answer_data)
        
        export_data['responses'].append(response_data)
    
    return jsonify(export_data)
