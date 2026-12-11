// JLPT別の単語リスト（単語|読み方|意味）。目安のリストで、公式の単語リストではありません。
const RAW = {
  N5: `水|みず|water
食べる|たべる|to eat
飲む|のむ|to drink
学校|がっこう|school
先生|せんせい|teacher
友達|ともだち|friend
本|ほん|book
駅|えき|station
電車|でんしゃ|train
今日|きょう|today
明日|あした|tomorrow
毎日|まいにち|every day
大きい|おおきい|big
小さい|ちいさい|small
新しい|あたらしい|new
高い|たかい|expensive, tall
安い|やすい|cheap
行く|いく|to go
見る|みる|to see, to watch
買う|かう|to buy`,
  N4: `予定|よてい|plan, schedule
準備|じゅんび|preparation
約束|やくそく|promise, appointment
経験|けいけん|experience
自由|じゆう|freedom
心配|しんぱい|worry
説明|せつめい|explanation
練習|れんしゅう|practice
趣味|しゅみ|hobby
旅行|りょこう|travel
都合|つごう|convenience, circumstances
続ける|つづける|to continue
集める|あつめる|to collect
届ける|とどける|to deliver
忘れる|わすれる|to forget
迷う|まよう|to get lost, to hesitate
比べる|くらべる|to compare
眠い|ねむい|sleepy
丈夫|じょうぶ|sturdy, healthy
連絡|れんらく|contact`,
  N3: `状況|じょうきょう|situation
関係|かんけい|relationship
目的|もくてき|purpose
理由|りゆう|reason
習慣|しゅうかん|habit
期待|きたい|expectation
影響|えいきょう|influence
条件|じょうけん|condition
結果|けっか|result
原因|げんいん|cause
努力|どりょく|effort
責任|せきにん|responsibility
事情|じじょう|circumstances
印象|いんしょう|impression
判断|はんだん|judgment
解決|かいけつ|solution
増える|ふえる|to increase
減る|へる|to decrease
伝える|つたえる|to convey
片付ける|かたづける|to tidy up`,
  N2: `課題|かだい|task, issue
能力|のうりょく|ability
傾向|けいこう|tendency
維持|いじ|maintenance
提案|ていあん|proposal
対象|たいしょう|target
効果|こうか|effect
環境|かんきょう|environment
現実|げんじつ|reality
評価|ひょうか|evaluation
防ぐ|ふせぐ|to prevent
認める|みとめる|to acknowledge
見直す|みなおす|to review again
取り組む|とりくむ|to tackle
支える|ささえる|to support
求める|もとめる|to seek, to request
適切|てきせつ|appropriate
明確|めいかく|clear, definite
積極的|せっきょくてき|proactive
慎重|しんちょう|cautious`,
  N1: `概念|がいねん|concept
把握|はあく|grasp, understanding
妥協|だきょう|compromise
懸念|けねん|concern
趣旨|しゅし|purpose, point
抜粋|ばっすい|excerpt
滞る|とどこおる|to stagnate
怠る|おこたる|to neglect
促す|うながす|to urge, to promote
覆す|くつがえす|to overturn
賄う|まかなう|to cover, to finance
余儀ない|よぎない|unavoidable
著しい|いちじるしい|remarkable
脆い|もろい|fragile
曖昧|あいまい|vague
顕著|けんちょ|conspicuous
乏しい|とぼしい|scarce
紛らわしい|まぎらわしい|confusing
潜む|ひそむ|to lurk
偏る|かたよる|to be biased`,
};
export const JLPT = Object.fromEntries(
  Object.entries(RAW).map(([lv, txt]) => [lv, txt.split("\n").map((l) => { const [word, reading, meaning] = l.split("|"); return { word, reading, meaning }; })])
);
