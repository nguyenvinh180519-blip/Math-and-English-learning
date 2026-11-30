# ⚔️ Markdown-to-Quiz Arena

Nền tảng học tập 100% phía trình duyệt (Client-side) biến ghi chú **Markdown** thành trò chơi **Đấu trường Boss (Boss Battle)** kết hợp thuật toán lặp lại ngắt quãng **SM-2 (Spaced Repetition)** và **Phân tích điểm yếu**, chuyên biệt cho hai môn **Toán học** và **Tiếng Anh** từ **Cấp 1, Cấp 2, Cấp 3 đến bậc Đại học**.

---

## ✨ Tính năng nổi bật

- **100% Client-Side, không cần Backend:** Chạy trực tiếp trên trình duyệt, lưu trữ toàn bộ bộ đề, tiến độ SM-2 và lịch sử điểm yếu bằng `localStorage`. Hỗ trợ nhập/xuất tệp `.md` và sao lưu/khôi phục `.json`.
- **Render Công thức Toán mượt mà với KaTeX:** Hỗ trợ công thức nội dòng (`$...$`) và công thức khối (`$$...$$`) không bị vỡ cú pháp khi tách câu hỏi.
- **Âm thanh 8-bit & Giọng đọc chuẩn (Không file MP3 ngoài):**
  - **Web Audio API:** Tổng hợp âm thanh arcade (chém trúng Boss, chí mạng Combo, mất máu, chiến thắng, thất bại) kèm nút tắt/mở.
  - **Web Speech API (`speechSynthesis`):** Đọc phát âm Tiếng Anh chuẩn (`en-US` và `en-GB`), tự động đọc khi hoàn thành câu Điền khuyết / Xếp câu hoặc bấm biểu tượng loa.
- **Chuyên biệt cho Toán học:** Thanh công cụ chèn nhanh LaTeX ngay trên trình soạn thảo + Bảng tra cứu công thức (Cheat-sheet) thu gọn được bên cạnh màn hình Đấu trường.
- **Chuyên biệt cho Tiếng Anh:** Chế độ sắp xếp câu (`[scramble: ...]`), hiển thị thẻ phiên âm IPA `/.../` và gợi ý ngữ cảnh trong Cloze deletion.
- **Cơ chế Boss Battle & SM-2:**
  - Trả lời đúng liên tiếp kích hoạt **Combo x2, x3** (sát thương chí mạng + rung màn hình).
  - Đánh dấu mức độ thành thạo (`Mới`, `Đang học`, `Cần ôn gấp`, `Thành thạo`).
  - Bảng thống kê điểm yếu theo Môn học, Cấp học, Chủ đề con và nút **"Luyện tập ngay các câu yếu"**.

---

## 📝 Hướng dẫn cú pháp Markdown

### 1. Metadata đầu bài
```markdown
#mon: toan          # hoặc: tieng-anh
#cap: cap-2          # cap-1 | cap-2 | cap-3 | dai-hoc
#title: Tên bộ đề
#chu-de: Đại số
```

### 2. Câu hỏi Trắc nghiệm (1 hoặc nhiều đáp án đúng)
```markdown
## Chọn TẤT CẢ nghiệm của $x^2 - 5x + 6 = 0$:
- [x] $x = 2$
- [x] $x = 3$
- [ ] $x = -2$
> Giải thích: Phân tích thành nhân tử $(x-2)(x-3) = 0$.
```

### 3. Câu hỏi Điền khuyết (Cloze Deletion)
Hỗ trợ cặp dấu `{{nội dung}}` hoặc `==nội dung==`, có thể kèm gợi ý sau dấu `|`:
```markdown
## Chia động từ:
She {{has lived|live - hiện tại hoàn thành}} in Hanoi since 2018.
> Giải thích: Dấu hiệu "since + mốc thời gian" dùng Hiện tại hoàn thành.
```

### 4. Câu hỏi Nhập đáp án trực tiếp (Short Answer / Numeric)
```markdown
## Tính định thức ma trận $A = \begin{pmatrix} 4 & 2 \\ 3 & 5 \end{pmatrix}$:
>> Đáp án: 14
> Giải thích: $\det(A) = 4 \cdot 5 - 2 \cdot 3 = 14$.
```

### 5. Bài tập Sắp xếp câu Tiếng Anh (Sentence Scramble)
```markdown
## Sắp xếp thành câu hoàn chỉnh:
[scramble: I / have / been / studying / English]
> Giải thích: Thì Hiện tại hoàn thành tiếp diễn.
```

---

## 🚀 Chạy local & Triển khai lên GitHub Pages

### Chạy trên máy cá nhân (Local Development)
```bash
npm install
npm run dev
```

### Build bản Production
```bash
npm run build
```

### Triển khai tự động lên GitHub Pages
1. Cấu hình `vite.config.js` đã đặt sẵn `base: './'` để chạy ổn định trên mọi subpath `https://<username>.github.io/<repo-name>/`.
2. Đẩy mã nguồn lên nhánh `main` của GitHub repository.
3. Vào **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions**.
4. Workflow `.github/workflows/deploy.yml` sẽ tự động build và deploy lên GitHub Pages mỗi khi bạn push lên `main`.
