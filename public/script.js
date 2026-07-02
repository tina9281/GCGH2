// =========================
// HTML 요소
// =========================

const submitBtn = document.getElementById("submitBtn");

const category = document.getElementById("category");
const title = document.getElementById("title");
const content = document.getElementById("content");

const charCount = document.getElementById("charCount");
const logoutBtn =
    document.getElementById("logoutBtn");

const search =
    document.getElementById("search");

const sort =
    document.getElementById("sort");

const student =
        JSON.parse(localStorage.getItem("student"));

    
const adminBtn =
    document.getElementById("adminBtn");

    if (
        student &&
        student.isAdmin
    ) {

        adminBtn.style.display = "inline-block";

    }

    adminBtn.addEventListener("click", () => {

        location.href = "admin.html";

    });

// =========================
// 이벤트
// =========================

submitBtn.addEventListener("click", addQuestion);
search.addEventListener("input", loadQuestions);

sort.addEventListener("change", loadQuestions);

logoutBtn.addEventListener("click", () => {

    localStorage.removeItem("student");

    location.href = "login.html";

});

content.addEventListener("input", () => {

    charCount.textContent =
        `${content.value.length} / 500`;

});

// =========================
// 질문 등록
// =========================

async function addQuestion() {

    

    if (!student) {

        alert("로그인이 필요합니다.");

        location.href = "login.html";

        return;

    }

    if (title.value.trim() === "") {

        alert("제목을 입력하세요.");

        return;

    }

    if (content.value.trim() === "") {

        alert("내용을 입력하세요.");

        return;

    }

    try {

        const response = await fetch("/api/questions", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                writerId: student.id,

                category: category.value,

                title: title.value,

                content: content.value

            })

        });

        const result = await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        alert("질문이 등록되었습니다.");

        title.value = "";
        content.value = "";

        charCount.textContent = "0 / 500";

        loadQuestions();

    }

    catch (err) {

        console.error(err);

        alert("서버 오류");

    }

}

// =========================
// 질문 불러오기
// =========================

async function loadQuestions() {

    try {

        const keyword =
        search.value.trim();

        const response =
            await fetch(

                `/api/questions?search=${encodeURIComponent(keyword)}&sort=${sort.value}`

            );

        const questions = await response.json();

        const questionList =
            document.getElementById("questionList");

        questionList.innerHTML = "";

        if (questions.length === 0) {

            questionList.innerHTML = `
                <p id="emptyMessage">
                    아직 등록된 질문이 없습니다.
                </p>
            `;

            return;

        }

        questions.forEach(question => {

            questionList.innerHTML += `

                <div class="question-card"
                     onclick="openQuestion(${question.id})">

                    <div class="question-category">

                        ${question.category}

                    </div>

                    <div class="question-title">

                        ${question.title}

                    </div>

                    <div class="question-content">

                        ${
                            question.content.length > 80
                            ? question.content.substring(0, 80) + "..."
                            : question.content
                        }

                    </div>

                    <div class="question-bottom">

                        <div class="question-info">

                            익명 · ${question.createdAt}

                        </div>

                        <div class="question-actions">

                            <span class="action">
                                👍 ${question.likes}
                            </span>

                            <span class="action">
                                💬 ${question.comments}
                            </span>

                            <span class="action">
                                👁 ${question.views}
                            </span>

                        </div>

                    </div>

                </div>

            `;

        });

    }

    catch(err){

        console.error(err);

        alert("질문을 불러오지 못했습니다.");

    }

}

// =========================
// 질문 상세 페이지 이동
// =========================

function openQuestion(id){

    location.href = `question.html?id=${id}`;

}

// =========================
// 최초 실행
// =========================

loadQuestions();
loadFaq();

// =========================
// FAQ
// =========================

async function loadFaq(){

    try{

        const response =
            await fetch("/api/questions/faq");

        const result =
            await response.json();

        if(!result.success){

            return;

        }

        const faqContainer =
            document.getElementById("faqContainer");

        faqContainer.innerHTML = "";

        if(result.faq.length===0){

            faqContainer.innerHTML = `
                <p>등록된 FAQ가 없습니다.</p>
            `;

            return;

        }

        result.faq.forEach(faq=>{

            faqContainer.innerHTML += `

                <details>

                    <summary>

                        [${faq.category}]
                        ${faq.question}

                    </summary>

                    <p>

                        ${faq.answer}

                    </p>

                </details>

            `;

        });

    }

    catch(err){

        console.error(err);

    }

}