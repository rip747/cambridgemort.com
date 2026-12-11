/* Cambridge Mortgage, Inc. — Commercial Mortgage Calculator */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  var loanInput = $("calc-loan-amount");
  var rateInput = $("calc-rate");
  var termInput = $("calc-term");
  var noiInput  = $("calc-noi");

  if (!loanInput || !rateInput || !termInput) return; // calculator not on page

  var currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  var currencyCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

  function parseValue(input) {
    var v = parseFloat(input.value);
    return isNaN(v) ? 0 : v;
  }

  function compute() {
    var principal = parseValue(loanInput);
    var annualRate = parseValue(rateInput);
    var years = parseValue(termInput);
    var noi = noiInput ? parseValue(noiInput) : 0;

    var monthlyRate = annualRate / 100 / 12;
    var n = Math.max(1, Math.round(years * 12));

    var payment;
    if (monthlyRate === 0) {
      payment = principal / n;
    } else {
      var f = Math.pow(1 + monthlyRate, n);
      payment = principal * (monthlyRate * f) / (f - 1);
    }

    var totalPaid = payment * n;
    var totalInterest = totalPaid - principal;
    var annualDebtService = payment * 12;
    var dscr = annualDebtService > 0 ? noi / annualDebtService : 0;

    // Results
    $("calc-payment").textContent = currencyCents.format(payment);
    $("calc-interest").textContent = currency.format(Math.max(0, totalInterest));
    $("calc-total").textContent = currency.format(totalPaid);

    // Donut
    var principalFrac = totalPaid > 0 ? principal / totalPaid : 0;
    var interestFrac = totalPaid > 0 ? totalInterest / totalPaid : 0;
    var C = 2 * Math.PI * 56;

    var arcP = $("arc-principal");
    var arcI = $("arc-interest");
    arcP.style.strokeDasharray = (principalFrac * C) + " " + C;
    arcP.style.strokeDashoffset = "0";
    arcI.style.strokeDasharray = (interestFrac * C) + " " + C;
    arcI.style.strokeDashoffset = String(-(principalFrac * C));

    $("calc-principal-pct").textContent = Math.round(principalFrac * 100) + "% Principal";
    $("calc-interest-pct").textContent = Math.round(interestFrac * 100) + "% Interest";

    // DSCR
    var badge = $("dscr-badge");
    if (dscr > 0) {
      $("dscr-value").textContent = number.format(dscr) + "×";
      badge.classList.remove("dscr__badge--good", "dscr__badge--warn", "dscr__badge--bad");
      var cls, label;
      if (dscr >= 1.25) { cls = "dscr__badge--good"; label = "Healthy coverage (≥ 1.25×)"; }
      else if (dscr >= 1.0) { cls = "dscr__badge--warn"; label = "Tight coverage (1.00–1.24×)"; }
      else { cls = "dscr__badge--bad"; label = "Below break-even (< 1.00×)"; }
      badge.classList.add(cls);
      badge.textContent = label;
    } else {
      $("dscr-value").textContent = "—";
      badge.classList.remove("dscr__badge--good", "dscr__badge--warn", "dscr__badge--bad");
      badge.classList.add("dscr__badge--good");
      badge.textContent = "Enter NOI to check debt-service coverage";
    }

    // Amortization schedule
    renderSchedule(principal, monthlyRate, n, payment);
  }

  function renderSchedule(principal, monthlyRate, n, payment) {
    var body = $("schedule-body");
    var empty = $("schedule-empty");
    var wrap = $("schedule-wrap");
    body.innerHTML = "";

    if (!principal || n <= 0) {
      if (wrap) wrap.style.display = "none";
      if (empty) empty.style.display = "block";
      return;
    }
    if (empty) empty.style.display = "none";
    if (wrap) wrap.style.display = "block";

    var balance = principal;
    var rows = [];
    var maxRows = 360;

    for (var m = 1; m <= Math.min(n, maxRows); m++) {
      var interest = balance * monthlyRate;
      var principalPart = payment - interest;
      // guard against floating point drift on final payment
      if (principalPart > balance) principalPart = balance;
      if (m === n) { principalPart = balance; }
      balance -= principalPart;
      if (balance < 0) balance = 0;
      rows.push(
        "<tr><td>" + m + "</td>" +
        "<td>" + currencyCents.format(payment) + "</td>" +
        "<td>" + currencyCents.format(principalPart) + "</td>" +
        "<td>" + currencyCents.format(interest) + "</td>" +
        "<td>" + currency.format(balance) + "</td></tr>"
      );
      if (balance <= 0) break;
    }

    body.innerHTML = rows.join("");

    var note = $("schedule-note");
    if (note) {
      note.style.display = n > maxRows ? "block" : "none";
    }
  }

  var inputs = [loanInput, rateInput, termInput];
  if (noiInput) inputs.push(noiInput);
  inputs.forEach(function (el) {
    el.addEventListener("input", compute);
  });

  compute();
})();
