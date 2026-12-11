// 内蔵の小さな辞書（単語|読み方|意味）。サーバー不要で、オフラインでも動く
const RAW = `就職活動|しゅうしょくかつどう|job hunting
履歴書|りれきしょ|resume, CV
面接|めんせつ|interview
締め切り|しめきり|deadline
申請|しんせい|application, request
家賃|やちん|rent
引っ越し|ひっこし|moving house
領収書|りょうしゅうしょ|receipt
保険証|ほけんしょう|health insurance card
銀行口座|ぎんこうこうざ|bank account
予約|よやく|reservation
遅刻|ちこく|being late
欠席|けっせき|absence
宿題|しゅくだい|homework
試験|しけん|exam
奨学金|しょうがくきん|scholarship
アルバイト|あるばいと|part-time job
シフト|しふと|work shift
給料|きゅうりょう|salary, pay
交通費|こうつうひ|transportation cost
乗り換え|のりかえ|transfer (trains)
改札|かいさつ|ticket gate
定期券|ていきけん|commuter pass
病院|びょういん|hospital
薬|くすり|medicine
症状|しょうじょう|symptom
ゴミ|ごみ|trash
分別|ぶんべつ|sorting (waste)
洗濯|せんたく|laundry
掃除|そうじ|cleaning
近所|きんじょ|neighborhood
挨拶|あいさつ|greeting
お疲れ様です|おつかれさまです|thank you for your hard work
よろしくお願いします|よろしくおねがいします|nice to meet you / please
失礼します|しつれいします|excuse me (entering/leaving)
申し訳ありません|もうしわけありません|I am very sorry
確認|かくにん|confirmation
連絡|れんらく|contact
相談|そうだん|consultation, advice
報告|ほうこく|report
資料|しりょう|materials, documents
会議|かいぎ|meeting
残業|ざんぎょう|overtime work`;
export const DICT = RAW.split("\n").map((l) => {
  const [word, reading, meaning] = l.split("|");
  return { word, reading, meaning };
});
