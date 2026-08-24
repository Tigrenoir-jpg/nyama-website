(function () {
  var RANKS = [
    { score: 0,   title: 'Yaya',     grade: 'Apprenti Initié', level: 1 },
    { score: 10,  title: 'Donso',    grade: 'Apprenti Initié', level: 1 },
    { score: 30,  title: 'Sali',     grade: 'Apprenti Initié', level: 1 },
    { score: 60,  title: 'Moriba',   grade: 'Initié',          level: 2 },
    { score: 100, title: 'Kèlèfa',  grade: 'Initié',          level: 2 },
    { score: 150, title: 'Baliya',   grade: 'Initié',          level: 2 },
    { score: 200, title: 'Faama',    grade: 'Grand Initié',    level: 3 },
    { score: 280, title: 'Djeli',    grade: 'Grand Initié',    level: 3 },
    { score: 360, title: 'Sundiata', grade: 'Grand Initié',    level: 3 },
  ];

  function monthsSince(dateStr) {
    var d = new Date(dateStr);
    var now = new Date();
    return (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
  }

  function calcBreakdown(months, purchases, logins, events) {
    var s = 0, p = 0, l = 0, e = 0;

    if      (months >= 12) s = 40;
    else if (months >= 6)  s = 20;
    else if (months >= 3)  s = 10;
    else if (months >= 1)  s = 5;

    if      (purchases >= 7) p = 100;
    else if (purchases >= 4) p = 50;
    else if (purchases >= 2) p = 25;
    else if (purchases >= 1) p = 10;

    if      (logins >= 60) l = 60;
    else if (logins >= 30) l = 30;
    else if (logins >= 15) l = 15;
    else if (logins >= 5)  l = 5;

    if      (events >= 4) e = 100;
    else if (events >= 2) e = 50;
    else if (events >= 1) e = 20;

    return { seniority: s, purchases: p, logins: l, events: e, total: s + p + l + e };
  }

  function getRank(score) {
    var rank = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) {
      if (score >= RANKS[i].score) rank = RANKS[i];
    }
    return rank;
  }

  function getNextRank(score) {
    for (var i = 0; i < RANKS.length; i++) {
      if (RANKS[i].score > score) return RANKS[i];
    }
    return null;
  }

  function getProgress(score) {
    var next = getNextRank(score);
    if (!next) return 100;
    var curr = getRank(score);
    return Math.round(((score - curr.score) / (next.score - curr.score)) * 100);
  }

  window.NyamaRanks = {
    RANKS: RANKS,
    monthsSince: monthsSince,
    calcBreakdown: calcBreakdown,
    getRank: getRank,
    getNextRank: getNextRank,
    getProgress: getProgress,
  };
})();
