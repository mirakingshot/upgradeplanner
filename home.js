// The home page greeting
const hour = new Date().getHours();
$("hello").textContent = `Good ${hour < 5 || hour >= 18 ? "evening" : hour < 12 ? "morning" : "afternoon"}, Governor`;
