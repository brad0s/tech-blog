document.addEventListener("DOMContentLoaded", function () {
  const handleDarkMode = (() => {
    const toggle = document.getElementById("dark-mode-toggle");
    const body = document.body;
    console.log('here');

    toggle.addEventListener("click", () => {
      const currentTheme = body.getAttribute("data-theme") || "dark";
      const newTheme = currentTheme === "dark" ? "light" : "dark";
      body.setAttribute("data-theme", newTheme);
      localStorage.setItem("theme", newTheme);
    })
  })();

  const handleLetterRollAnimation = (() => {
    const els = Array.from(document.querySelectorAll("[data-animation='letter-roll']"));
    const baseAnimationDuration = 0.035;
    els.forEach(el => {
      const text = el.textContent;
      let words = text.split(" ");
      el.textContent = "";

      // loop words
      let letterCount = 0;
      words.forEach(word => {
        const wordEl = document.createElement("span");
        wordEl.className = "word";
        el.appendChild(wordEl);
        const letters = word.split("");

        // loop letters
        letters.forEach(letter => {
          const span = document.createElement("span");
          span.className = "letter";
          span.textContent = letter;
          span.dataset.letter = letter;
          span.style.transitionDelay = `${letterCount * baseAnimationDuration}s`;
          wordEl.appendChild(span);
          letterCount++;
        })
        wordEl.appendChild(document.createTextNode(" "));
      })
    })
  })();
});