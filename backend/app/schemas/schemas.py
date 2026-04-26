from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from enum import Enum

class UserRole(str, Enum):
    teacher = "teacher"
    student = "student"

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.student

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    class Config: from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

# --- Exam ---
class QuestionCreate(BaseModel):
    type: str  # "multiple_choice" | "open_ended"
    text: str
    points: int = 25
    options: Optional[List[dict]] = None
    correct_answer: Optional[str] = None
    answer_key: Optional[str] = None
    rubric: Optional[str] = None
    order: int = 0

class QuestionOut(QuestionCreate):
    id: int
    exam_id: int
    class Config: from_attributes = True

class QuestionOutStudent(BaseModel):
    """Öğrenciye cevap anahtarı gösterilmez"""
    id: int
    type: str
    text: str
    points: int
    options: Optional[List[dict]] = None
    order: int
    class Config: from_attributes = True

class ExamCreate(BaseModel):
    title: str
    description: Optional[str] = None
    passing_score: int = 55
    questions: List[QuestionCreate]

class ExamOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    is_published: bool
    passing_score: int
    teacher_id: int
    questions: List[QuestionOut] = []
    class Config: from_attributes = True

class ExamOutStudent(BaseModel):
    id: int
    title: str
    description: Optional[str]
    passing_score: int
    questions: List[QuestionOutStudent] = []
    class Config: from_attributes = True

# --- Submission ---
class AnswerIn(BaseModel):
    question_id: int
    student_answer: Optional[str] = None

class SubmitExam(BaseModel):
    answers: List[AnswerIn]

class AnswerOut(BaseModel):
    question_id: int
    student_answer: Optional[str]
    score: float
    max_score: float
    is_correct: Optional[bool]
    ai_feedback: Optional[str]
    class Config: from_attributes = True

class SubmissionOut(BaseModel):
    id: int
    exam_id: int
    student_id: int
    total_score: float
    max_score: float
    percentage: float
    letter_grade: Optional[str]
    passed: bool
    answers: List[AnswerOut] = []
    class Config: from_attributes = True
