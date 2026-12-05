import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import QuizGame from "./components/QuizGame.jsx";
import StarGame from "./components/StarGame.jsx";
import ReadingGame from "./components/ReadingGame.jsx";
import Exam from "./pages/Exam.jsx";
import { GAMES, LEVELS, getLevel, levelOfPath } from "./games.js";
import { confirmLeaveExam } from "./lib/exam.js";

// Chọn component theo loại trò (game.kind):
//   "star"    -> Hái sao
//   "reading" -> bài đọc + nhiều câu hỏi (các mondai đọc hiểu)
//   còn lại   -> trắc nghiệm 4 đáp án
function GameView({ game }) {
  if (game.kind === "star") return <StarGame game={game} />;
  if (game.kind === "reading") return <ReadingGame game={game} />;
  return <QuizGame game={game} />;
}

export default function App() {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname; // bỏ dấu "/" ở cuối
  const level = getLevel(levelOfPath(path));
  const onHome = LEVELS.some((l) => l.home === path); // "/" (N2) hoặc "/n1"
  const title = path === level.exam ? "Thi thử" : GAMES.find((g) => g.path === path)?.title;
  return (
    <div className="app">
      <header className="top">
        {onHome ? (
          <span className="brand">日本語 <b>{level.label}</b></span>
        ) : (
          <Link className="btn ghost" to={level.home} onClick={(e) => { if (!confirmLeaveExam()) e.preventDefault(); }}>← Trang chủ</Link>
        )}
        {!onHome && <strong className="top-title">{level.label} · {title}</strong>}
      </header>
      <main className="main">
        <Routes>
          {LEVELS.map((l) => (
            <Route key={`home-${l.id}`} path={l.home} element={<Home key={l.id} level={l.id} />} />
          ))}
          {LEVELS.map((l) => (
            <Route key={`exam-${l.id}`} path={l.exam} element={<Exam key={l.id} level={l.id} />} />
          ))}
          {GAMES.map((g) => (
            <Route key={g.id} path={g.path} element={<GameView key={g.id} game={g} />} />
          ))}
          <Route path="*" element={<Navigate to={level.home} replace />} />
        </Routes>
      </main>
    </div>
  );
}
