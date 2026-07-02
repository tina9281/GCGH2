// =========================
// URL에서 질문 번호 가져오기
// =========================

const params = new URLSearchParams(window.location.search);
const questionId = params.get("id");

// =========================
// 로그인 사용자
// =========================

const student =
    JSON.parse(localStorage.getItem("student"));

// =========================
// HTML 요소
// =========================

const backBtn = document.getElementById("backBtn");
const logoutBtn = document.getElementById("logoutBtn");

const commentBtn = document.getElementById("commentBtn");
const commentInput = document.getElementById("commentInput");
const likeBtn =
    document.getElementById("likeBtn");

// =========================
// 이벤트
// =========================

backBtn.addEventListener("click", () => {

    location.href = "index.html";

});

logoutBtn.addEventListener("click", () => {

    localStorage.removeItem("student");

    location.href = "login.html";

});

commentBtn.addEventListener("click", addComment);
likeBtn.addEventListener("click", toggleLike);

// =========================
// 질문 불러오기
// =========================

async function loadQuestion(countView = true) {

    try {

        const url = countView
        ? `/api/questions/${questionId}`
        : `/api/questions/detail/${questionId}`;

        const response = await fetch(url);

        if (!response.ok) {

            throw new Error();

        }

        const question =
            await response.json();

        document.getElementById("questionCategory").textContent =
            question.category;

        document.getElementById("questionTitle").textContent =
            question.title;

        document.getElementById("questionInfo").textContent =
            `익명 · ${question.createdAt}`;

        document.getElementById("questionContent").textContent =
            question.content;

        document.getElementById("viewCount").textContent =
            `👁 ${question.views}`;

        document.getElementById("likeCount").textContent =
            question.likes;

        // =====================
        // 작성자 또는 관리자
        // =====================

        if (
            student &&
            (
                student.id == question.writerId ||
                student.isAdmin
            )
        ) {

            document.getElementById("ownerButtons").innerHTML = `

                <button id="editBtn">

                    ✏ 수정

                </button>

                <button id="deleteBtn">

                    🗑 삭제

                </button>

            `;

            document
                .getElementById("editBtn")
                .addEventListener(
                    "click",
                    editQuestion
                );

            document
                .getElementById("deleteBtn")
                .addEventListener(
                    "click",
                    deleteQuestion
                );

        }

    }

    catch (err) {

        console.error(err);

        alert("질문을 불러오지 못했습니다.");

        location.href = "index.html";

    }

}

// =========================
// 댓글 불러오기
// =========================

async function loadComments() {

    try {

        const response =
            await fetch(`/api/comments/${questionId}`);

        const comments =
            await response.json();

        const commentList =
            document.getElementById("commentList");

        commentList.innerHTML = "";

        if (comments.length === 0) {

            commentList.innerHTML = `

                <p>

                    아직 댓글이 없습니다.

                </p>

            `;

            return;

        }

        comments.forEach(comment => {

    let buttons = "";

    if (
        student &&
        (
            student.id == comment.writerId ||
            student.isAdmin
        )
    ) {

        buttons = `

            <div class="comment-buttons">

                <button
                    onclick="editComment(${comment.id}, \`${comment.content}\`)">

                    ✏ 수정

                </button>

                <button
                    onclick="deleteComment(${comment.id})">

                    🗑 삭제

                </button>

            </div>

        `;

    }

    commentList.innerHTML += `

        <div class="comment">

            <div class="question-info">

                익명 · ${comment.createdAt}

            </div>

            <div class="question-content">

                ${comment.content}

            </div>

            ${buttons}

        </div>

    `;

});

    }

    catch (err) {

        console.error(err);

    }

}
// =========================
// 댓글 등록
// =========================

async function addComment() {

    if (!student) {

        alert("로그인이 필요합니다.");

        location.href = "login.html";

        return;

    }

    const content =
        commentInput.value.trim();

    if (content === "") {

        alert("댓글을 입력하세요.");

        return;

    }

    try {

        const response =
            await fetch("/api/comments", {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    questionId,

                    writerId: student.id,

                    content

                })

            });

        const result =
            await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        commentInput.value = "";

        loadComments();

    }

    catch (err) {

        console.error(err);

        alert("댓글 등록 실패");

    }

}

// =========================
// 질문 수정
// =========================

async function editQuestion() {

    const newTitle = prompt(

        "새 제목을 입력하세요.",

        document
            .getElementById("questionTitle")
            .textContent

    );

    if (newTitle === null) {

        return;

    }

    const newContent = prompt(

        "새 내용을 입력하세요.",

        document
            .getElementById("questionContent")
            .textContent

    );

    if (newContent === null) {

        return;

    }

    try {

        const response =
            await fetch(

                `/api/questions/${questionId}`,

                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        studentId:
                            student.id,

                        isAdmin:
                            student.isAdmin,

                        title:
                            newTitle,

                        content:
                            newContent

                    })

                }

            );

        if (!response.ok) {

            alert("수정 실패");

            return;

        }

        const result =
            await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        alert("수정되었습니다.");

        loadQuestion();

    }

    catch (err) {

        console.error(err);

        alert("서버 오류");

    }

}

// =========================
// 질문 삭제
// =========================

async function deleteQuestion() {

    if (!confirm("정말 삭제하시겠습니까?")) {

        return;

    }

    try {

        const response =
            await fetch(

                `/api/questions/${questionId}`,

                {

                    method: "DELETE",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        studentId:
                            student.id,

                        isAdmin:
                            student.isAdmin

                    })

                }

            );

        if (!response.ok) {

            alert("삭제 실패");

            return;

        }

        const result =
            await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        alert("삭제되었습니다.");

        location.href = "index.html";

    }

    catch (err) {

        console.error(err);

        alert("서버 오류");

    }

}

// =========================
// 댓글 수정
// =========================

async function editComment(id, oldContent) {

    const content =
        prompt(
            "댓글 수정",
            oldContent
        );

    if (content === null) {

        return;

    }

    const response =
        await fetch(

            `/api/comments/${id}`,

            {

                method: "PUT",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    studentId:
                        student.id,

                    isAdmin:
                        student.isAdmin,

                    content

                })

            }

        );

    const result =
        await response.json();

    if (!result.success) {

        alert(result.message);

        return;

    }

    loadComments();

}

// =========================
// 댓글 삭제
// =========================

async function deleteComment(id) {

    if (!confirm("댓글을 삭제하시겠습니까?")) {

        return;

    }

    const response =
        await fetch(

            `/api/comments/${id}`,

            {

                method: "DELETE",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    studentId:
                        student.id,

                    isAdmin:
                        student.isAdmin

                })

            }

        );

    const result =
        await response.json();

    if (!result.success) {

        alert(result.message);

        return;

    }

    loadComments();

}

// =========================
// 공감
// =========================

async function toggleLike() {

    if (!student) {

        alert("로그인이 필요합니다.");

        return;

    }

    try {

        const response =
            await fetch(

                "/api/likes",

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        questionId,

                        studentId: student.id

                    })

                }

            );

        const result =
            await response.json();

        if (!result.success) {

            alert("오류가 발생했습니다.");

            return;

        }

        loadQuestion(false);

    }

    catch (err) {

        console.error(err);

    }

}

// =========================
// 시작
// =========================

loadQuestion();

loadComments();