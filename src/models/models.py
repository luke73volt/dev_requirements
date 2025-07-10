from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_admin = Column(Boolean, default=False)
    
    # Relazioni
    created_surveys = relationship('Survey', back_populates='creator', foreign_keys='Survey.creator_id')
    responses = relationship('SurveyResponse', back_populates='respondent')
    
    def __repr__(self):
        return f'<User {self.username}>'

class Survey(db.Model):
    __tablename__ = 'surveys'
    
    id = Column(Integer, primary_key=True)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)
    creator_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    
    # Relazioni
    creator = relationship('User', back_populates='created_surveys', foreign_keys=[creator_id])
    questions = relationship('Question', back_populates='survey', cascade='all, delete-orphan')
    responses = relationship('SurveyResponse', back_populates='survey', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<Survey {self.title}>'

class Question(db.Model):
    __tablename__ = 'questions'
    
    id = Column(Integer, primary_key=True)
    survey_id = Column(Integer, ForeignKey('surveys.id'), nullable=False)
    text = Column(Text, nullable=False)
    question_type = Column(String(20), nullable=False)  # 'text', 'single_choice', 'multiple_choice', 'rating'
    required = Column(Boolean, default=False)
    position = Column(Integer, nullable=False)  # Per ordinare le domande
    
    # Relazioni
    survey = relationship('Survey', back_populates='questions')
    options = relationship('QuestionOption', back_populates='question', cascade='all, delete-orphan')
    answers = relationship('Answer', back_populates='question', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<Question {self.id}: {self.text[:20]}...>'

class QuestionOption(db.Model):
    __tablename__ = 'question_options'
    
    id = Column(Integer, primary_key=True)
    question_id = Column(Integer, ForeignKey('questions.id'), nullable=False)
    text = Column(String(255), nullable=False)
    position = Column(Integer, nullable=False)  # Per ordinare le opzioni
    
    # Relazioni
    question = relationship('Question', back_populates='options')
    
    def __repr__(self):
        return f'<Option {self.id}: {self.text}>'

class SurveyResponse(db.Model):
    __tablename__ = 'survey_responses'
    
    id = Column(Integer, primary_key=True)
    survey_id = Column(Integer, ForeignKey('surveys.id'), nullable=False)
    respondent_id = Column(Integer, ForeignKey('users.id'), nullable=True)  # Può essere anonimo
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    is_complete = Column(Boolean, default=False)
    
    # Relazioni
    survey = relationship('Survey', back_populates='responses')
    respondent = relationship('User', back_populates='responses')
    answers = relationship('Answer', back_populates='response', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<Response {self.id} for Survey {self.survey_id}>'

class Answer(db.Model):
    __tablename__ = 'answers'
    
    id = Column(Integer, primary_key=True)
    response_id = Column(Integer, ForeignKey('survey_responses.id'), nullable=False)
    question_id = Column(Integer, ForeignKey('questions.id'), nullable=False)
    text_answer = Column(Text, nullable=True)  # Per risposte testuali
    selected_options = Column(Text, nullable=True)  # Per risposte a scelta multipla (JSON)
    rating_value = Column(Integer, nullable=True)  # Per risposte con valutazione
    
    # Relazioni
    response = relationship('SurveyResponse', back_populates='answers')
    question = relationship('Question', back_populates='answers')
    
    def __repr__(self):
        return f'<Answer {self.id} for Question {self.question_id}>'
