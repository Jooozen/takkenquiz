import { useState, useMemo } from 'react'
import questions from './data/questions'
import './App.css'

const CATEGORIES = ["全て", "権利関係", "宅建業法", "法令上の制限", "税・その他"];

function App() {
  const [screen, setScreen] = useState('start');
  const [selectedCategory, setSelectedCategory] = useState('全て');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [quizKey, setQuizKey] = useState(0);

  const filteredQuestions = useMemo(() => {
    const qs = selectedCategory === '全て'
      ? [...questions]
      : questions.filter(q => q.category === selectedCategory);
    return qs.sort(() => Math.random() - 0.5);
  }, [selectedCategory, quizKey]);

  const currentQuestion = filteredQuestions[currentIndex];
  const totalQuestions = filteredQuestions.length;
  const progress = totalQuestions > 0 ? ((currentIndex + 1) / totalQuestions) * 100 : 0;

  const handleStart = (category) => {
    setSelectedCategory(category);
    setCurrentIndex(0);
    setSelectedChoice(null);
    setShowAnswer(false);
    setScore(0);
    setAnswers([]);
    setQuizKey(k => k + 1);
    setScreen('quiz');
  };

  const handleChoiceClick = (choiceIndex) => {
    if (showAnswer) return;
    setSelectedChoice(choiceIndex);
    setShowAnswer(true);
    const isCorrect = choiceIndex === currentQuestion.answer;
    if (isCorrect) setScore(s => s + 1);
    setAnswers(prev => [...prev, {
      question: currentQuestion,
      selected: choiceIndex,
      isCorrect
    }]);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= totalQuestions) {
      setScreen('result');
    } else {
      setCurrentIndex(i => i + 1);
      setSelectedChoice(null);
      setShowAnswer(false);
    }
  };

  const handleRestart = () => {
    setScreen('start');
    setCurrentIndex(0);
    setSelectedChoice(null);
    setShowAnswer(false);
    setScore(0);
    setAnswers([]);
  };

  if (screen === 'start') {
    return (
      <div className="app">
        <div className="start-screen">
          <div className="logo-area">
            <div className="logo-icon">🏠</div>
          </div>
          <h1 className="app-title">宅建試験クイズ</h1>
          <p className="subtitle">宅地建物取引士資格試験の対策問題集</p>
          <div className="category-select">
            <h2 className="section-title">分野を選択してスタート</h2>
            <div className="category-buttons">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className="category-btn"
                  onClick={() => handleStart(cat)}
                >
                  <span className="category-name">{cat}</span>
                  <span className="category-count">
                    {cat === '全て'
                      ? `${questions.length}問`
                      : `${questions.filter(q => q.category === cat).length}問`
                    }
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'result') {
    const percentage = Math.round((score / totalQuestions) * 100);
    const rank = percentage >= 80 ? '合格圏内' : percentage >= 60 ? 'あと少し' : '要復習';
    const rankClass = percentage >= 80 ? 'rank-pass' : percentage >= 60 ? 'rank-almost' : 'rank-study';

    return (
      <div className="app">
        <div className="result-screen">
          <h1 className="result-title">結果発表</h1>
          <div className="score-circle">
            <svg viewBox="0 0 120 120" className="score-ring">
              <circle cx="60" cy="60" r="54" fill="none" stroke="#e0e0e0" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="54" fill="none"
                stroke={percentage >= 80 ? '#4caf50' : percentage >= 60 ? '#ff9800' : '#f44336'}
                strokeWidth="8"
                strokeDasharray={`${(percentage / 100) * 339.292} 339.292`}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="score-inner">
              <div className="score-value">{percentage}<span className="score-percent">%</span></div>
              <div className="score-detail">{score} / {totalQuestions} 問正解</div>
            </div>
          </div>
          <div className={`rank-badge ${rankClass}`}>{rank}</div>

          <div className="result-details">
            <h2 className="section-title">解答一覧</h2>
            {answers.map((a, i) => (
              <div key={i} className={`result-item ${a.isCorrect ? 'correct' : 'incorrect'}`}>
                <div className="result-item-header">
                  <span className={`result-icon ${a.isCorrect ? 'correct' : 'incorrect'}`}>
                    {a.isCorrect ? '○' : '×'}
                  </span>
                  <span className="result-category-tag">{a.question.category}</span>
                </div>
                <p className="result-question-text">Q{i + 1}. {a.question.question}</p>
                {!a.isCorrect && (
                  <div className="result-answer-detail">
                    <p><strong>あなたの回答:</strong> {a.question.choices[a.selected]}</p>
                    <p><strong>正解:</strong> {a.question.choices[a.question.answer]}</p>
                    <p className="result-explanation">{a.question.explanation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button className="restart-btn" onClick={handleRestart}>
            もう一度チャレンジ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="quiz-screen">
        <div className="quiz-header">
          <button className="back-btn" onClick={handleRestart}>← 戻る</button>
          <span className="quiz-progress-text">{currentIndex + 1} / {totalQuestions}</span>
          <span className="quiz-category-badge">{currentQuestion.category}</span>
        </div>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="question-card">
          <div className="question-number">問題 {currentIndex + 1}</div>
          <p className="question-text">{currentQuestion.question}</p>
        </div>

        <div className="choices">
          {currentQuestion.choices.map((choice, i) => {
            let choiceClass = 'choice-btn';
            if (showAnswer) {
              if (i === currentQuestion.answer) choiceClass += ' correct';
              else if (i === selectedChoice) choiceClass += ' incorrect';
              else choiceClass += ' dimmed';
            }
            return (
              <button
                key={i}
                className={choiceClass}
                onClick={() => handleChoiceClick(i)}
                disabled={showAnswer}
              >
                <span className="choice-label">{['ア', 'イ', 'ウ', 'エ'][i]}</span>
                <span className="choice-text">{choice}</span>
              </button>
            );
          })}
        </div>

        {showAnswer && (
          <div className={`explanation-card ${selectedChoice === currentQuestion.answer ? 'correct' : 'incorrect'}`}>
            <div className={`answer-result ${selectedChoice === currentQuestion.answer ? 'correct' : 'incorrect'}`}>
              {selectedChoice === currentQuestion.answer ? '○ 正解！' : '× 不正解'}
            </div>
            <p className="explanation-text">{currentQuestion.explanation}</p>
            <button className="next-btn" onClick={handleNext}>
              {currentIndex + 1 >= totalQuestions ? '結果を見る' : '次の問題へ →'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App
