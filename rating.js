document.addEventListener("DOMContentLoaded", async function() {
  const container = document.querySelector(".post-rating");
  if (!container) return;
  const postId = container.dataset.postid;
  if (!postId) {
    console.error("❌ Không lấy được postId từ data-postid");
    return;
  }

  // 🔥 Firebase config
  const firebaseConfig = {
    apiKey: "AIzaSyA63MtONVbSZ1vWFqjoZ8GtINzZOT8gJX0",
    authDomain: "mat-xem-2025.firebaseapp.com",
    databaseURL: "https://mat-xem-2025-default-rtdb.firebaseio.com/",
    projectId: "mat-xem-2025",
    storageBucket: "mat-xem-2025.appspot.com",
    messagingSenderId: "25523005553",
    appId: "1:25523005553:web:fec559ee28516a607353d0"
  };

  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
  const db = firebase.database();

  // 👁️ View count
  const viewEl = container.querySelector(".view-count");
  const viewRef = db.ref("views/" + postId);
  viewRef.transaction(v => (v || 0) + 1);
  viewRef.on("value", snap => {
    const v = snap.val() || 0;
    if (viewEl) viewEl.textContent = v.toLocaleString();
  });

  // ⭐ Rating
  const stars = Array.from(container.querySelectorAll(".star"));
  const result = container.querySelector("#rating-result");
  const stats = container.querySelector("#rating-stats");
  const ratingRef = db.ref("ratings/" + postId);

  let userRated = localStorage.getItem("user_rated_" + postId);
  let ratingData = { count: 0, sum: 0 };

  ratingRef.on("value", snap => {
    const data = snap.val();
    if (data) ratingData = data;
    updateStats();
  });

  if (userRated) {
    highlightStars(userRated);
    if (result) result.textContent = "Bạn đã đánh giá " + userRated + " sao";
  } else {
    if (result) result.textContent = "Chưa có đánh giá";
  }

  stars.forEach(star => {
    star.style.cursor = "pointer";
    star.addEventListener("click", function() {
      if (userRated) {
        alert("⚠️ Bạn đã đánh giá bài viết này rồi!");
        return;
      }

      const value = parseInt(this.getAttribute("data-value"), 10);
      ratingRef.transaction(current => {
        if (!current) current = { count: 0, sum: 0 };
        current.count++;
        current.sum += value;
        return current;
      });

      localStorage.setItem("user_rated_" + postId, value);
      userRated = value;
      highlightStars(value);
      if (result) result.textContent = "Cảm ơn bạn đã đánh giá " + value + " sao";
    });
  });

  function highlightStars(rating) {
    stars.forEach(st => {
      const v = parseInt(st.getAttribute("data-value"), 10);
      if (v <= rating) st.classList.add("active");
      else st.classList.remove("active");
    });
  }

  function updateStats() {
    const avg = ratingData.count > 0 ? (ratingData.sum / ratingData.count).toFixed(1) : "0.0";
    if (stats) stats.textContent = "Trung bình: " + avg + "/5 (" + ratingData.count + " lượt đánh giá)";
  }
});
