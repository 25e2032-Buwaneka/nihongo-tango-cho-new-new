import { useEffect, useMemo, useState } from "react";
import { JLPT } from "./jlpt.js";
import { LIMITS, emptyForm, validate, filterWords, loadWords, saveWords, suggest, today } from "./lib.js";

const FIELDS = [["word", "単語（必須）"], ["reading", "読み方"], ["meaning", "意味（必須）"], ["memo", "メモ"]];
const MODES = [["all", "すべて"], ["learned", "覚えた"], ["todo", "まだ"]];

// 🔊 ブラウザの音声読み上げ（日本語）
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export default function App() {
  const [words, setWords] = useState(loadWords);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("all");
  const [confirmId, setConfirmId] = useState(null);
  const [tab, setTab] = useState("list");
  const [flip, setFlip] = useState(false);
  const [level, setLevel] = useState("N5");
  const [qi, setQi] = useState(0);
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("nt-theme") ? localStorage.getItem("nt-theme") === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; } catch { return false; }
  });

  useEffect(() => saveWords(words), [words]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("nt-theme", dark ? "dark" : "light"); } catch { /* 保存できなくてもOK */ }
  }, [dark]);

  const learned = words.filter((w) => w.learned).length;
  const percent = words.length ? Math.round((learned / words.length) * 100) : 0;
  const shown = useMemo(() => filterWords(words, query, mode), [words, query, mode]);
  const hints = editingId ? [] : suggest(form.word);
  const queue = words.filter((w) => !w.learned);
  const card = queue.length ? queue[qi % queue.length] : null;
  const setLearned = (id, v) => setWords(words.map((w) => (w.id === id ? { ...w, learned: v } : w)));

  // JLPTの単語を自分の単語帳に入れる
  function addJlpt(d) {
    if (words.some((w) => w.word === d.word)) return;
    setWords([{ id: Date.now() + Math.random().toString(36).slice(2, 6), ...d, memo: "JLPT " + level, learned: false, createdAt: today() }, ...words]);
  }

  function reset() { setForm(emptyForm); setErrors({}); setEditingId(null); }

  function submit(e) {
    e.preventDefault();
    const errs = validate(form, words, editingId);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const clean = Object.fromEntries(Object.keys(LIMITS).map((k) => [k, form[k].trim()]));
    if (editingId) setWords(words.map((w) => (w.id === editingId ? { ...w, ...clean } : w)));
    else setWords([{ id: Date.now() + Math.random().toString(36).slice(2, 6), ...clean, learned: false, createdAt: today() }, ...words]);
    reset();
  }

  function startEdit(w) {
    setEditingId(w.id); setErrors({}); setTab("list");
    setForm({ word: w.word, reading: w.reading, meaning: w.meaning, memo: w.memo });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function remove(id) {
    setWords(words.filter((w) => w.id !== id));
    setConfirmId(null);
    if (editingId === id) reset();
  }

  // バックアップ：JSONファイルに書き出す／読み込む
  function exportJson() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(words, null, 2)], { type: "application/json" }));
    a.download = `nihongo-tango-${today()}.json`;
    a.click();
  }
  function importJson(e) {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((t) => {
      try {
        const data = JSON.parse(t);
        const ok = Array.isArray(data) ? data.filter((w) => w && typeof w.id === "string" && typeof w.word === "string" && typeof w.meaning === "string") : [];
        const have = new Set(words.map((w) => w.word));
        setWords([...words, ...ok.filter((w) => !have.has(w.word)).map((w) => ({ reading: "", memo: "", learned: false, createdAt: today(), ...w }))]);
      } catch { alert("このファイルは読み込めません"); }
    });
    e.target.value = "";
  }

  return (
    <>
      <header className="hero">
        <div className="wrap hero-in">
          <div>
            <h1>にほんご単語帳</h1>
            <p>聞いた言葉を集めて、声で聞いて、クイズで覚える。</p>
          </div>
          <button type="button" className="ghost" onClick={() => setDark(!dark)} aria-label="テーマ切り替え">{dark ? "☀️" : "🌙"}</button>
        </div>
        <div className="wrap">
          <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100"><span style={{ width: percent + "%" }} /></div>
          <p className="count">覚えた {learned}語／全部 {words.length}語（{percent}%）</p>
        </div>
      </header>

      <main className="wrap">
        <nav className="tabs">
          <button type="button" className={tab === "list" ? "on" : ""} onClick={() => setTab("list")}>📒 単語帳</button>
          <button type="button" className={tab === "quiz" ? "on" : ""} onClick={() => { setTab("quiz"); setFlip(false); }}>🎯 クイズ</button>
          <button type="button" className={tab === "jlpt" ? "on" : ""} onClick={() => setTab("jlpt")}>🎓 JLPT</button>
        </nav>

        {tab === "jlpt" ? (
          <section>
            <div className="row levels">
              {Object.keys(JLPT).map((l) => (
                <button key={l} type="button" className={level === l ? "primary" : ""} onClick={() => setLevel(l)}>{l}</button>
              ))}
            </div>
            <p className="note">{level}の単語 {JLPT[level].length}語（目安のリストです。公式の単語リストではありません）</p>
            <ul className="list">
              {JLPT[level].map((d) => {
                const have = words.some((w) => w.word === d.word);
                return (
                  <li key={d.word} className="card jl">
                    <div>
                      <strong>{d.word}</strong> <span className="reading">{d.reading}</span>
                      <p>{d.meaning}</p>
                    </div>
                    <div className="row">
                      <button type="button" className="ghost sm" onClick={() => speak(d.word)} aria-label="読み上げ">🔊</button>
                      <button type="button" disabled={have} onClick={() => addJlpt(d)}>{have ? "追加済み" : "＋ 単語帳へ"}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : tab === "quiz" ? (
          <section className="card quiz">
            {!card ? (
              <p className="empty">{words.length ? "🎉 ぜんぶ覚えました！" : "まず単語を登録しましょう。"}</p>
            ) : (
              <>
                <p className="hint">この意味の日本語は？（まだ {queue.length}語）</p>
                <h2 className="big">{card.meaning}</h2>
                {flip ? (
                  <>
                    <p className="answer">{card.word} <span className="reading">{card.reading}</span></p>
                    <div className="row center">
                      <button type="button" onClick={() => speak(card.word)}>🔊 聞く</button>
                      <button type="button" className="primary" onClick={() => { setLearned(card.id, true); setFlip(false); }}>覚えた！</button>
                      <button type="button" onClick={() => { setQi(qi + 1); setFlip(false); }}>まだ</button>
                    </div>
                  </>
                ) : (
                  <div className="row center"><button type="button" className="primary" onClick={() => setFlip(true)}>答えを見る</button></div>
                )}
              </>
            )}
          </section>
        ) : (
          <>
            <form className="card" onSubmit={submit} noValidate>
              <h2>{editingId ? "単語を直す" : "単語を登録する"}</h2>
              {FIELDS.map(([key, label]) => (
                <label key={key}>
                  {label}（{LIMITS[key]}文字まで）
                  <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  {key === "word" && hints.length > 0 && (
                    <span className="chips">
                      {hints.map((d) => (
                        <button type="button" key={d.word} className="chip" onClick={() => setForm({ ...form, word: d.word, reading: d.reading, meaning: d.meaning })}>
                          📖 {d.word}（{d.reading}）{d.meaning}
                        </button>
                      ))}
                    </span>
                  )}
                  {errors[key] && <span className="error">{errors[key]}</span>}
                </label>
              ))}
              <p className="note">名前・住所・電話番号・メールアドレスは書かないでください。</p>
              <div className="row">
                <button type="submit" className="primary">{editingId ? "更新" : "登録"}</button>
                {editingId && <button type="button" onClick={reset}>やめる</button>}
              </div>
            </form>

            <section className="card">
              <input className="search" type="search" placeholder="🔍 単語・意味などで検索" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="検索" />
              <div className="row">
                {MODES.map(([m, label]) => (
                  <button key={m} type="button" className={mode === m ? "primary" : ""} onClick={() => setMode(m)}>{label}</button>
                ))}
              </div>
            </section>

            <ul className="list">
              {shown.length === 0 && <li className="card empty">{words.length === 0 ? "まだ単語がありません。上のフォームから登録しましょう。" : "条件に合う単語がありません。"}</li>}
              {shown.map((w) => (
                <li key={w.id} className={"card" + (w.learned ? " done" : "")}>
                  <div className="head">
                    <strong>{w.word}</strong>
                    {w.reading && <span className="reading">{w.reading}</span>}
                    <button type="button" className="ghost sm" onClick={() => speak(w.word)} aria-label="読み上げ">🔊</button>
                  </div>
                  <p>{w.meaning}</p>
                  {w.memo && <p className="memo">メモ：{w.memo}</p>}
                  <p className="date">登録日：{w.createdAt}</p>
                  <label className="check">
                    <input type="checkbox" checked={w.learned} onChange={() => setLearned(w.id, !w.learned)} /> 覚えた
                  </label>
                  {confirmId === w.id ? (
                    <div className="row">
                      <span className="error">本当に削除しますか</span>
                      <button type="button" className="danger" onClick={() => remove(w.id)}>はい、削除する</button>
                      <button type="button" onClick={() => setConfirmId(null)}>やめる</button>
                    </div>
                  ) : (
                    <div className="row">
                      <button type="button" onClick={() => startEdit(w)}>編集</button>
                      <button type="button" className="danger" onClick={() => setConfirmId(w.id)}>削除</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>

            <section className="card backup">
              <h2>バックアップ</h2>
              <p className="note">データはこのブラウザの中だけにあります。ファイルに書き出しておくと、別の端末にも移せます。</p>
              <div className="row">
                <button type="button" onClick={exportJson} disabled={!words.length}>⬇️ 書き出す</button>
                <label className="file">⬆️ 読み込む<input type="file" accept="application/json" onChange={importJson} /></label>
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}
