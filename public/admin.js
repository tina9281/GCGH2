const student =
    JSON.parse(localStorage.getItem("student"));

if (!student || !student.isAdmin) {

    alert("관리자만 접근 가능합니다.");

    location.href = "index.html";

}

const backBtn =
    document.getElementById("backBtn");

const faqCategory =
    document.getElementById("faqCategory");

const faqQuestion =
    document.getElementById("faqQuestion");

const faqAnswer =
    document.getElementById("faqAnswer");

const addFaqBtn =
    document.getElementById("addFaqBtn");

backBtn.addEventListener("click", () => {

    location.href = "index.html";

});

const newStudentId =
    document.getElementById("newStudentId");

const newName =
    document.getElementById("newName");

const newGrade =
    document.getElementById("newGrade");

const newClass =
    document.getElementById("newClass");

const newNumber =
    document.getElementById("newNumber");

const addStudentBtn =
    document.getElementById("addStudentBtn");


addFaqBtn.addEventListener("click", addFaq);
addStudentBtn.addEventListener(

    "click",

    addStudent

);

loadStudents();
loadFaq();

// =========================
// 학생 목록
// =========================

async function loadStudents() {

    try {

        const response =
            await fetch(

                "/api/admin/students",

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        studentId: student.id

                    })

                }

            );

        const result =
            await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        const studentList =
            document.getElementById("studentList");

        studentList.innerHTML = "";

        result.students.forEach(s => {

            studentList.innerHTML += `

                <div class="student-card">

                    <b>${s.studentId}</b>

                    ${s.name}

                    (${s.grade}-${s.class}-${s.number})

                    ${s.isAdmin ? " 👑 관리자" : ""}

                    <button
                        onclick="resetPassword(${s.id})">

                        비밀번호 초기화

                    </button>

                </div>

            `;

        });

    }

    catch (err) {

        console.error(err);

    }

}

// =========================
// 비밀번호 초기화
// =========================

async function resetPassword(id){

    if(!confirm("비밀번호를 1234로 초기화하시겠습니까?")){

        return;

    }

    try{

        const response =
            await fetch(

                "/api/admin/resetPassword",

                {

                    method:"POST",

                    headers:{

                        "Content-Type":"application/json"

                    },

                    body:JSON.stringify({

                        studentId:student.id,

                        targetId:id

                    })

                }

            );

        const result =
            await response.json();

        if(result.success){

            alert("초기화 완료");

        }else{

            alert(result.message);

        }

    }

    catch(err){

        console.error(err);

        alert("초기화 실패");

    }

}

// =========================
// FAQ 목록
// =========================

async function loadFaq(){

    try{

        const response =
            await fetch("/api/admin/faq");

        const result =
            await response.json();

        if(!result.success){

            return;

        }

        const faqList =
            document.getElementById("faqList");

        faqList.innerHTML = "";

        if(result.faq.length===0){

            faqList.innerHTML = `
                <p>등록된 FAQ가 없습니다.</p>
            `;

            return;

        }

        result.faq.forEach(faq=>{

            faqList.innerHTML += `

                <div class="faq-card">

                    <b>[${faq.category}]</b>

                    <h3>${faq.question}</h3>

                    <p>${faq.answer}</p>

                    <button
                        onclick="editFaq(${faq.id})">

                        수정

                    </button>

                    <button
                        onclick="deleteFaq(${faq.id})">

                        삭제

                    </button>

                </div>

            `;

        });

    }

    catch(err){

        console.error(err);

    }

}

// =========================
// FAQ 추가
// =========================

async function addFaq(){

    if(
        faqCategory.value.trim()==="" ||
        faqQuestion.value.trim()==="" ||
        faqAnswer.value.trim()===""
    ){

        alert("모든 항목을 입력하세요.");

        return;

    }

    try{

        const response =
            await fetch(

                "/api/admin/faq",

                {

                    method:"POST",

                    headers:{

                        "Content-Type":"application/json"

                    },

                    body:JSON.stringify({

                        studentId:student.id,

                        category:faqCategory.value,

                        question:faqQuestion.value,

                        answer:faqAnswer.value

                    })

                }

            );

        const result =
            await response.json();

        if(!result.success){

            alert("등록 실패");

            return;

        }

        faqCategory.value="";
        faqQuestion.value="";
        faqAnswer.value="";

        loadFaq();

    }

    catch(err){

        console.error(err);

        alert("등록 실패");

    }

}

// =========================
// FAQ 수정
// (다음 단계)
// =========================

async function editFaq(id){

    const category =
        prompt("카테고리를 입력하세요.");

    if(category===null){

        return;

    }

    const question =
        prompt("질문을 입력하세요.");

    if(question===null){

        return;

    }

    const answer =
        prompt("답변을 입력하세요.");

    if(answer===null){

        return;

    }

    try{

        const response =
            await fetch(

                `/api/admin/faq/${id}`,

                {

                    method:"PUT",

                    headers:{

                        "Content-Type":"application/json"

                    },

                    body:JSON.stringify({

                        studentId:student.id,

                        category,

                        question,

                        answer

                    })

                }

            );

        const result =
            await response.json();

        if(!result.success){

            alert("수정 실패");

            return;

        }

        alert("수정되었습니다.");

        loadFaq();

    }

    catch(err){

        console.error(err);

        alert("수정 실패");

    }

}

// =========================
// FAQ 삭제
// (다음 단계)
// =========================

async function deleteFaq(id){

    if(!confirm("정말 삭제하시겠습니까?")){

        return;

    }

    try{

        const response =
            await fetch(

                `/api/admin/faq/${id}`,

                {

                    method:"DELETE",

                    headers:{

                        "Content-Type":"application/json"

                    },

                    body:JSON.stringify({

                        studentId:student.id

                    })

                }

            );

        const result =
            await response.json();

        if(!result.success){

            alert("삭제 실패");

            return;

        }

        alert("삭제되었습니다.");

        loadFaq();

    }

    catch(err){

        console.error(err);

        alert("삭제 실패");

    }

}

// =========================
// 학생 추가
// =========================

async function addStudent(){

    try{

        const response =
            await fetch(

                "/api/admin/addStudent",

                {

                    method:"POST",

                    headers:{

                        "Content-Type":"application/json"

                    },

                    body:JSON.stringify({

                        studentId: student.id,

                        newStudentId: newStudentId.value.trim(),

                        name: newName.value.trim(),

                        grade: Number(newGrade.value),

                        class: Number(newClass.value),

                        number: Number(newNumber.value)

                    })

                }

            );

        const result =
            await response.json();

        if(!result.success){

            alert(result.message);

            return;

        }

        alert("학생이 추가되었습니다.\n초기 비밀번호는 1234입니다.");

        newStudentId.value = "";
        newName.value = "";
        newGrade.value = "";
        newClass.value = "";
        newNumber.value = "";

        loadStudents();

    }

    catch(err){

        console.error(err);

        alert("학생 추가 실패");

    }

}