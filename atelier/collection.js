// 編集用データ。未記入の欄は null のままにする。
const collection = {
  "viewpoints": [
    {
      "id": "V01",
      "question": "何を際立たせるか",
      "comparison": "木目を抑える、細い線を重ねる、金の線を足す。どの線が最初に目に入る？"
    },
    {
      "id": "V02",
      "question": "時の変化とどう付き合うか",
      "comparison": "傷む前に補う、傷んだ後に直す、使ううちに変わる。変化に関わる時点を見比べよう。"
    },
    {
      "id": "V03",
      "question": "どこに余白を残すか",
      "comparison": "布と器には色のつかない部分が残り、竹には向こうが見える空間が残る。"
    },
    {
      "id": "V04",
      "question": "素材の癖をどう生かすか",
      "comparison": "曲がり、糸の太さ、灰の付き方。人が整えられる部分はそれぞれどこだろう。"
    },
    {
      "id": "V05",
      "question": "何を変え、何を守るか",
      "comparison": "動力と手仕事、布と結び方、器と構造。変えられる部分を探してみよう。"
    }
  ],
  "crafts": [
    {
      "id": "K01",
      "viewpoint": "V01",
      "title": "欅の木目",
      "field": "木工・漆",
      "observation": "木目の穏やかな欅を選ぶ。盆の表面に彫った山の線を目で追ってみよう。",
      "background": "中川勝之《欅拭漆稜線飾盆》の作品解説は、稜線を引き立てるための選択だと説明している。",
      "evidence": "A",
      "source": "S01",
      "workId": "nakagawa-01",
      "symbol": 0
    },
    {
      "id": "K02",
      "viewpoint": "V01",
      "title": "万筋の縞",
      "field": "染織",
      "observation": "ごく細い縞を並べる。離れて見たときと近づいたとき、一本ずつの線はどう見える？",
      "background": null,
      "evidence": "C",
      "source": "S02",
      "workId": null,
      "symbol": 1
    },
    {
      "id": "K03",
      "viewpoint": "V01",
      "title": "段の金蒔",
      "field": "竹・漆",
      "observation": "器の段の境目に金を加える。明るい線に沿って、面が切り替わる位置を探してみよう。",
      "background": "小森邦衞《曲輪造籃胎喰籠》。線の効果は解説をもとにした読み取り。本人の意図は未確認。",
      "evidence": "B",
      "source": "S03",
      "workId": "komori-01",
      "symbol": 2
    },
    {
      "id": "K04",
      "viewpoint": "V02",
      "title": "刺し子",
      "field": "染織",
      "observation": "布に針を通し、糸を繰り返し渡す。布を補強する縫い目が模様にもなる。",
      "background": null,
      "evidence": "B",
      "source": "S02",
      "workId": null,
      "symbol": 3
    },
    {
      "id": "K05",
      "viewpoint": "V02",
      "title": "漆の塗り直し",
      "field": "木工・漆",
      "observation": "使って傷んだ面に再び漆を塗る。残る部分と新しくなる部分に注目しよう。",
      "background": null,
      "evidence": "C",
      "source": "S05",
      "workId": null,
      "symbol": 4
    },
    {
      "id": "K06",
      "viewpoint": "V02",
      "title": "萩の七化け",
      "field": "陶芸",
      "observation": "器を使ううちに、釉薬の細かなひびに茶などがしみ込み、色合いが変わっていく。",
      "background": null,
      "evidence": "C",
      "source": "S06",
      "workId": null,
      "symbol": 5
    },
    {
      "id": "K07",
      "viewpoint": "V03",
      "title": "絞り染め",
      "field": "染織",
      "observation": "布をくくって染料の入りにくいところをつくる。ほどくと、染まらなかった形が現れる。",
      "background": null,
      "evidence": "B",
      "source": "S02",
      "workId": null,
      "symbol": 6
    },
    {
      "id": "K08",
      "viewpoint": "V03",
      "title": "彩磁の境目",
      "field": "陶芸",
      "observation": "色を付けたくないところを覆う。色の境目を見ると、覆った形が浮かび上がる。",
      "background": null,
      "evidence": "B",
      "source": "S08",
      "workId": null,
      "symbol": 7
    },
    {
      "id": "K09",
      "viewpoint": "V03",
      "title": "花籠のすき間",
      "field": "竹工",
      "observation": "竹ひごを編むときに間隔をあける。ひごの間から向こうが見える。",
      "background": "河野祥篁《透網代花籠「朝露」》。色を遮る二例と違い、実際に空間があいている。",
      "evidence": "B",
      "source": "S09",
      "workId": "kono-01",
      "symbol": 8
    },
    {
      "id": "K10",
      "viewpoint": "V04",
      "title": "竹の表情",
      "field": "竹工",
      "observation": "曲がる竹の線を追う。一本の竹の曲がりと、全体の輪郭はどう重なる？",
      "background": "生野祥雲斎《虎圏》。素材の性質をどこまで生かしたかは観察の問い。",
      "evidence": "B",
      "source": "S10",
      "workId": "shono-01",
      "symbol": 9
    },
    {
      "id": "K11",
      "viewpoint": "V04",
      "title": "タイシルク",
      "field": "染織",
      "observation": "糸の太さに差があると、織り上がった布の表面にはどんな起伏が生まれる？",
      "background": null,
      "evidence": "C",
      "source": "S02",
      "workId": null,
      "symbol": 10
    },
    {
      "id": "K12",
      "viewpoint": "V04",
      "title": "自然釉",
      "field": "陶芸",
      "observation": "窯の中で灰が器に付き、熱で溶けてガラス質の層になる。灰のかかり方によって景色が変わる。",
      "background": null,
      "evidence": "B",
      "source": "S12",
      "workId": null,
      "symbol": 11
    },
    {
      "id": "K13",
      "viewpoint": "V05",
      "title": "電動化と叩き",
      "field": "陶芸",
      "observation": "ろくろを回す力は足から電気へ。沖縄の陶工・新垣栄用は、木の板で土を叩いて甕（かめ）を形づくる方法を続けた。",
      "background": null,
      "evidence": "B",
      "source": "S13",
      "workId": null,
      "symbol": 12
    },
    {
      "id": "K14",
      "viewpoint": "V05",
      "title": "風呂敷の結び",
      "field": "染織",
      "observation": "一枚の布の結び方を変え、包むものの形に合わせる。ほどけばまた平らな布に戻る。",
      "background": null,
      "evidence": "B",
      "source": "S02",
      "workId": null,
      "symbol": 13
    },
    {
      "id": "K15",
      "viewpoint": "V05",
      "title": "籃胎と曲輪",
      "field": "竹・木・漆",
      "observation": "竹を編んだ部分と、薄い木を曲げた部分を一つの器に組み合わせる。",
      "background": "小森邦衞《曲輪造籃胎喰籠》。どの部分にどの構造を使うかに注目する。",
      "evidence": "B",
      "source": "S03",
      "workId": "komori-01",
      "symbol": 14
    }
  ],
  "sources": {
    "S01": {
      "label": "日本工芸会　中川勝之《欅拭漆稜線飾盆》作品解説",
      "url": "https://www.nihonkogeikai.or.jp/works/230/47731/",
      "match": "recorded"
    },
    "S02": {
      "label": "『布』",
      "url": null,
      "match": "pending"
    },
    "S03": {
      "label": "小森邦衞《曲輪造籃胎喰籠》",
      "url": null,
      "match": "recorded"
    },
    "S05": {
      "label": "『木のもの』",
      "url": null,
      "match": "pending"
    },
    "S06": {
      "label": "萩焼の調査記録",
      "url": null,
      "match": "recorded"
    },
    "S08": {
      "label": "『やきものの教科書』",
      "url": null,
      "match": "recorded"
    },
    "S09": {
      "label": "河野祥篁《透網代花籠「朝露」》",
      "url": null,
      "match": "recorded"
    },
    "S10": {
      "label": "生野祥雲斎《虎圏》",
      "url": null,
      "match": "recorded"
    },
    "S12": {
      "label": "自然釉の調査記録",
      "url": null,
      "match": "recorded"
    },
    "S13": {
      "label": "新垣栄用の調査記録",
      "url": null,
      "match": "recorded"
    }
  }
};
