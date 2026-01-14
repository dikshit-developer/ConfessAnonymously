import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
  doc,
  arrayUnion,
  increment,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { db } from "./firebase.js";

/* ================= TOXICITY FILTER ================= */
function toxicityCheck(text) {
  const bad = [
    "fuck","bitch","asshole","chutiya","madarchod",
    "kill","suicide","rape","terrorist"
  ];
  return bad.some(w => text.toLowerCase().includes(w));
}

/* ================= ADD CONFESSION ================= */
const shareBtn = document.getElementById("shareBtn");

if (shareBtn) {
  shareBtn.addEventListener("click", async () => {
    const text = document.getElementById("feelingInput").value.trim();
    const category = document.getElementById("categoryInput").value;

    if (!text || !category) {
      alert("Please write something and select a category");
      return;
    }

    if (toxicityCheck(text)) {
      alert("Inappropriate content detected");
      return;
    }

    await addDoc(collection(db, "confessions"), {
      text,
      category,
      likes: 0,
      comments: [],
      reports: 0,
      createdAt: serverTimestamp()
    });

    window.location.replace("index.html");
  });
}

/* ================= LOAD POSTS ================= */
const postsContainer = document.getElementById("posts");
let CURRENT_CATEGORY = "All";

if (postsContainer) {
  const q = query(
    collection(db, "confessions"),
    orderBy("createdAt", "desc")
  );

  onSnapshot(q, snapshot => {
    postsContainer.innerHTML = "";

    const docs = snapshot.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(p => CURRENT_CATEGORY === "All" || p.category === CURRENT_CATEGORY);

    if (docs.length === 0) {
      postsContainer.innerHTML = `
        <div class="text-center text-muted">
          No confessions yet 🌱
        </div>`;
      return;
    }

    docs.forEach(p => {
      postsContainer.innerHTML += `
        <div class="col-md-6">
          <div class="card shadow-sm h-100 post-card">
            <div class="card-body">

              <span class="badge bg-success mb-2">${p.category}</span>

              <p class="card-text">${p.text}</p>

              <div class="d-flex justify-content-between align-items-center mb-2">
                <button class="btn btn-sm btn-outline-danger"
                  onclick="likePost('${p.id}')">
                  ❤️ ${p.likes || 0}
                </button>

                <button class="btn btn-sm btn-outline-warning"
                  onclick="reportPost('${p.id}')">
                  🚩 Report
                </button>
              </div>

              <input class="form-control form-control-sm mb-2"
                placeholder="Add comment & press Enter"
                onkeydown="if(event.key==='Enter') addComment('${p.id}', this)">

              <div class="small text-muted">
                ${
                  p.comments?.length
                    ? p.comments.map(c => `💬 ${c}`).join("<br>")
                    : "<em>No comments yet</em>"
                }
              </div>

            </div>
          </div>
        </div>
      `;
    });
  });
}

/* ================= FILTER ================= */
window.filterPosts = function (cat) {
  CURRENT_CATEGORY = cat;
};

/* ================= LIKE ================= */
window.likePost = async function (id) {
  await updateDoc(doc(db, "confessions", id), {
    likes: increment(1)
  });
};

/* ================= COMMENT ================= */
window.addComment = async function (id, input) {
  const text = input.value.trim();
  if (!text) return;

  await updateDoc(doc(db, "confessions", id), {
    comments: arrayUnion(text)
  });

  input.value = "";
};

/* ================= REPORT ================= */
window.reportPost = async function (id) {
  await updateDoc(doc(db, "confessions", id), {
    reports: increment(1)
  });

  alert("Thanks for reporting. We’ll review this post.");
};
