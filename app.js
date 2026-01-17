// ===== 最小の計算ロジック（係数は後で調整できるように1箇所に集約） =====
const COEF = {
  EO_pages: 2, // ページ数 ×2
  EO_sections: 1, // セクション数 ×1
  EI_forms: 3, // フォーム数 ×3
  EI_fields: 0.5, // フォーム項目数 ×0.5
  ILF_cpt: 5, // CPT数 ×5
  EIF_links: 5, // 外部連携数 ×5
  hours_per_fp: 1.8, // 1FPあたりの時間（h）
};

const $ = (id) => document.getElementById(id);
const out = $("out");

function n(id) {
  const v = Number($(id).value);
  return Number.isFinite(v) ? v : 0;
}

function yen(x) {
  return Math.round(x).toLocaleString("ja-JP");
}

function calc() {
  const pages = n("pages");
  const sections = n("sections");
  const forms = n("forms");
  const fields = n("fields");
  const cpt = n("cpt");
  const eif = n("eif");

  const respF = Number($("resp").value) || 1.0;
  const animF = Number($("anim").value) || 1.0;

  const rate = n("rate");
  const bufP = n("buf") / 100;

  // 簡易FP内訳
  const EO = pages * COEF.EO_pages + sections * COEF.EO_sections;
  const EI = forms * COEF.EI_forms + fields * COEF.EI_fields;
  const ILF = cpt * COEF.ILF_cpt;
  const EIF = eif * COEF.EIF_links;

  const FP = EO + EI + ILF + EIF;

  // 工数
  const baseH = FP * COEF.hours_per_fp;
  const adjH = baseH * respF * animF;
  const totalH = adjH * (1 + bufP);

  const price = totalH * rate;

  return {
    EO,
    EI,
    ILF,
    EIF,
    FP,
    baseH,
    adjH,
    totalH,
    price,
    respF,
    animF,
    rate,
    bufP,
  };
}

function render(r) {
  out.textContent = `【簡易FP内訳】
EO(出力): ${r.EO.toFixed(1)}
EI(入力): ${r.EI.toFixed(1)}
ILF(管理データ): ${r.ILF.toFixed(1)}
EIF(外部連携): ${r.EIF.toFixed(1)}
------------------
合計FP: ${r.FP.toFixed(1)}

【工数】
基本: ${r.baseH.toFixed(1)} h
補正(レスポ×${r.respF} / アニメ×${r.animF}): ${r.adjH.toFixed(1)} h
バッファ(${(r.bufP * 100).toFixed(0)}%): ${r.totalH.toFixed(1)} h

【金額】
時給: ${yen(r.rate)} 円/h
見積: ${yen(r.price)} 円`;
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  render(calc());
});

$("reset").addEventListener("click", () => {
  $("pages").value = 1;
  $("sections").value = 9;
  $("forms").value = 1;
  $("fields").value = 8;
  $("cpt").value = 0;
  $("eif").value = 0;
  $("resp").value = "1.0";
  $("anim").value = "1.0";
  $("rate").value = 6000;
  $("buf").value = 15;
  out.textContent = "ここに結果";
});
