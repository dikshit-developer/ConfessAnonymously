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

/* ---------------- ADD CONFESSION ---------------- */
window.addPost = async function () {
  const textEl = document.getElementById("feelingInput");
  const catEl = document.getElementById("categoryInput");

  if (!textEl || !catEl) {
    alert("Form elements not found");
    return;
  }

  const text = textEl.value.trim();
  const category = catEl.value;

  if (!text || !category) {
    alert("Please write confession and select category");
    return;
  }

  if (toxicityCheck(text)) {
    alert("⚠️ Inappropriate language detected");
    return;
  }

  try {
    await addDoc(collection(db, "confessions"), {
      text,
      category,
      likes: 0,
      comments: [],
      createdAt: serverTimestamp()
    });

    // ✅ CLEAR & REDIRECT
    textEl.value = "";
    window.location.href = "index.html";

  } catch (err) {
    console.error(err);
    alert("Error posting confession");
  }
};

/* ---------------- LOAD POSTS ---------------- */
const postsContainer = document.getElementById("posts");

if (postsContainer) {
  const q = query(
    collection(db, "confessions"),
    orderBy("createdAt", "desc")
  );

  onSnapshot(q, snapshot => {
    postsContainer.innerHTML = "";

    snapshot.forEach(docSnap => {
      const post = docSnap.data();
      const id = docSnap.id;

      postsContainer.innerHTML += `
        <div class="col-md-6 mb-4 post-card">
          <div class="card shadow-sm h-100">
            <div class="card-body">
              <span class="badge bg-success mb-2">${post.category}</span>

              <p class="card-text">${post.text}</p>

              <button class="btn btn-sm btn-outline-danger"
                onclick="likePost('${id}')">
                ❤️ ${post.likes}
              </button>

              <input class="form-control form-control-sm mt-2"
                placeholder="Add comment & press Enter"
                onkeydown="if(event.key==='Enter') addComment('${id}', this)">
            </div>
          </div>
        </div>
      `;
    });
  });
}

/* ---------------- LIKE ---------------- */
window.likePost = async function (id) {
  await updateDoc(doc(db, "confessions", id), {
    likes: increment(1)
  });
};

/* ---------------- COMMENT ---------------- */
window.addComment = async function (id, input) {
  const text = input.value.trim();
  if (!text) return;

  await updateDoc(doc(db, "confessions", id), {
    comments: arrayUnion(text)
  });

  input.value = "";
};

/* ---------------- TOXICITY FILTER ---------------- */
function toxicityCheck(text) {
  const bad = [
    "fuck","bitch","asshole","idiot",
    "chutiya","madarchod","bsdk",
    "kill","suicide","rape"
  ];
  return bad.some(w => text.toLowerCase().includes(w));
}
