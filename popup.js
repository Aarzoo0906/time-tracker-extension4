function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function loadReport() {
  chrome.storage.local.get(["timeData"], (result) => {
    const data = result.timeData || {};
    const reportDiv = document.getElementById("report");
    reportDiv.innerHTML = "";

    let productive = 0, unproductive = 0, neutral = 0;

    for (let domain in data) {
      const { time, category } = data[domain];
      const row = document.createElement("p");
      row.textContent = `${domain} - ${formatTime(time)} [${category}]`;
      reportDiv.appendChild(row);

      if (category === "Productive") productive += time;
      else if (category === "Unproductive") unproductive += time;
      else neutral += time;
    }

    const summary = document.createElement("div");
    summary.innerHTML = `
      <hr>
      <p>✅ Productive: ${formatTime(productive)}</p>
      <p>❌ Unproductive: ${formatTime(unproductive)}</p>
      <p>➖ Neutral: ${formatTime(neutral)}</p>
    `;
    reportDiv.appendChild(summary);
  });
}

// Clear stored data
document.getElementById("clearData").addEventListener("click", () => {
  chrome.storage.local.set({ timeData: {} }, loadReport);
});

loadReport();
