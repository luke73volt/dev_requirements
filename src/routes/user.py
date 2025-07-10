from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from src.models.models import db, User

user_bp = Blueprint('user', __name__)

@user_bp.route('/users', methods=['POST'])
def create_user():
    """Registra un nuovo utente"""
    data = request.json
    
    # Validazione dei dati
    if not data.get('username') or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Username, email e password sono obbligatori'}), 400
    
    # Verifica se l'utente esiste già
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username già in uso'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email già in uso'}), 400
    
    # Crea il nuovo utente
    new_user = User(
        username=data['username'],
        email=data['email'],
        password_hash=generate_password_hash(data['password']),
        is_admin=data.get('is_admin', False)
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({
        'id': new_user.id,
        'username': new_user.username,
        'message': 'Utente creato con successo'
    }), 201

@user_bp.route('/login', methods=['POST'])
def login():
    """Effettua il login di un utente"""
    data = request.json
    
    if not data.get('username') or not data.get('password'):
        return jsonify({'error': 'Username e password sono obbligatori'}), 400
    
    # Cerca l'utente
    user = User.query.filter_by(username=data['username']).first()
    
    if not user or not check_password_hash(user.password_hash, data['password']):
        return jsonify({'error': 'Credenziali non valide'}), 401
    
    # In un'applicazione reale, qui genereresti un token JWT
    return jsonify({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'is_admin': user.is_admin,
        'message': 'Login effettuato con successo'
    })

@user_bp.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """Ottiene i dettagli di un utente"""
    user = User.query.get_or_404(user_id)
    
    return jsonify({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'is_admin': user.is_admin,
        'created_at': user.created_at.isoformat()
    })

@user_bp.route('/users/<int:user_id>/surveys', methods=['GET'])
def get_user_surveys(user_id):
    """Ottiene i questionari creati da un utente"""
    user = User.query.get_or_404(user_id)
    
    surveys = []
    for survey in user.created_surveys:
        surveys.append({
            'id': survey.id,
            'title': survey.title,
            'description': survey.description,
            'is_active': survey.is_active,
            'created_at': survey.created_at.isoformat(),
            'expires_at': survey.expires_at.isoformat() if survey.expires_at else None
        })
    
    return jsonify(surveys)

@user_bp.route('/users/<int:user_id>/responses', methods=['GET'])
def get_user_responses(user_id):
    """Ottiene le risposte ai questionari date da un utente"""
    user = User.query.get_or_404(user_id)
    
    responses = []
    for response in user.responses:
        responses.append({
            'id': response.id,
            'survey_id': response.survey_id,
            'survey_title': response.survey.title,
            'completed_at': response.completed_at.isoformat() if response.completed_at else None,
            'is_complete': response.is_complete
        })
    
    return jsonify(responses)
