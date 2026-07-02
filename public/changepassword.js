const changeBtn=document.getElementById("changeBtn");

changeBtn.addEventListener("click",changePassword);

async function changePassword(){

    const student=JSON.parse(localStorage.getItem("student"));

    const newPassword=
        document.getElementById("newPassword").value.trim();

    const confirmPassword=
        document.getElementById("confirmPassword").value.trim();

    const message=
        document.getElementById("message");

    message.textContent="";

    if(newPassword.length<4){

        message.textContent="비밀번호는 4자 이상 입력하세요.";

        return;

    }

    if(newPassword!==confirmPassword){

        message.textContent="비밀번호가 일치하지 않습니다.";

        return;

    }

    const response=await fetch("/api/auth/changePassword",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            studentId:student.studentId,

            password:newPassword

        })

    });

    const result=await response.json();

    if(result.success){

        alert("비밀번호가 변경되었습니다.");

        location.href="index.html";

    }else{

        message.textContent=result.message;

    }

}

<!-- test -->