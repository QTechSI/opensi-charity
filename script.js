/* OpenSI Charity – demo front-end only. Nothing is sent to a server. */
(function () {
  "use strict";

  var STORAGE_KEY = "opensiCharityRequests";

  /* ---------- Request form (saved in localStorage) ---------- */
  var form = document.getElementById("request-form");
  var promptEl = document.getElementById("prompt");
  var contactEl = document.getElementById("contact");
  var confirmation = document.getElementById("confirmation");
  var listEl = document.getElementById("request-list");
  var emptyEl = document.getElementById("no-requests");
  var clearBtn = document.getElementById("clear-requests");

  function loadRequests() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function saveRequests(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return true;
    } catch (e) {
      return false;
    }
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  }

  function renderRequests() {
    var items = loadRequests();
    listEl.innerHTML = "";
    emptyEl.hidden = items.length > 0;
    clearBtn.hidden = items.length === 0;
    items.slice().reverse().forEach(function (item) {
      var li = document.createElement("li");
      li.className = "request-item";

      var meta = document.createElement("div");
      meta.className = "request-meta";
      var pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = item.type === "Image" ? "🎨 Image" : "💻 Code";
      var time = document.createElement("span");
      time.textContent = formatDate(item.createdAt);
      meta.appendChild(pill);
      meta.appendChild(time);

      var p = document.createElement("p");
      p.className = "request-prompt";
      p.textContent = item.prompt;

      li.appendChild(meta);
      li.appendChild(p);

      if (item.contact) {
        var c = document.createElement("div");
        c.className = "small";
        c.textContent = "Contact: " + item.contact;
        li.appendChild(c);
      }
      listEl.appendChild(li);
    });
  }

  function showConfirmation(message, isError) {
    confirmation.textContent = message;
    confirmation.hidden = false;
    confirmation.classList.toggle("error", !!isError);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var prompt = promptEl.value.trim();
    if (!prompt) {
      showConfirmation("Please write a prompt before submitting.", true);
      promptEl.focus();
      return;
    }
    var typeInput = form.querySelector('input[name="type"]:checked');
    var request = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      type: typeInput ? typeInput.value : "Code",
      prompt: prompt,
      contact: contactEl.value.trim(),
      createdAt: new Date().toISOString()
    };
    var items = loadRequests();
    items.push(request);
    var ok = saveRequests(items);
    if (ok) {
      showConfirmation("Thank you! Your " + request.type.toLowerCase() +
        " request was received and saved in this browser (demo). It has not been sent to a server yet.");
    } else {
      showConfirmation("Your browser would not allow saving this request locally, so it was not stored.", true);
      return;
    }
    form.reset();
    renderRequests();
  });

  clearBtn.addEventListener("click", function () {
    saveRequests([]);
    renderRequests();
    confirmation.hidden = true;
  });

  renderRequests();

  /* ---------- MetaMask donation ---------- */
  var connectBtn = document.getElementById("connect-metamask");
  var walletStatus = document.getElementById("wallet-status");

  function setWalletStatus(nodes) {
    walletStatus.innerHTML = "";
    nodes.forEach(function (n) { walletStatus.appendChild(n); });
  }
  function text(tag, content) {
    var el = document.createElement(tag);
    el.textContent = content;
    return el;
  }

  connectBtn.addEventListener("click", async function () {
    if (typeof window.ethereum === "undefined") {
      var msg = text("p", "MetaMask is not installed in this browser. You can install it from the official site: ");
      var link = document.createElement("a");
      link.href = "https://metamask.io/download/";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Install MetaMask";
      msg.appendChild(link);
      var alt = text("p", "Or copy the donation wallet address below and send from any wallet.");
      alt.className = "small";
      setWalletStatus([msg, alt]);
      return;
    }
    connectBtn.disabled = true;
    setWalletStatus([text("p", "Opening MetaMask…")]);
    try {
      var accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      if (accounts && accounts.length) {
        var p = text("p", "Connected: ");
        var code = document.createElement("code");
        code.textContent = accounts[0];
        p.appendChild(code);
        var info = text("p", "To donate, send crypto from this wallet to the donation address below once it has been replaced with the real address.");
        info.className = "small";
        setWalletStatus([p, info]);
      } else {
        setWalletStatus([text("p", "No account was shared by MetaMask.")]);
      }
    } catch (err) {
      var reason = err && err.code === 4001 ? "Connection request was cancelled." : "Could not connect to MetaMask. Please try again.";
      setWalletStatus([text("p", reason)]);
    } finally {
      connectBtn.disabled = false;
    }
  });

  /* ---------- Copy donation address ---------- */
  var copyButtons = document.querySelectorAll(".copy-address");
  var copyStatus = document.getElementById("copy-status");

  function fallbackCopy(value) {
    var ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  copyButtons.forEach(function (copyBtn) {
   copyBtn.addEventListener("click", async function () {
    var addressEl = document.getElementById(copyBtn.getAttribute("data-target"));
    var value = addressEl.textContent.trim();
    var ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(value); ok = true; } catch (e) { ok = false; }
    }
    if (!ok) ok = fallbackCopy(value);
    copyStatus.textContent = ok ? "Address copied to clipboard." : "Could not copy automatically. Please select and copy the address manually.";
   });
  });
})();
