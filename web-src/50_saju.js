/* ===== Saju engine: solar terms + four pillars ===== */
var SAJU_CALC = (function () {
  var GAN = ["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
  var ZHI = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
  var GAN_EL = ["wood","wood","fire","fire","earth","earth","metal","metal","water","water"];
  var ZHI_EL = ["water","earth","wood","wood","earth","fire","fire","earth","metal","metal","earth","water"];
  var ELS = ["wood","fire","earth","metal","water"];
  var JIE = [315,345,15,45,75,105,135,165,195,225,255,285]; /* 입춘 … 소한 */

  function rad(d) { return d * Math.PI / 180; }
  function mod(a, n) { return ((a % n) + n) % n; }

  /* Apparent geocentric longitude of the Sun, degrees (Meeus, low precision). */
  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(rad(M))
          + (0.019993 - 0.000101 * T) * Math.sin(rad(2 * M))
          + 0.000289 * Math.sin(rad(3 * M));
    var om = 125.04 - 1934.136 * T;
    var app = L0 + C - 0.00569 - 0.00478 * Math.sin(rad(om));
    return mod(app, 360);
  }

  function jdFromMs(ms) { return ms / 86400000 + 2440587.5; }

  /* Instant (JD, UT) when the Sun reaches longitude deg in the given year. */
  function termJD(year, deg) {
    var jan1 = Date.UTC(year, 0, 1, 0, 0, 0);
    var jd = jdFromMs(jan1) + mod(deg - 280, 360) / 0.98564736;
    for (var i = 0; i < 12; i++) {
      var diff = mod(deg - sunLongitude(jd) + 180, 360) - 180;
      jd += diff / 0.98564736;
      if (Math.abs(diff) < 0.00001) break;
    }
    return jd;
  }

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
         - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  /**
   * opts: {y,m,d,h,min,tz (hours offset from UTC), unknownTime}
   */
  function pillars(opts) {
    var y = opts.y, m = opts.m, d = opts.d, h = opts.h, mi = opts.min || 0;
    var tz = opts.tz === undefined ? 9 : opts.tz;
    var utcMs = Date.UTC(y, m - 1, d, h, mi, 0) - tz * 3600000;
    var jd = jdFromMs(utcMs);

    /* -- year pillar: the saju year starts at 입춘 (315°) -- */
    var lichun = termJD(y, 315);
    var sajuYear = jd < lichun ? y - 1 : y;
    var yStem = mod(sajuYear - 4, 10), yBranch = mod(sajuYear - 4, 12);

    /* -- month pillar: the latest solar term (절입) at or before the birth -- */
    var best = null;
    for (var yy = y - 1; yy <= y + 1; yy++) {
      for (var k = 0; k < 12; k++) {
        var t = termJD(yy, JIE[k]);
        if (t <= jd && (best === null || t > best.t)) best = { t: t, deg: JIE[k] };
      }
    }
    var mOff = mod((best.deg - 315) / 30, 12);
    var mBranch = mod(2 + mOff, 12);
    var mStem = mod(yStem * 2 + 2 + mOff, 10);

    /* -- day pillar: 60-day cycle; the day turns at 23:00 -- */
    var dayNo = jdn(y, m, d) + (h === 23 ? 1 : 0);
    var dIdx = mod(dayNo + 49, 60);
    var dStem = mod(dIdx, 10), dBranch = mod(dIdx, 12);

    var out = {
      year: { stem: yStem, branch: yBranch },
      month: { stem: mStem, branch: mBranch },
      day: { stem: dStem, branch: dBranch },
      hour: null,
      sajuYear: sajuYear,
      dayMaster: dStem
    };
    if (!opts.unknownTime) {
      var hBranch = Math.floor(mod(h + 1, 24) / 2);
      var hStem = mod(dStem * 2 + hBranch, 10);
      out.hour = { stem: hStem, branch: hBranch };
    }

    /* -- element tally over the characters of the chart -- */
    var count = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    var chars = [];
    [out.year, out.month, out.day, out.hour].forEach(function (p) {
      if (!p) return;
      count[GAN_EL[p.stem]]++;
      count[ZHI_EL[p.branch]]++;
      chars.push({ el: GAN_EL[p.stem], stem: true }, { el: ZHI_EL[p.branch], stem: false });
    });
    var total = chars.length;
    var order = ELS.slice().sort(function (a, b) { return count[b] - count[a]; });
    out.count = count;
    out.total = total;
    out.share = {};
    ELS.forEach(function (e) { out.share[e] = total ? Math.round(count[e] / total * 100) : 0; });
    out.dominant = order[0];
    out.lowest = order[order.length - 1];
    out.balanced = count[out.dominant] - count[out.lowest] <= 1;
    out.gan = GAN; out.zhi = ZHI; out.ganEl = GAN_EL; out.zhiEl = ZHI_EL; out.els = ELS;
    return out;
  }

  return {
    pillars: pillars,
    termJD: termJD,
    ganName: function (i) { return GAN[i]; },
    zhiName: function (i) { return ZHI[i]; },
    ganEl: function (i) { return GAN_EL[i]; },
    zhiEl: function (i) { return ZHI_EL[i]; },
    els: ELS,
    yinYang: function (stem) { return stem % 2 === 0 ? "yang" : "yin"; }
  };
})();
