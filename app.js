const express = require("express");
const path = require("path");
const cors = require("cors");

require("./database/database");

const app = express();
const PORT = 3000;

// ======================
// 미들웨어
// ======================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ======================
// 정적 파일
// ======================

app.use(express.static(path.join(__dirname, "public"),{
    index: false
}));

// ======================
// Route 연결
// ======================

const authRouter = require("./routes/auth");
const questionRouter = require("./routes/questions");
const commentRouter = require("./routes/comments");
const likeRouter = require("./routes/likes");
const adminRouter = require("./routes/admin");

app.use("/api/auth", authRouter);
app.use("/api/questions", questionRouter);
app.use("/api/comments", commentRouter);
app.use("/api/likes", likeRouter);
app.use("/api/admin", adminRouter);

// ======================
// 첫 화면
// ======================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

// ======================
// 서버 실행
// ======================

app.listen(PORT, () => {
    console.log("================================");
    console.log(" SchoolQ Server Running ");
    console.log(` http://localhost:${PORT}`);
    console.log("================================");
});