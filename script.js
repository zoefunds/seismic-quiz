/* script.js
   Frontend quiz with required username and universal password "SEISMIC".
   Changes: added password enforcement (UNIVERSAL_PASSWORD) — start enabled only when username
   is provided and correct password is entered.
*/

const QUIZ_TITLE = "Seismic General Knowledge Quiz";
const QUESTION_TIME_SECONDS = 10; // per-question time limit in seconds

// Universal password (as you requested). User must type this into the password field to start.
const UNIVERSAL_PASSWORD = "SEISMIC";

/* ========== QUESTIONS (same as before) ========== */
const QUESTIONS = [
  {
    question: "Seismic Devnet was launched when?",
    options: ["28 Mar 2025", "27 Mar 2025", "26 Mar 2025", "25 Mar 2025"],
    answer: 1
  },
  {
    question: "All are CM on Seismic Discord except",
    options: ["Noxx", "Xealist", "Xplanett", "Heathcliff"],
    answer: 2
  },
  {
    question: "Which of the following is not a seismic investor?",
    options: ["a16z", "PolyChain Capital", "Coinbase", "DAO5"],
    answer: 2
  },
  {
    question: "What is the main architectural role of Seismic Reth?",
    options: ["It provides off-chain data storage", "It manages wallet authentication and user onboarding++", "It is a privacy-preserving execution client that extends Ethereum’s EVM model", "It is a consensus layer responsible for validator selection"],
    answer: 2
  },
  {
    question: "The First set of promotion to Mag 8 was done when?",
    options: ["21 September 2025", "26 September 2025", "30 September 2025", "29 September 2025"],
    answer: 1
  },
  {
    question: "How many regional channels are there in Seismic Discord?",
    options: ["22", "21", "23", "20"],
    answer: 0
  },
  {
    question: "How many members are there in Seismic Discord as of October 2025",
    options: ["80k+", "100k+", "90k+", "85k+"],
    answer: 2
  },
  {
    question: "Who is the Leader of the Chinese?",
    options: ["K2S", "Burhan", "Nguyentunek", "Kristina"],
    answer: 3
  },
  {
    question: "Which Seismic component enables developers to test encrypted contracts locally?",
    options: ["sAnvil", "sRun", "sTest", "sCloud"],
    answer: 0
  },
  {
    question: "When was Seismic Reth introduced?",
    options: ["October 20", "October 22", "October 21", "October 19"],
    answer: 2
  }
];
/* ====================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // DOM elements (queried after DOM is ready)
  const quizTitleEl = document.getElementById("quiz-title");
  const startBtn = document.getElementById("start-btn");
  const startScreen = document.getElementById("start-screen");
  const questionScreen = document.getElementById("question-screen");
  const questionText = document.getElementById("question-text");
  const optionsList = document.getElementById("options");
  const nextBtn = document.getElementById("next-btn");
  const currentNum = document.getElementById("current-num");
  const totalNum = document.getElementById("total-num");
  const resultScreen = document.getElementById("result-screen");
  const scoreText = document.getElementById("score-text");
  const answersReview = document.getElementById("answers-review");
  const retryBtn = document.getElementById("retry-btn");
  const tweetBtn = document.getElementById("tweet-btn");
  const quizDescription = document.getElementById("quiz-description");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("quiz-password");
  const timeLeftEl = document.getElementById("time-left");

  // share-related DOM
  const canvas = document.getElementById("result-canvas");
  const previewImg = document.getElementById("result-preview");
  const downloadLink = document.getElementById("download-link");
  const shareHint = document.getElementById("share-hint");

  // Defensive checks to help debugging if an id was changed in HTML
  if (!startBtn || !usernameInput || !passwordInput) {
    console.error("Missing start button, username input or password input. Check index.html ids (start-btn, username, quiz-password).");
    return;
  }

  // Initial UI text
  quizTitleEl && (quizTitleEl.textContent = QUIZ_TITLE);
  totalNum && (totalNum.textContent = QUESTIONS.length);
  quizDescription && (quizDescription.textContent = `This quiz has ${QUESTIONS.length} question${QUESTIONS.length>1 ? "s" : ""}.`);

  // Application state
  let currentIndex = 0;
  const userAnswers = new Array(QUESTIONS.length).fill(null);
  let participantName = "";
  let timerInterval = null;
  let timeLeft = QUESTION_TIME_SECONDS;

  // Ensure start button is type="button" so it doesn't try to submit anything if placed inside a form
  startBtn.type = "button";

  // Enable start button only when username provided (trim whitespace) AND password matches UNIVERSAL_PASSWORD
  const updateStartButtonState = () => {
    const v = usernameInput.value ? usernameInput.value.trim() : "";
    const pass = passwordInput.value ? passwordInput.value : "";
    startBtn.disabled = (v.length === 0) || (pass !== UNIVERSAL_PASSWORD);
  };

  updateStartButtonState();
  usernameInput.addEventListener("input", updateStartButtonState);
  passwordInput.addEventListener("input", updateStartButtonState);

  // Allow Enter to start quiz when username present and password correct
  usernameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!startBtn.disabled) startBtn.click();
    }
  });
  passwordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!startBtn.disabled) startBtn.click();
    }
  });

  // Start quiz (requires username and correct password)
  startBtn.addEventListener("click", () => {
    const name = usernameInput.value ? usernameInput.value.trim() : "";
    const pass = passwordInput.value ? passwordInput.value : "";
    if (!name) {
      // extra guard
      alert("Please enter a username to start the quiz.");
      return;
    }
    if (pass !== UNIVERSAL_PASSWORD) {
      alert("Incorrect password. Please enter the correct quiz password.");
      return;
    }

    participantName = name;
    startScreen.classList.add("hidden");
    questionScreen.classList.remove("hidden");
    for (let i = 0; i < userAnswers.length; i++) userAnswers[i] = null;
    currentIndex = 0;
    showQuestion(currentIndex);
  });

  // Show question and start timer
  function showQuestion(index) {
    stopTimer();

    const q = QUESTIONS[index];
    currentNum && (currentNum.textContent = index + 1);
    questionText && (questionText.textContent = q.question);
    optionsList && (optionsList.innerHTML = "");

    q.options.forEach((opt, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.textContent = opt;
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => selectOption(index, i, btn));
      // If user already answered, reflect state
      if (userAnswers[index] !== null) {
        btn.disabled = true;
        if (i === q.answer) btn.classList.add("correct");
        if (i === userAnswers[index] && userAnswers[index] !== q.answer) btn.classList.add("incorrect");
        if (i === userAnswers[index]) btn.setAttribute("aria-pressed", "true");
      }
      li.appendChild(btn);
      optionsList.appendChild(li);
    });

    // Next disabled until user answers; auto-advance will happen on timeout
    nextBtn.disabled = userAnswers[index] === null;
    nextBtn.textContent = (index === QUESTIONS.length - 1) ? "Finish" : "Next";

    // Timer display and start countdown
    timeLeft = QUESTION_TIME_SECONDS;
    if (timeLeftEl) timeLeftEl.textContent = timeLeft;
    startTimer(index);
  }

  // Handle option select
  function selectOption(qIndex, optionIndex, buttonEl) {
    if (timeLeft <= 0) return;
    userAnswers[qIndex] = optionIndex;
    stopTimer();

    const buttons = optionsList.querySelectorAll(".option-btn");
    buttons.forEach((b, idx) => {
      b.disabled = true;
      b.setAttribute("aria-pressed", idx === optionIndex ? "true" : "false");
      if (idx === QUESTIONS[qIndex].answer) b.classList.add("correct");
      if (idx === optionIndex && optionIndex !== QUESTIONS[qIndex].answer) b.classList.add("incorrect");
    });

    nextBtn.disabled = false;
  }

  // Next / Finish
  nextBtn.addEventListener("click", () => {
    stopTimer();
    advance();
  });

  function advance() {
    if (currentIndex < QUESTIONS.length - 1) {
      currentIndex++;
      showQuestion(currentIndex);
    } else {
      showResults();
    }
  }

  // Timer helpers
  function startTimer(qIndex) {
    stopTimer();
    if (timeLeftEl) timeLeftEl.textContent = timeLeft;
    timerInterval = setInterval(() => {
      timeLeft--;
      if (timeLeftEl) timeLeftEl.textContent = Math.max(0, timeLeft);
      if (timeLeft <= 0) handleTimeUp(qIndex);
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function handleTimeUp(qIndex) {
    stopTimer();
    const buttons = optionsList.querySelectorAll(".option-btn");
    buttons.forEach((b, idx) => {
      b.disabled = true;
      b.setAttribute("aria-pressed", "false");
      if (idx === QUESTIONS[qIndex].answer) b.classList.add("correct");
    });
    // userAnswers[qIndex] remains null -> "No answer"
    const delayMs = 1000;
    if (qIndex < QUESTIONS.length - 1) {
      setTimeout(() => {
        currentIndex = qIndex + 1;
        showQuestion(currentIndex);
      }, delayMs);
    } else {
      setTimeout(showResults, delayMs);
    }
  }

  // Show results
  function showResults() {
    questionScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    const correctCount = userAnswers.reduce((acc, ans, i) => acc + (ans === QUESTIONS[i].answer ? 1 : 0), 0);
    const percent = Math.round((correctCount / QUESTIONS.length) * 100);

    scoreText.textContent = `${participantName} — You scored ${correctCount} / ${QUESTIONS.length} (${percent}%).`;

    answersReview.innerHTML = "";
    QUESTIONS.forEach((q, i) => {
      const item = document.createElement("div");
      item.className = "answer-item";
      const your = userAnswers[i] === null ? "No answer" : q.options[userAnswers[i]];
      const correct = q.options[q.answer];
      const isCorrect = userAnswers[i] === q.answer;
      item.innerHTML = `
        <div><strong>Q${i+1}:</strong> ${escapeHtml(q.question)}</div>
        <div class="small">Your answer: <span>${escapeHtml(your)}</span> ${isCorrect ? "✅" : "❌"}</div>
        ${isCorrect ? "" : `<div class="small">Correct answer: <span>${escapeHtml(correct)}</span></div>`}
      `;
      answersReview.appendChild(item);
    });

    // create image, preview, and set up share behavior
    const remark = remarkForPercent(percent);
    createResultImage(participantName, correctCount, QUESTIONS.length, percent, remark)
      .then(({ blob, dataUrl }) => {
        // show preview
        previewImg.src = dataUrl;
        previewImg.classList.remove("hidden");

        // set download link
        downloadLink.href = dataUrl;
        downloadLink.style.display = "";
        downloadLink.download = `quiz-${(participantName || 'player').replace(/\s+/g,'_')}.png`;
        downloadLink.textContent = "Download Image";

        // set share hint
        shareHint.textContent = "Use Share (mobile) or Download to attach the image when tweeting.";

        // wire tweetBtn to attempt sharing the image or fallback to tweet intent
        tweetBtn.onclick = async () => {
          // Try Web Share API with files (mobile)
          try {
            if (navigator.canShare && blob && navigator.canShare({ files: [new File([blob], "result.png", { type: blob.type })] })) {
              const file = new File([blob], "quiz-result.png", { type: blob.type });
              await navigator.share({
                files: [file],
                title: `${participantName} — Quiz result`,
                text: `${participantName} scored ${correctCount}/${QUESTIONS.length} (${percent}%) — ${remark}`
              });
              shareHint.textContent = "Shared via system share dialog.";
              return;
            }
          } catch (err) {
            console.warn("Web Share failed", err);
            // continue to fallback
          }

          // Fallback: open prefilled tweet (user must attach the image manually)
          const text = `${participantName} scored ${correctCount}/${QUESTIONS.length} (${percent}%) — ${remark}`;
          const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
          window.open(intentUrl, "_blank", "noopener");
          shareHint.textContent = "Twitter composer opened. Click Download to get the image and attach it to the tweet.";
        };
      })
      .catch((err) => {
        console.error("Failed to create share image", err);
        shareHint.textContent = "Could not create share image. Use the tweet button to share text.";
        tweetBtn.onclick = () => {
          const text = `${participantName} scored ${correctCount}/${QUESTIONS.length} (${percent}%).`;
          const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
          window.open(url, "_blank", "noopener");
        };
      });
  }

  // create a 1200x630 image with canvas and return {blob, dataUrl}
  function createResultImage(name, score, total, percent, remark) {
    return new Promise((resolve, reject) => {
      try {
        const w = 1200, h = 630;
        const ctxCanvas = canvas || document.createElement("canvas");
        ctxCanvas.width = w;
        ctxCanvas.height = h;
        const ctx = ctxCanvas.getContext("2d");

        // Background gradient
        const grad = ctx.createLinearGradient(0,0,w,h);
        grad.addColorStop(0, "#0ea5e9");
        grad.addColorStop(1, "#2563eb");
        ctx.fillStyle = grad;
        ctx.fillRect(0,0,w,h);

        // white rounded card
        const pad = 50;
        const cardW = w - pad*2;
        const cardH = h - pad*2;
        roundRect(ctx, pad, pad, cardW, cardH, 20, "#ffffff");

        // small accent bar
        ctx.fillStyle = "#e6f2ff";
        ctx.fillRect(pad+14, pad+14, cardW-28, 14);

        // Title (quiz)
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "left";
        ctx.font = "bold 42px system-ui, Arial";
        ctx.fillText(QUIZ_TITLE, pad+40, pad+110);

        // Username
        ctx.font = "600 36px system-ui, Arial";
        const uname = name || "Anonymous";
        ctx.fillStyle = "#111827";
        ctx.fillText(uname, pad+40, pad+170);

        // Score box
        const scoreBoxX = w - pad - 320;
        const scoreBoxY = pad+80;
        const scoreBoxW = 280;
        const scoreBoxH = 160;
        roundRect(ctx, scoreBoxX, scoreBoxY, scoreBoxW, scoreBoxH, 12, "#f8fafc");
        ctx.fillStyle = "#061826";
        ctx.font = "700 48px system-ui, Arial";
        ctx.textAlign = "center";
        ctx.fillText(`${score} / ${total}`, scoreBoxX + scoreBoxW/2, scoreBoxY + 70);

        // percent
        ctx.font = "600 28px system-ui, Arial";
        ctx.fillStyle = "#0f172a";
        ctx.fillText(`${percent}%`, scoreBoxX + scoreBoxW/2, scoreBoxY + 110);

        // Remark
        ctx.textAlign = "left";
        ctx.font = "700 34px system-ui, Arial";
        ctx.fillStyle = "#0f172a";
        ctx.fillText(remark, pad+40, pad+260);

        // footer small note (replace with your quiz URL if you have one)
        ctx.font = "400 18px system-ui, Arial";
        ctx.fillStyle = "#6b7280";
        ctx.fillText("Take the quiz: (attach image when tweeting)", pad+40, h - pad - 18);

        // export
        ctxCanvas.toBlob((blob) => {
          if (!blob) return reject(new Error("Canvas toBlob returned null"));
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = reader.result;
            resolve({ blob, dataUrl });
          };
          reader.onerror = () => resolve({ blob, dataUrl: null });
          reader.readAsDataURL(blob);
        }, "image/png", 0.92);
      } catch (err) { reject(err); }
    });
  }

  // small utility to draw rounded rectangle filled with color
  function roundRect(ctx, x, y, w, h, r, fillStyle) {
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w, y, x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x, y+h, r);
    ctx.arcTo(x, y+h, x, y, r);
    ctx.arcTo(x, y, x+w, y, r);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  // remark based on percent
  function remarkForPercent(p) {
    if (p >= 90) return "Excellent!";
    if (p >= 75) return "Great job!";
    if (p >= 50) return "Good effort!";
    return "Keep practicing!";
  }

  // Retry
  retryBtn.addEventListener("click", () => {
    resultScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
    usernameInput.value = participantName || "";
    passwordInput.value = "";
    updateStartButtonState();

    // clear preview/hint
    if (previewImg) { previewImg.src = ""; previewImg.classList.add("hidden"); }
    if (downloadLink) { downloadLink.style.display = "none"; downloadLink.href = ""; }
    if (shareHint) shareHint.textContent = "";
  });

  // small helper
  function escapeHtml(s) {
    if (!s) return "";
    return s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  }
});