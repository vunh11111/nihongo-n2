import { Link, useNavigate } from "react-router-dom";
import { LEVELS, getLevel, gamesOf } from "../games.js";
import { pickRandomGame } from "../lib/quiz.js";

// Trang chủ của một cấp độ (N2 hoặc N1): chuyển cấp độ ở trên cùng, bên dưới là danh sách mondai
export default function Home({ level = "n2" }) {
  const navigate = useNavigate();
  const lv = getLevel(level);
  const games = gamesOf(level);
  const canPlay = games.some((g) => g.questions.length > 0);
  const playRandom = () => {
    const game = pickRandomGame(games);
    if (game) navigate(game.path);
  };

  return (
    <section className="home">
      <nav className="level-switch" aria-label="Chọn cấp độ">
        {LEVELS.map((l) => (
          <Link key={l.id} to={l.home} aria-current={l.id === level ? "page" : undefined}>{l.label}</Link>
        ))}
      </nav>
      <h1>NIHONGO <span>{lv.label}</span></h1>
      <p className="sub">{lv.subtitle}</p>
      <div className="random">
        <button className="btn primary big" onClick={playRandom} disabled={!canPlay}>🎲 Chơi ngẫu nhiên</button>
        <Link className="btn big exam-link" to={lv.exam}>📝 Thi thử như đề thật</Link>
      </div>
      {!canPlay && <p className="sub">Cấp độ {lv.label} chưa có dữ liệu, các mondai sẽ được bổ sung dần.</p>}
      <div className="cards">
        {games.map((g) => (
          <Link key={g.id} to={g.path} className="card">
            <i>{g.icon}</i>
            {g.mondai && <small>Mondai {g.mondai}</small>}
            <b>{g.title}</b>
            <span>{g.desc}</span>
            <em>{g.questions.length} {g.unit ?? "câu"}</em>
          </Link>
        ))}
      </div>
    </section>
  );
}
