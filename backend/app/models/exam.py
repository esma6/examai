from sqlalchemy import Column, Integer, String, Text, Enum, ForeignKey, Boolean, JSON, Float
from sqlalchemy.orm import relationship
from app.core.database import Base

class Exam(Base):
    __tablename__ = "exams"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    is_published = Column(Boolean, default=False)
    passing_score = Column(Integer, default=55)

    teacher = relationship("User", foreign_keys=[teacher_id])
    questions = relationship("Question", back_populates="exam", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="exam", cascade="all, delete-orphan")


class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id"), nullable=False)
    order = Column(Integer, default=0)
    type = Column(Enum("multiple_choice", "open_ended", name="question_type"), nullable=False)
    text = Column(Text, nullable=False)
    points = Column(Integer, default=25)

    # Çoktan seçmeli
    options = Column(JSON, nullable=True)   # [{"letter": "A", "text": "..."}]
    correct_answer = Column(String, nullable=True)

    # Açık uçlu
    answer_key = Column(Text, nullable=True)
    rubric = Column(Text, nullable=True)

    exam = relationship("Exam", back_populates="questions")


class Submission(Base):
    __tablename__ = "submissions"

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    total_score = Column(Float, default=0)
    max_score = Column(Float, default=0)
    percentage = Column(Float, default=0)
    letter_grade = Column(String, nullable=True)
    passed = Column(Boolean, default=False)

    exam = relationship("Exam", back_populates="submissions")
    student = relationship("User", foreign_keys=[student_id])
    answers = relationship("Answer", back_populates="submission", cascade="all, delete-orphan")


class Answer(Base):
    __tablename__ = "answers"

    id = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, ForeignKey("submissions.id"), nullable=False)
    question_id = Column(Integer, ForeignKey("questions.id"), nullable=False)
    student_answer = Column(Text, nullable=True)
    score = Column(Float, default=0)
    max_score = Column(Float, default=0)
    is_correct = Column(Boolean, nullable=True)
    ai_feedback = Column(Text, nullable=True)

    submission = relationship("Submission", back_populates="answers")
    question = relationship("Question")
