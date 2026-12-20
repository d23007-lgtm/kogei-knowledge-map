const CRAFT_DATA = {
  "version": "0.1.0",
  "interests": [
    {
      "id": "I001",
      "name": "素材の表情",
      "order": 1
    },
    {
      "id": "I002",
      "name": "素材の組み合わせ",
      "order": 2
    }
  ],
  "knowledge": [
    {
      "id": "K001",
      "title": "木目の組み合わせ",
      "domain": "木工",
      "interestIds": [
        "I001",
        "I002"
      ],
      "summary": "木目を並べて、模様として活かす。",
      "case": "栃の木のしま模様を、幾何学的な形に並べた作品。",
      "method": "拭漆で木目を際立たせ、木画の技法で配置する。",
      "documentedIntent": "木目の配置による新しい表現を試みた。",
      "viewpoint": "素材がもともと持つ模様を表現に取り入れる。",
      "termIds": [
        "T001",
        "T002"
      ],
      "sourceRefs": [
        {
          "sourceId": "S001",
          "supports": [
            "case",
            "method",
            "documentedIntent"
          ]
        }
      ]
    },
    {
      "id": "K002",
      "title": "銀のはめ込み",
      "domain": "木工",
      "interestIds": [
        "I002"
      ],
      "summary": "木の表面に銀の線をはめ込む工夫。",
      "case": "木画などを組み合わせた花器に銀の線を加えた制作。",
      "method": "銀の線をはめ込み、表面を平らに仕上げる。",
      "documentedIntent": null,
      "viewpoint": "異なる素材を組み合わせて表面の表現をつくる。",
      "termIds": [
        "T003"
      ],
      "sourceRefs": [
        {
          "sourceId": "S002",
          "supports": [
            "case",
            "method"
          ]
        }
      ]
    },
    {
      "id": "K003",
      "title": "布の風合い",
      "domain": "漆芸",
      "interestIds": [
        "I001",
        "I002"
      ],
      "summary": "使い込まれた布の質感を、漆を用いて表す工夫。",
      "case": "古いジーンズの生地を表面に用いた羽の形の盛器。",
      "method": "生地を漆で貼り、青系の色漆を重ねて仕上げる。",
      "documentedIntent": "使い込まれたジーンズの風合いを感じさせる表現を目指した。",
      "viewpoint": "素材が持つ質感を表現の着眼点とする。",
      "termIds": [
        "T004"
      ],
      "sourceRefs": [
        {
          "sourceId": "S003",
          "supports": [
            "case",
            "method",
            "documentedIntent"
          ]
        }
      ]
    }
  ],
  "relationships": [
    {
      "id": "R001",
      "knowledgeIds": [
        "K001",
        "K002"
      ],
      "title": "はめ込む技法",
      "summary": "木画では木などを組み合わせ、銀象嵌では銀の線をはめ込む。どちらも、表面に材料を埋め込んで模様をつくる技法に関係する。",
      "kind": "technical_material",
      "basis": "documented_relation",
      "direction": "undirected",
      "sourceRefs": [
        {
          "sourceId": "S004",
          "supports": [
            "summary"
          ]
        },
        {
          "sourceId": "S001",
          "supports": [
            "summary"
          ]
        },
        {
          "sourceId": "S002",
          "supports": [
            "summary"
          ]
        }
      ]
    },
    {
      "id": "R002",
      "knowledgeIds": [
        "K001",
        "K003"
      ],
      "title": "素材の風合い",
      "summary": "木工では木目を際立たせ、漆芸では使い込まれた布の質感を表そうとしている。素材が持つ特徴に着目して表現をつくるという共通点がある。",
      "kind": "shared_viewpoint",
      "basis": "researcher_comparison",
      "direction": "undirected",
      "sourceRefs": [
        {
          "sourceId": "S001",
          "supports": [
            "summary"
          ],
          "scope": "木工の事例"
        },
        {
          "sourceId": "S003",
          "supports": [
            "summary"
          ],
          "scope": "漆芸の事例"
        }
      ]
    }
  ],
  "terms": [
    {
      "id": "T001",
      "name": "拭漆",
      "reading": "ふきうるし",
      "definition": "木に漆を塗って拭き取る作業を繰り返す仕上げ方。",
      "sourceRefs": [
        "S009"
      ]
    },
    {
      "id": "T002",
      "name": "木画",
      "reading": "もくが",
      "definition": "木などの異なる材料を組み合わせ、表面にはめ込んで模様をつくる技法。",
      "sourceRefs": [
        "S010"
      ]
    },
    {
      "id": "T003",
      "name": "象嵌",
      "reading": "ぞうがん",
      "definition": "木や金属などの表面に別の材料をはめ込む装飾技法。",
      "sourceRefs": [
        "S004"
      ]
    },
    {
      "id": "T004",
      "name": "布乾漆",
      "reading": "ぬのかんしつ",
      "definition": "原型に布を漆で貼り重ねて器物をつくる技法。",
      "sourceRefs": [
        "S003"
      ]
    }
  ],
  "sources": [
    {
      "id": "S001",
      "label": "京都美術工芸大学｜第33回日本工芸美術日工会展 入選作品紹介",
      "publisher": "京都美術工芸大学",
      "url": "https://www.kyobi.ac.jp/contents/topics/35169/",
      "verification": "page_text_checked"
    },
    {
      "id": "S002",
      "label": "「栃拭漆木画割貫銀象嵌花器」制作報告",
      "publisher": "京都美術工芸大学",
      "publication": "京都美術工芸大学研究紀要 第6号（2026年3月）",
      "url": "https://www.kyobi.ac.jp/img/pdf/kyobikiyou2026.pdf#page=111",
      "verification": "indexed_passages_checked_full_pdf_not_accessible"
    },
    {
      "id": "S003",
      "label": "ジーンズ乾漆「そらいろ」制作報告",
      "publisher": "京都美術工芸大学",
      "publication": "京都美術工芸大学研究紀要 第6号（2026年3月）",
      "url": "https://www.kyobi.ac.jp/img/pdf/kyobikiyou2026.pdf#page=107",
      "verification": "indexed_passages_checked_full_pdf_not_accessible"
    },
    {
      "id": "S004",
      "label": "正倉院展用語解説｜象嵌",
      "publisher": "奈良国立博物館",
      "url": "https://shosointen-glossary.narahaku.go.jp/zogan/",
      "verification": "page_text_checked"
    },
    {
      "id": "S009",
      "label": "KOGEI STANDARD 工芸用語集｜拭き漆",
      "publisher": "KOGEI STANDARD",
      "url": "https://www.kogeistandard.com/jp/resource/fuki-urushi/",
      "verification": "page_text_checked"
    },
    {
      "id": "S010",
      "label": "正倉院展用語解説｜木画",
      "publisher": "奈良国立博物館",
      "url": "https://shosointen-glossary.narahaku.go.jp/mokuga/",
      "verification": "page_text_checked"
    }
  ]
};
