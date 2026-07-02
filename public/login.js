// =========================
// HTML 요소 가져오기
// =========================

const loginBtn = document.getElementById("loginBtn");
const studentIdInput = document.getElementById("studentId");
const passwordInput = document.getElementById("password");
const loginMessage = document.getElementById("loginMessage");

// =========================
// 이벤트
// =========================

loginBtn.addEventListener("click", login);

// 엔터키로 로그인
passwordInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        login();
    }

});

// =========================
// 로그인
// =========================

async function login() {

    const studentId = studentIdInput.value.trim();
    const password = passwordInput.value.trim();

    loginMessage.textContent = "";

    if (studentId === "" || password === "") {

        loginMessage.textContent =
            "아이디와 비밀번호를 입력하세요.";

        return;

    }

    try {

        const response = await fetch("/api/auth/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                studentId,
                password
            })

        });

        const result = await response.json();
        console.log(result);

        if (!result.success) {

            loginMessage.textContent = result.message;

            return;

        }

        // 로그인 정보 저장
        localStorage.setItem(
            "student",
            JSON.stringify(result.student)
        );

        // 최초 로그인 여부 확인
        if (result.student.mustChangePassword) {

            location.href = "changePassword.html";

        } else {

            location.href = "index.html";

        }

    }

    catch (err) {

        console.error(err);

        loginMessage.textContent =
            "서버에 연결할 수 없습니다.";

    }

}