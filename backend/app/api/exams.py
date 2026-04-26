from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.auth import get_current_user, require_teacher
from app.models.user import User
from app.models.exam import Exam, Question, Submission, Answer
from app.schemas.schemas import ExamCreate, ExamOut, ExamOutStudent, SubmitExam, SubmissionOut
from app.services.grading import grade_exam

router = APIRouter(prefix="/api/exams", tags=["exams"])

# --- ÖĞRETMEN ---

@router.post("", response_model=ExamOut)
def create_exam(data: ExamCreate, db: Session = Depends(get_db), teacher: User = Depends(require_teacher)):
    exam = Exam(title=data.title, description=data.description, teacher_id=teacher.id, passing_score=data.passing_score)
    db.add(exam)
    db.flush()
    for i, q in enumerate(data.questions):
        question = Question(exam_id=exam.id, order=q.order or i, type=q.type, text=q.text, points=q.points,
                            options=q.options, correct_answer=q.correct_answer, answer_key=q.answer_key, rubric=q.rubric)
        db.add(question)
    db.commit()
    db.refresh(exam)
    return exam

@router.get("/my", response_model=List[ExamOut])
def my_exams(db: Session = Depends(get_db), teacher: User = Depends(require_teacher)):
    return db.query(Exam).filter(Exam.teacher_id == teacher.id).all()

# IMPORTANT: Static paths BEFORE dynamic /{exam_id} paths
@router.get("/published", response_model=List[ExamOutStudent])
def published_exams(db: Session = Depends(get_db), student: User = Depends(get_current_user)):
    return db.query(Exam).filter(Exam.is_published == True).all()

@router.get("/my-submissions", response_model=List[SubmissionOut])
def my_submissions(db: Session = Depends(get_db), student: User = Depends(get_current_user)):
    return db.query(Submission).filter(Submission.student_id == student.id).all()

@router.get("/take/{exam_id}", response_model=ExamOutStudent)
def take_exam(exam_id: int, db: Session = Depends(get_db), student: User = Depends(get_current_user)):
    exam = db.query(Exam).filter(Exam.id == exam_id, Exam.is_published == True).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Sınav bulunamadı veya yayınlanmamış")
    existing = db.query(Submission).filter(Submission.exam_id == exam_id, Submission.student_id == student.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu sınavı zaten çözdünüz")
    return exam

@router.get("/{exam_id}", response_model=ExamOut)
def get_exam(exam_id: int, db: Session = Depends(get_db), teacher: User = Depends(require_teacher)):
    exam = db.query(Exam).filter(Exam.id == exam_id, Exam.teacher_id == teacher.id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Sınav bulunamadı")
    return exam

@router.patch("/{exam_id}/publish", response_model=ExamOut)
def publish_exam(exam_id: int, db: Session = Depends(get_db), teacher: User = Depends(require_teacher)):
    exam = db.query(Exam).filter(Exam.id == exam_id, Exam.teacher_id == teacher.id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Sınav bulunamadı")
    exam.is_published = not exam.is_published
    db.commit()
    db.refresh(exam)
    return exam

@router.delete("/{exam_id}")
def delete_exam(exam_id: int, db: Session = Depends(get_db), teacher: User = Depends(require_teacher)):
    exam = db.query(Exam).filter(Exam.id == exam_id, Exam.teacher_id == teacher.id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Sınav bulunamadı")
    db.delete(exam)
    db.commit()
    return {"ok": True}

@router.get("/{exam_id}/submissions", response_model=List[SubmissionOut])
def get_submissions(exam_id: int, db: Session = Depends(get_db), teacher: User = Depends(require_teacher)):
    exam = db.query(Exam).filter(Exam.id == exam_id, Exam.teacher_id == teacher.id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Sınav bulunamadı")
    return db.query(Submission).filter(Submission.exam_id == exam_id).all()

@router.post("/{exam_id}/submit", response_model=SubmissionOut)
def submit_exam(exam_id: int, data: SubmitExam, db: Session = Depends(get_db), student: User = Depends(get_current_user)):
    exam = db.query(Exam).filter(Exam.id == exam_id, Exam.is_published == True).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Sınav bulunamadı")
    existing = db.query(Submission).filter(Submission.exam_id == exam_id, Submission.student_id == student.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu sınavı zaten çözdünüz")
    questions = sorted(exam.questions, key=lambda q: q.order)
    answers_map = {a.question_id: a.student_answer for a in data.answers}
    grading = grade_exam(questions, answers_map, exam.passing_score)
    submission = Submission(exam_id=exam_id, student_id=student.id, total_score=grading["total_score"],
                            max_score=grading["max_score"], percentage=grading["percentage"],
                            letter_grade=grading["letter_grade"], passed=grading["passed"])
    db.add(submission)
    db.flush()
    for ans_data in grading["answers"]:
        ans = Answer(submission_id=submission.id, question_id=ans_data["question_id"],
                     student_answer=ans_data["student_answer"], score=ans_data["score"],
                     max_score=ans_data["max_score"], is_correct=ans_data["is_correct"],
                     ai_feedback=ans_data["ai_feedback"])
        db.add(ans)
    db.commit()
    db.refresh(submission)
    return submission
